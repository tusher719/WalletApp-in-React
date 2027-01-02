<?php
// app/Services/RecordService.php
// VERSION: 4.0 - FIXED: Race condition with database locking + batch optimization

namespace App\Services;

use App\Models\Account;
use App\Models\Record;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class RecordService
{
    /** What the list and the details show of a record. */
    public const SHOWN_WITH = [
        'account:id,name,icon,color',
        'toAccount:id,name,icon,color',
        'category:id,name,category_icon,color',
        'subcategory:id,name,subcat_icon,color',
        'tags:id,name,icon,color',
    ];

    /** Every filter of the Records page. A list may come as an array or as comma-separated text. */
    public const FILTERS = [
        'search', 'type', 'account_id', 'status', 'category_id', 'subcategory_id', 'tag_ids',
        'payment_method', 'amount_min', 'amount_max', 'sort_by', 'start_date', 'end_date',
    ];

    /**
     * The records that match the filters, without order. The list, its totals and the export all start here.
     */
    public function filteredQuery(array $filters, int $userId): Builder
    {
        $filled = fn (string $key) => isset($filters[$key]) && $filters[$key] !== '' && $filters[$key] !== [];
        $list = fn (string $key) => is_array($filters[$key]) ? $filters[$key] : explode(',', $filters[$key]);

        $query = Record::where('records.user_id', $userId);

        // Only the export sends these: the records selected in the list.
        if ($filled('record_ids')) {
            $query->whereIn('records.id', $list('record_ids'));
        }

        if ($filled('search')) {
            $like = '%' . $filters['search'] . '%';
            $query->where(fn ($q) => $q->where('note', 'like', $like)
                ->orWhere('reference_number', 'like', $like)
                ->orWhereHas('category', fn ($q) => $q->where('name', 'like', $like))
                ->orWhereHas('subcategory', fn ($q) => $q->where('name', 'like', $like))
                ->orWhereHas('tags', fn ($q) => $q->where('name', 'like', $like)));
        }

        foreach (['type', 'status', 'payment_method'] as $key) {
            if ($filled($key)) {
                $query->whereIn($key, $list($key));
            }
        }

        if ($filled('account_id')) {
            $query->where(fn ($q) => $q->whereIn('account_id', $list('account_id'))
                ->orWhereIn('to_account_id', $list('account_id')));
        }

        // Categories and subcategories are picked in one menu, so a record of either one matches.
        if ($filled('category_id') || $filled('subcategory_id')) {
            $query->where(function ($q) use ($filled, $list) {
                foreach (['category_id', 'subcategory_id'] as $key) {
                    if ($filled($key)) {
                        $q->orWhereIn($key, $list($key));
                    }
                }
            });
        }

        if ($filled('tag_ids')) {
            $query->whereHas('tags', fn ($q) => $q->whereIn('tags.id', $list('tag_ids')));
        }

        foreach (['amount_min' => ['amount', '>='], 'amount_max' => ['amount', '<='], 'start_date' => ['transaction_date', '>='], 'end_date' => ['transaction_date', '<=']] as $key => [$column, $operator]) {
            if ($filled($key)) {
                $query->where($column, $operator, $filters[$key]);
            }
        }

        return $query;
    }

    /** Drops what an address can hold but a filter can't use, such as a date that is no date. */
    public static function cleanFilters(array $filters): array
    {
        $lists = ['type', 'account_id', 'status', 'category_id', 'subcategory_id', 'tag_ids', 'payment_method', 'record_ids'];

        return array_filter($filters, fn ($value, $key) => match (true) {
            in_array($key, $lists, true) => is_scalar($value) || (is_array($value) && array_is_list($value) && ! array_filter($value, fn ($item) => ! is_scalar($item))),
            in_array($key, ['start_date', 'end_date'], true) => $value === null || (is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}/', $value) && strtotime($value) !== false),
            in_array($key, ['amount_min', 'amount_max'], true) => $value === null || is_numeric($value),
            default => $value === null || is_scalar($value),
        }, ARRAY_FILTER_USE_BOTH);
    }

    public function sortRecords(Builder $query, ?string $sort): Builder
    {
        [$column, $direction] = match ($sort) {
            'time_oldest' => ['transaction_date', 'asc'],
            'amount_highest', 'absolute_highest' => ['amount', 'desc'],
            'amount_lowest', 'absolute_lowest' => ['amount', 'asc'],
            default => ['transaction_date', 'desc'],
        };

        return $column === 'amount'
            ? $query->orderBy('amount', $direction)->orderByDesc('transaction_date')->orderByDesc('id')
            : $query->orderBy('transaction_date', $direction)->orderBy('transaction_time', $direction)->orderBy('id', $direction);
    }

    public function getFilteredRecords(array $filters, int $userId, int $perPage = 50): LengthAwarePaginator
    {
        $query = $this->filteredQuery($filters, $userId)->with(self::SHOWN_WITH);

        return $this->sortRecords($query, $filters['sort_by'] ?? null)->paginate($perPage)->withQueryString();
    }

    /** Income and expenses of all matching records by status, not only of the page on screen. */
    public function getTotals(array $filters, int $userId): array
    {
        $rows = $this->filteredQuery($filters, $userId)
            ->selectRaw('status, type, SUM(amount) as total')
            ->groupBy('status', 'type')
            ->toBase()->get();

        $totals = [];
        foreach (['completed', 'pending', 'cancelled'] as $status) {
            foreach (['income', 'expense'] as $type) {
                $totals[$status][$type] = (float) $rows->where('status', $status)->where('type', $type)->sum('total');
            }
        }

        return $totals;
    }

    /** Completed income and expenses of whole days, because a day can continue on the next page. */
    public function getDayTotals(array $filters, int $userId, Collection $dates): array
    {
        return $this->filteredQuery($filters, $userId)
            ->whereIn('transaction_date', $dates)
            ->selectRaw("transaction_date, COUNT(*) as count,
                SUM(CASE WHEN status = 'completed' AND type = 'income' THEN amount ELSE 0 END) as income,
                SUM(CASE WHEN status = 'completed' AND type = 'expense' THEN amount ELSE 0 END) as expense")
            ->groupBy('transaction_date')
            ->toBase()->get()
            ->mapWithKeys(fn ($day) => [$day->transaction_date => [
                'count' => (int) $day->count, 'income' => (float) $day->income, 'expense' => (float) $day->expense,
            ]])->all();
    }

    /**
     * Create a new record
     */
    public function createRecord(array $data): Record
    {
        DB::beginTransaction();

        try {
            // Create the record
            $record = Record::create([
                'user_id' => $data['user_id'],
                'type' => $data['type'],
                'amount' => $data['amount'],
                'account_id' => $data['account_id'],
                'to_account_id' => $data['to_account_id'] ?? null,
                'category_id' => $data['category_id'],
                'subcategory_id' => $data['subcategory_id'] ?? null,
                'transaction_date' => $data['transaction_date'],
                'transaction_time' => $data['transaction_time'],
                'note' => $data['note'] ?? null,
                'payment_method' => $data['payment_method'] ?? null,
                'reference_number' => $data['reference_number'] ?? null,
                'transfer_fee' => $data['transfer_fee'] ?? 0,
                'status' => $data['status'],
                'is_recurring' => $data['is_recurring'] ?? false,
                'recurring_frequency' => $data['recurring_frequency'] ?? null,
            ]);

            // Attach tags if provided
            if (isset($data['tags']) && is_array($data['tags'])) {
                $record->tags()->sync($data['tags']);
            }

            // Update account balances if status is completed
            if ($record->status === 'completed') {
                $this->updateAccountBalances($record);
            }

            DB::commit();
            return $record;

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Update an existing record
     */
    public function updateRecord(Record $record, array $data): Record
    {
        DB::beginTransaction();

        try {
            $oldStatus = $record->status;
            $oldType = $record->type;
            $oldAmount = $record->amount;
            $oldAccountId = $record->account_id;
            $oldToAccountId = $record->to_account_id;

            // Revert old balance if status was completed
            if ($oldStatus === 'completed') {
                $this->revertAccountBalances($record);
            }

            // Update the record
            $record->update([
                'type' => $data['type'],
                'amount' => $data['amount'],
                'account_id' => $data['account_id'],
                'to_account_id' => $data['to_account_id'] ?? null,
                'category_id' => $data['category_id'],
                'subcategory_id' => $data['subcategory_id'] ?? null,
                'transaction_date' => $data['transaction_date'],
                'transaction_time' => $data['transaction_time'],
                'note' => $data['note'] ?? null,
                'payment_method' => $data['payment_method'] ?? null,
                'reference_number' => $data['reference_number'] ?? null,
                'transfer_fee' => $data['transfer_fee'] ?? 0,
                'status' => $data['status'],
            ]);

            // Sync tags if provided
            // Null is none: a form with a photo can't send an empty list.
            if (array_key_exists('tags', $data)) {
                $record->tags()->sync($data['tags'] ?? []);
            }

            // Apply new balance if status is completed
            if ($record->status === 'completed') {
                $this->updateAccountBalances($record);
            }

            DB::commit();
            return $record->fresh();

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Delete a record
     */
    public function deleteRecord(Record $record): void
    {
        DB::beginTransaction();

        try {
            // Revert account balances if status was completed
            if ($record->status === 'completed') {
                $this->revertAccountBalances($record);
            }

            // The tags stay, so that the record can be restored with them.

            // Delete the record
            $record->delete();

            DB::commit();

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /** Brings a deleted record back, and what it did to the accounts. */
    public function restoreRecord(Record $record): void
    {
        DB::transaction(function () use ($record) {
            // Two clicks must not count it twice.
            $deleted = Record::onlyTrashed()->whereKey($record->id)->lockForUpdate()->first();
            if ($deleted) {
                $deleted->restore();
                $this->updateAccountBalances($deleted);
            }
        });
    }

    /**
     * ✅ FIXED: Update account balances with database locking to prevent race conditions
     * This ensures that concurrent transactions don't corrupt account balances
     */
    public function updateAccountBalances(Record $record): void
    {
        if ($record->status !== 'completed') {
            return;
        }

        // ✅ Wrap in database transaction with row locking
        DB::transaction(function () use ($record) {
            $amount = $record->amount;
            $fee = $record->transfer_fee ?? 0;

            switch ($record->type) {
                case 'income':
                    // ✅ Lock the account row before reading
                    $account = Account::where('id', $record->account_id)
                        ->lockForUpdate()
                        ->first();

                    if ($account) {
                        $account->amount += $amount;
                        $account->save();
                    }
                    break;

                case 'expense':
                    $account = Account::where('id', $record->account_id)
                        ->lockForUpdate()
                        ->first();

                    if ($account) {
                        $account->amount -= ($amount + $fee);
                        $account->save();
                    }
                    break;

                case 'transfer':
                    // ✅ Lock both accounts in consistent order (by ID) to prevent deadlocks
                    $accountIds = array_filter([
                        $record->account_id,
                        $record->to_account_id
                    ]);

                    sort($accountIds); // Always lock in ascending order

                    $accounts = Account::whereIn('id', $accountIds)
                        ->lockForUpdate()
                        ->get()
                        ->keyBy('id');

                    // Update source account
                    if (isset($accounts[$record->account_id])) {
                        $accounts[$record->account_id]->amount -= ($amount + $fee);
                        $accounts[$record->account_id]->save();
                    }

                    // Update destination account
                    if ($record->to_account_id && isset($accounts[$record->to_account_id])) {
                        $accounts[$record->to_account_id]->amount += $amount;
                        $accounts[$record->to_account_id]->save();
                    }
                    break;
            }
        });
    }

    /**
     * ✅ FIXED: Revert account balances with database locking
     */
    public function revertAccountBalances(Record $record): void
    {
        // ✅ Wrap in database transaction with row locking
        DB::transaction(function () use ($record) {
            $amount = $record->amount;
            $fee = $record->transfer_fee ?? 0;

            switch ($record->type) {
                case 'income':
                    $account = Account::where('id', $record->account_id)
                        ->lockForUpdate()
                        ->first();

                    if ($account) {
                        $account->amount -= $amount;
                        $account->save();
                    }
                    break;

                case 'expense':
                    $account = Account::where('id', $record->account_id)
                        ->lockForUpdate()
                        ->first();

                    if ($account) {
                        $account->amount += ($amount + $fee);
                        $account->save();
                    }
                    break;

                case 'transfer':
                    // ✅ Lock both accounts in consistent order
                    $accountIds = array_filter([
                        $record->account_id,
                        $record->to_account_id
                    ]);

                    sort($accountIds);

                    $accounts = Account::whereIn('id', $accountIds)
                        ->lockForUpdate()
                        ->get()
                        ->keyBy('id');

                    // Revert source account
                    if (isset($accounts[$record->account_id])) {
                        $accounts[$record->account_id]->amount += ($amount + $fee);
                        $accounts[$record->account_id]->save();
                    }

                    // Revert destination account
                    if ($record->to_account_id && isset($accounts[$record->to_account_id])) {
                        $accounts[$record->to_account_id]->amount -= $amount;
                        $accounts[$record->to_account_id]->save();
                    }
                    break;
            }
        });
    }
}
