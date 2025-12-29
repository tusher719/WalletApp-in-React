<?php
// app/Services/RecordService.php
// VERSION: 4.0 - FIXED: Race condition with database locking + batch optimization

namespace App\Services;

use App\Models\Account;
use App\Models\Record;
use Illuminate\Support\Facades\DB;

class RecordService
{
    /**
     * Get filtered records with pagination
     */
    public function getFilteredRecords($request, $paginate = true)
    {
        $userId = auth()->id();

        $query = Record::with([
            'account:id,name,icon,color',
            'toAccount:id,name,icon,color',
            'category:id,name,category_icon,color',
            'subcategory:id,name,subcat_icon,color',
            'tags:id,name,icon,color'
        ])->where('user_id', $userId);

        // Search filter
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('note', 'like', "%{$search}%")
                  ->orWhere('reference_number', 'like', "%{$search}%")
                  ->orWhereHas('category', function ($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('tags', function ($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // Type filter
        if ($request->filled('type')) {
            $types = is_array($request->type)
                ? $request->type
                : explode(',', $request->type);
            $query->whereIn('type', $types);
        }

        // Status filter
        if ($request->filled('status')) {
            $statuses = is_array($request->status)
                ? $request->status
                : explode(',', $request->status);
            $query->whereIn('status', $statuses);
        }

        // Account filter
        if ($request->filled('account_id')) {
            $accountIds = is_array($request->account_id)
                ? $request->account_id
                : explode(',', $request->account_id);

            $query->where(function ($q) use ($accountIds) {
                $q->whereIn('account_id', $accountIds)
                  ->orWhereIn('to_account_id', $accountIds);
            });
        }

        // Category filter
        if ($request->filled('category_id')) {
            $categoryIds = is_array($request->category_id)
                ? $request->category_id
                : explode(',', $request->category_id);
            $query->whereIn('category_id', $categoryIds);
        }

        // Subcategory filter
        if ($request->filled('subcategory_id')) {
            $subcategoryIds = is_array($request->subcategory_id)
                ? $request->subcategory_id
                : explode(',', $request->subcategory_id);
            $query->whereIn('subcategory_id', $subcategoryIds);
        }

        // Tags filter
        if ($request->filled('tag_ids')) {
            $tagIds = is_array($request->tag_ids)
                ? $request->tag_ids
                : explode(',', $request->tag_ids);

            $query->whereHas('tags', function ($q) use ($tagIds) {
                $q->whereIn('tags.id', $tagIds);
            });
        }

        // Payment method filter
        if ($request->filled('payment_method')) {
            $methods = is_array($request->payment_method)
                ? $request->payment_method
                : explode(',', $request->payment_method);
            $query->whereIn('payment_method', $methods);
        }

        // Amount range filter
        if ($request->filled('amount_min')) {
            $query->where('amount', '>=', $request->amount_min);
        }
        if ($request->filled('amount_max')) {
            $query->where('amount', '<=', $request->amount_max);
        }

        // Date range filter
        if ($request->filled('start_date')) {
            $query->where('transaction_date', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->where('transaction_date', '<=', $request->end_date);
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'time_newest');

        switch ($sortBy) {
            case 'time_newest':
                $query->orderBy('transaction_date', 'desc')
                      ->orderBy('transaction_time', 'desc');
                break;
            case 'time_oldest':
                $query->orderBy('transaction_date', 'asc')
                      ->orderBy('transaction_time', 'asc');
                break;
            case 'amount_highest':
                $query->orderBy('amount', 'desc');
                break;
            case 'amount_lowest':
                $query->orderBy('amount', 'asc');
                break;
            case 'absolute_highest':
                $query->orderByRaw('ABS(amount) DESC');
                break;
            case 'absolute_lowest':
                $query->orderByRaw('ABS(amount) ASC');
                break;
            default:
                $query->orderBy('transaction_date', 'desc')
                      ->orderBy('transaction_time', 'desc');
        }

        return $paginate ? $query->paginate(50) : $query->get();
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
                'transfer_fee' => $data['transfer_fee'] ?? null,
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
                'transfer_fee' => $data['transfer_fee'] ?? null,
                'status' => $data['status'],
            ]);

            // Sync tags if provided
            if (isset($data['tags'])) {
                $record->tags()->sync($data['tags']);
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

            // Detach tags
            $record->tags()->detach();

            // Delete the record
            $record->delete();

            DB::commit();

        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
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
