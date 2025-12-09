<?php
// app/Services/RecordService.php
// VERSION: 3.0 - UPDATED: Made balance methods public for bulk operations

namespace App\Services;

use App\Models\Record;
use App\Models\Account;
use App\Models\RecordTemplate;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class RecordService
{
    /**
     * Get filtered and paginated records
     */
    public function getFilteredRecords(Request $request)
    {
        $query = Record::with([
            'account:id,name,account_type,icon,color',
            'to_account:id,name,account_type,icon,color',
            'category:id,name,type,category_icon,color',
            'subcategory:id,name,subcat_icon,color',
            'tags:id,name,icon,color'
        ])->where('user_id', auth()->id());

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('note', 'like', "%{$search}%")
                  ->orWhere('reference_number', 'like', "%{$search}%")
                  ->orWhere('amount', 'like', "%{$search}%");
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
            $accounts = is_array($request->account_id)
                ? $request->account_id
                : explode(',', $request->account_id);
            $query->whereIn('account_id', $accounts);
        }

        // Category filter
        if ($request->filled('category_id')) {
            $categories = is_array($request->category_id)
                ? $request->category_id
                : explode(',', $request->category_id);
            $query->whereIn('category_id', $categories);
        }

        // Subcategory filter
        if ($request->filled('subcategory_id')) {
            $subcategories = is_array($request->subcategory_id)
                ? $request->subcategory_id
                : explode(',', $request->subcategory_id);
            $query->whereIn('subcategory_id', $subcategories);
        }

        // Tags filter
        if ($request->filled('tag_ids')) {
            $tags = is_array($request->tag_ids)
                ? $request->tag_ids
                : explode(',', $request->tag_ids);
            $query->whereHas('tags', function ($q) use ($tags) {
                $q->whereIn('tags.id', $tags);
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
            case 'time_oldest':
                $query->orderBy('transaction_date', 'asc')
                      ->orderBy('transaction_time', 'asc');
                break;
            case 'amount_lowest':
                $query->orderBy('amount', 'asc');
                break;
            case 'amount_highest':
                $query->orderBy('amount', 'desc');
                break;
            case 'absolute_lowest':
                $query->orderByRaw('ABS(amount) ASC');
                break;
            case 'absolute_highest':
                $query->orderByRaw('ABS(amount) DESC');
                break;
            case 'time_newest':
            default:
                $query->orderBy('transaction_date', 'desc')
                      ->orderBy('transaction_time', 'desc');
                break;
        }

        return $query->paginate(50);
    }

    /**
     * Create a new record
     */
    public function createRecord(array $data)
    {
        $record = new Record();
        $record->user_id = auth()->id();
        $record->type = $data['type'];
        $record->amount = $data['amount'];
        $record->account_id = $data['account_id'];
        $record->category_id = $data['category_id'];
        $record->transaction_date = $data['transaction_date'];
        $record->transaction_time = $data['transaction_time'];
        $record->status = $data['status'];

        if (isset($data['to_account_id'])) {
            $record->to_account_id = $data['to_account_id'];
        }
        if (isset($data['subcategory_id'])) {
            $record->subcategory_id = $data['subcategory_id'];
        }
        if (isset($data['note'])) {
            $record->note = $data['note'];
        }
        if (isset($data['payment_method'])) {
            $record->payment_method = $data['payment_method'];
        }
        if (isset($data['reference_number'])) {
            $record->reference_number = $data['reference_number'];
        }
        if (isset($data['transfer_fee'])) {
            $record->transfer_fee = $data['transfer_fee'];
        }

        if (!$record->save()) {
            throw new \Exception('Failed to save record to database');
        }

        // Attach tags
        if (isset($data['tags']) && is_array($data['tags'])) {
            $record->tags()->sync($data['tags']);
        }

        // Update account balances
        $this->updateAccountBalances($record);

        // Increment template usage count if template was used
        if (isset($data['template_id'])) {
            RecordTemplate::where('id', $data['template_id'])
                ->where('user_id', auth()->id())
                ->increment('usage_count');
        }

        return $record;
    }

    /**
     * Update an existing record
     */
    public function updateRecord(Record $record, array $data)
    {
        // Revert old balance changes
        $this->revertAccountBalances($record);

        // Update record
        $record->type = $data['type'];
        $record->amount = $data['amount'];
        $record->account_id = $data['account_id'];
        $record->category_id = $data['category_id'];
        $record->transaction_date = $data['transaction_date'];
        $record->transaction_time = $data['transaction_time'];
        $record->status = $data['status'];

        $record->to_account_id = $data['to_account_id'] ?? null;
        $record->subcategory_id = $data['subcategory_id'] ?? null;
        $record->note = $data['note'] ?? null;
        $record->payment_method = $data['payment_method'] ?? null;
        $record->reference_number = $data['reference_number'] ?? null;
        $record->transfer_fee = $data['transfer_fee'] ?? null;

        $record->save();

        // Sync tags
        if (isset($data['tags'])) {
            $record->tags()->sync($data['tags']);
        }

        // Apply new balance changes
        $this->updateAccountBalances($record);

        return $record;
    }

    /**
     * Delete a record
     */
    public function deleteRecord(Record $record)
    {
        // Revert account balance changes
        $this->revertAccountBalances($record);

        // Delete tags relationship
        $record->tags()->detach();

        // Soft delete the record
        $record->delete();

        return true;
    }

    /**
     * ✅ CHANGED: public (was protected)
     * Update account balances based on record
     */
    public function updateAccountBalances(Record $record)
    {
        if ($record->status !== 'completed') {
            return;
        }

        $amount = $record->amount;
        $fee = $record->transfer_fee ?? 0;

        switch ($record->type) {
            case 'income':
                // Add to account
                Account::where('id', $record->account_id)
                    ->increment('amount', $amount);
                break;

            case 'expense':
                // Subtract from account (including fee if any)
                Account::where('id', $record->account_id)
                    ->decrement('amount', $amount + $fee);
                break;

            case 'transfer':
                // Subtract from source account (including fee)
                Account::where('id', $record->account_id)
                    ->decrement('amount', $amount + $fee);

                // Add to destination account
                if ($record->to_account_id) {
                    Account::where('id', $record->to_account_id)
                        ->increment('amount', $amount);
                }
                break;
        }
    }

    /**
     * ✅ CHANGED: public (was protected)
     * Revert account balance changes
     */
    public function revertAccountBalances(Record $record)
    {
        if ($record->status !== 'completed') {
            return;
        }

        $amount = $record->amount;
        $fee = $record->transfer_fee ?? 0;

        switch ($record->type) {
            case 'income':
                // Subtract from account
                Account::where('id', $record->account_id)
                    ->decrement('amount', $amount);
                break;

            case 'expense':
                // Add back to account
                Account::where('id', $record->account_id)
                    ->increment('amount', $amount + $fee);
                break;

            case 'transfer':
                // Add back to source account
                Account::where('id', $record->account_id)
                    ->increment('amount', $amount + $fee);

                // Subtract from destination account
                if ($record->to_account_id) {
                    Account::where('id', $record->to_account_id)
                        ->decrement('amount', $amount);
                }
                break;
        }
    }
}
