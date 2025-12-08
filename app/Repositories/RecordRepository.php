<?php

namespace App\Repositories;

use App\Models\Record;
use App\Models\Account;
use App\Models\WalletCat;
use App\Models\Tag;
use Illuminate\Support\Carbon;

class RecordRepository
{
    /**
     * Get all records for a user (unfiltered)
     */
    public function getAllForUser(int $userId)
    {
        return Record::where('user_id', $userId)
            ->with(['category:id,name', 'subcategory:id,name'])
            ->get(['id', 'category_id', 'subcategory_id']);
    }

    /**
     * Get query builder with relationships for filtering
     */
    public function getQueryWithRelations(int $userId)
    {
        return Record::with([
            'account:id,name,icon,color,account_type,amount',
            'toAccount:id,name,icon,color,account_type',
            'category:id,name,category_icon,color,type',
            'subcategory:id,name,subcat_icon,color',
            'tags:id,name,color,icon'
        ])->where('user_id', $userId);
    }

    /**
     * Get export query with relationships
     */
    public function getExportQuery(int $userId)
    {
        return Record::with([
            'account:id,name',
            'toAccount:id,name',
            'category:id,name',
            'subcategory:id,name',
            'tags:id,name'
        ])->where('user_id', $userId);
    }

    /**
     * Find record with relationships
     */
    public function findWithRelations(int $recordId)
    {
        return Record::with([
            'account:id,name,icon,color,account_type',
            'toAccount:id,name,icon,color,account_type',
            'category:id,name,category_icon,color,type',
            'subcategory:id,name,subcat_icon,color,nature',
            'tags:id,name,color,icon'
        ])->findOrFail($recordId);
    }

    /**
     * Get accounts for user
     */
    public function getAccountsForUser(int $userId)
    {
        return Account::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color', 'account_type', 'amount')
            ->get();
    }

    /**
     * Get categories with subcategories for user
     */
    public function getCategoriesForUser(int $userId)
    {
        return WalletCat::where('user_id', $userId)
            ->where('status', 'active')
            ->with('subcategories:id,category_id,name,subcat_icon,color,nature')
            ->select('id', 'name', 'type', 'category_icon', 'color', 'category_nature')
            ->get();
    }

    /**
     * Get tags for user
     */
    public function getTagsForUser(int $userId)
    {
        return Tag::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'color', 'icon')
            ->orderBy('name')
            ->get();
    }

    /**
     * Create record with relationships
     */
    public function createWithTags(array $data, int $userId): Record
    {
        $data['user_id'] = $userId;
        $data['transaction_date'] = Carbon::parse($data['transaction_date'])->format('Y-m-d');

        $tags = $data['tags'] ?? [];
        unset($data['tags']);

        $record = Record::create($data);

        if (!empty($tags)) {
            $record->tags()->attach($tags);
        }

        return $record;
    }

    /**
     * Update record with relationships
     */
    public function updateWithTags(Record $record, array $data): Record
    {
        $data['transaction_date'] = Carbon::parse($data['transaction_date'])->format('Y-m-d');

        $tags = $data['tags'] ?? null;
        unset($data['tags']);

        $record->update($data);

        if ($tags !== null) {
            $record->tags()->sync($tags);
        }

        return $record->fresh();
    }

    /**
     * Bulk delete records for user
     */
    public function bulkDeleteForUser(array $recordIds, int $userId)
    {
        return Record::whereIn('id', $recordIds)
            ->where('user_id', $userId)
            ->get();
    }

    /**
     * Verify account ownership
     */
    public function verifyAccountOwnership(int $accountId, int $userId): Account
    {
        return Account::where('id', $accountId)
            ->where('user_id', $userId)
            ->firstOrFail();
    }


    /**
     * Get count only (optimized)
     */
    public function getCountForUser(int $userId): int
    {
        return Record::where('user_id', $userId)->count();
    }

    /**
     * Optimized query with minimal data
     */
    public function getOptimizedQuery(int $userId)
    {
        return Record::select([
            'id', 'user_id', 'type', 'amount', 'status',
            'transaction_date', 'transaction_time',
            'note', 'account_id', 'to_account_id',
            'category_id', 'subcategory_id',
            'payment_method', 'reference_number', 'transfer_fee',
            'created_at'
        ])
        ->with([
            'account:id,name,icon,color,account_type',
            'toAccount:id,name,icon,color',
            'category:id,name,category_icon,color',
            'subcategory:id,name,subcat_icon,color',
            'tags:id,name,color,icon'
        ])
        ->where('user_id', $userId);
    }
}
