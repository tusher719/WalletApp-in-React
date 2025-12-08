<?php

namespace App\Services;

use App\Models\Record;
use App\Models\Account;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class RecordService
{
    /**
     * Apply filters to query
     */
    public function applyFilters($query, array $filters)
    {
        // Search filter
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function($q) use ($search) {
                $q->where('note', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%")
                    ->orWhere('amount', 'like', "%{$search}%")
                    ->orWhereHas('category', fn($subQ) => $subQ->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('subcategory', fn($subQ) => $subQ->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('account', fn($subQ) => $subQ->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('toAccount', fn($subQ) => $subQ->where('name', 'like', "%{$search}%"));
            });
        }

        // Type filter
        if (!empty($filters['type'])) {
            $types = $this->normalizeArray($filters['type']);
            if (!empty($types)) {
                $query->whereIn('type', $types);
            }
        }

        // Status filter
        if (!empty($filters['status'])) {
            $statuses = $this->normalizeArray($filters['status']);
            if (!empty($statuses)) {
                $query->whereIn('status', $statuses);
            }
        }

        // Account filter
        if (!empty($filters['account_id'])) {
            $accountIds = $this->normalizeArray($filters['account_id'], true);
            if (!empty($accountIds)) {
                $query->where(function ($q) use ($accountIds) {
                    $q->whereIn('account_id', $accountIds)
                      ->orWhereIn('to_account_id', $accountIds);
                });
            }
        }

        // Category and Subcategory filters (Combined with OR)
        $this->applyCategoryFilters($query, $filters);

        // Tags filter
        if (!empty($filters['tag_ids'])) {
            $tagIds = $this->normalizeArray($filters['tag_ids'], true);
            if (!empty($tagIds)) {
                $query->whereHas('tags', fn($q) => $q->whereIn('tags.id', $tagIds));
            }
        }

        // Payment method filter
        if (!empty($filters['payment_method'])) {
            $methods = $this->normalizeArray($filters['payment_method']);
            if (!empty($methods)) {
                $query->whereIn('payment_method', $methods);
            }
        }

        // Amount range filter
        if (!empty($filters['amount_min'])) {
            $query->where('amount', '>=', $filters['amount_min']);
        }
        if (!empty($filters['amount_max'])) {
            $query->where('amount', '<=', $filters['amount_max']);
        }

        // Date range filter
        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            $query->whereBetween('transaction_date', [
                $filters['start_date'],
                $filters['end_date']
            ]);
        }

        return $query;
    }

    /**
     * Apply category and subcategory filters
     */
    private function applyCategoryFilters($query, array $filters)
    {
        $hasCategoryFilter = !empty($filters['category_id']);
        $hasSubcategoryFilter = !empty($filters['subcategory_id']);

        if ($hasCategoryFilter || $hasSubcategoryFilter) {
            $query->where(function($q) use ($filters, $hasCategoryFilter, $hasSubcategoryFilter) {

                if ($hasCategoryFilter) {
                    $categoryIds = $this->normalizeArray($filters['category_id'], true);
                    if (!empty($categoryIds)) {
                        $q->whereIn('category_id', $categoryIds);
                    }
                }

                if ($hasSubcategoryFilter) {
                    $subcategoryIds = $this->normalizeArray($filters['subcategory_id'], true);
                    if (!empty($subcategoryIds)) {
                        if ($hasCategoryFilter) {
                            $q->orWhereIn('subcategory_id', $subcategoryIds);
                        } else {
                            $q->whereIn('subcategory_id', $subcategoryIds);
                        }
                    }
                }
            });
        }
    }

    /**
     * Apply sorting to query
     */
    public function applySorting($query, string $sortBy)
    {
        switch ($sortBy) {
            case 'time_oldest':
                $query->orderBy('transaction_date', 'asc')
                      ->orderBy('transaction_time', 'asc')
                      ->orderBy('created_at', 'asc');
                break;
            case 'amount_lowest':
                $query->orderBy('amount', 'asc');
                break;
            case 'amount_highest':
                $query->orderBy('amount', 'desc');
                break;
            case 'absolute_lowest':
                $query->orderByRaw('ABS(amount) asc');
                break;
            case 'absolute_highest':
                $query->orderByRaw('ABS(amount) desc');
                break;
            case 'time_newest':
            default:
                $query->orderBy('transaction_date', 'desc')
                      ->orderBy('transaction_time', 'desc')
                      ->orderBy('created_at', 'desc');
                break;
        }

        return $query;
    }

    /**
     * Update account balances based on transaction
     */
    public function updateAccountBalances(Record $record)
    {
        if ($record->status !== 'completed') {
            return;
        }

        $account = Account::findOrFail($record->account_id);

        switch ($record->type) {
            case 'income':
                $account->increment('amount', $record->amount);
                break;

            case 'expense':
                $account->decrement('amount', $record->amount);
                break;

            case 'transfer':
                $toAccount = Account::findOrFail($record->to_account_id);
                $totalDeduction = $record->amount + ($record->transfer_fee ?? 0);
                $account->decrement('amount', $totalDeduction);
                $toAccount->increment('amount', $record->amount);
                break;
        }
    }

    /**
     * Revert account balance changes
     */
    public function revertAccountBalances(Record $record)
    {
        if ($record->status !== 'completed') {
            return;
        }

        $account = Account::findOrFail($record->account_id);

        switch ($record->type) {
            case 'income':
                $account->decrement('amount', $record->amount);
                break;

            case 'expense':
                $account->increment('amount', $record->amount);
                break;

            case 'transfer':
                $toAccount = Account::findOrFail($record->to_account_id);
                $totalDeduction = $record->amount + ($record->transfer_fee ?? 0);
                $account->increment('amount', $totalDeduction);
                $toAccount->decrement('amount', $record->amount);
                break;
        }
    }

    /**
     * Validate transfer specific rules
     */
    public function validateTransfer(array $data, int $userId): ?string
    {
        if ($data['type'] !== 'transfer') {
            return null;
        }

        $account = Account::where('id', $data['account_id'])
            ->where('user_id', $userId)
            ->first();

        $toAccount = Account::where('id', $data['to_account_id'])
            ->where('user_id', $userId)
            ->first();

        if (!$toAccount) {
            return 'Invalid destination account';
        }

        if ($data['account_id'] === $data['to_account_id']) {
            return 'Cannot transfer to the same account';
        }

        $totalDeduction = $data['amount'] + ($data['transfer_fee'] ?? 0);
        if ($account->amount < $totalDeduction) {
            return 'Insufficient balance in source account';
        }

        return null;
    }

    /**
     * Validate expense balance
     */
    public function validateExpenseBalance(array $data, int $userId): ?string
    {
        if ($data['type'] !== 'expense') {
            return null;
        }

        $account = Account::where('id', $data['account_id'])
            ->where('user_id', $userId)
            ->first();

        if ($account->amount < $data['amount']) {
            return 'Insufficient account balance';
        }

        return null;
    }

    /**
     * Normalize array input (handles both array and comma-separated string)
     */
    private function normalizeArray($value, bool $intOnly = false): array
    {
        if (empty($value)) return [];

        if (is_array($value)) {
            $filtered = array_filter($value, fn($v) => $v !== '' && $v !== null);
        } else {
            $filtered = array_filter(explode(',', $value), fn($v) => trim($v) !== '');
        }

        if ($intOnly) {
            return array_map('intval', array_filter($filtered, 'is_numeric'));
        }

        return array_values(array_map('trim', $filtered));
    }

    /**
     * Format filters for frontend
     */
    public function formatFilters(array $requestFilters): array
    {
        $toArray = function($value) {
            if (empty($value)) return [];
            if (is_array($value)) {
                return array_values(array_filter($value, fn($v) => $v !== '' && $v !== null));
            }
            $exploded = array_filter(explode(',', $value), fn($v) => trim($v) !== '');
            return array_values(array_map('trim', $exploded));
        };

        return [
            'search' => $requestFilters['search'] ?? null,
            'type' => $toArray($requestFilters['type'] ?? []),
            'status' => $toArray($requestFilters['status'] ?? []),
            'account_id' => $toArray($requestFilters['account_id'] ?? []),
            'category_id' => $toArray($requestFilters['category_id'] ?? []),
            'subcategory_id' => $toArray($requestFilters['subcategory_id'] ?? []),
            'tag_ids' => $toArray($requestFilters['tag_ids'] ?? []),
            'payment_method' => $toArray($requestFilters['payment_method'] ?? []),
            'amount_min' => $requestFilters['amount_min'] ?? null,
            'amount_max' => $requestFilters['amount_max'] ?? null,
            'sort_by' => $requestFilters['sort_by'] ?? 'time_newest',
            'start_date' => $requestFilters['start_date'] ?? null,
            'end_date' => $requestFilters['end_date'] ?? null,
        ];
    }
}
