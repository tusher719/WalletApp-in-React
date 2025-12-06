<?php

namespace App\Repositories;

use App\Models\Budget;
use App\Models\WalletCat;
use App\Models\Account;
use App\Models\Tag;

class BudgetRepository
{
    /**
     * Get all budgets for a user
     */
    public function getAllForUser(int $userId)
    {
        return Budget::with(['categories', 'subcategories', 'tags', 'accounts'])
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Get active budgets for a user
     */
    public function getActiveForUser(int $userId)
    {
        return Budget::with(['categories', 'subcategories', 'tags', 'accounts'])
            ->where('user_id', $userId)
            ->where('status', 'active')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Get archived budgets for a user
     */
    public function getArchivedForUser(int $userId)
    {
        return Budget::with(['categories', 'subcategories', 'tags', 'accounts'])
            ->where('user_id', $userId)
            ->whereIn('status', ['inactive', 'closed'])
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Find budget with relationships
     */
    public function findWithRelations(int $budgetId)
    {
        return Budget::with(['categories', 'subcategories', 'tags', 'accounts'])
            ->findOrFail($budgetId);
    }

    /**
     * Get categories with subcategories for user
     */
    public function getCategoriesForUser(int $userId)
    {
        return WalletCat::with('subcategories:id,category_id,name,subcat_icon,color')
            ->where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'category_icon', 'color', 'type')
            ->orderBy('name')
            ->get();
    }

    /**
     * Get accounts for user
     */
    public function getAccountsForUser(int $userId)
    {
        return Account::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color', 'account_type')
            ->orderBy('name')
            ->get();
    }

    /**
     * Get tags for user
     */
    public function getTagsForUser(int $userId)
    {
        return Tag::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color')
            ->orderBy('name')
            ->get();
    }

    /**
     * Create budget with relationships
     */
    public function createWithRelationships(array $data, int $userId): Budget
    {
        $budget = Budget::create([
            'user_id' => $userId,
            'name' => $data['name'],
            'amount' => $data['amount'],
            'period' => $data['period'],
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
            'overspent_alert' => $data['overspent_alert'] ?? true,
            'risk_alert' => $data['risk_alert'] ?? true,
            'alert_threshold' => $data['alert_threshold'] ?? 80,
            'status' => 'active',
        ]);

        $this->syncRelationships($budget, $data);

        return $budget;
    }

    /**
     * Update budget with relationships
     */
    public function updateWithRelationships(Budget $budget, array $data): Budget
    {
        $budget->update([
            'name' => $data['name'],
            'amount' => $data['amount'],
            'period' => $data['period'],
            'start_date' => $data['start_date'] ?? null,
            'end_date' => $data['end_date'] ?? null,
            'overspent_alert' => $data['overspent_alert'] ?? true,
            'risk_alert' => $data['risk_alert'] ?? true,
            'alert_threshold' => $data['alert_threshold'] ?? 80,
            'status' => $data['status'] ?? 'active',
        ]);

        $this->syncRelationships($budget, $data);

        return $budget;
    }

    /**
     * Sync budget relationships
     */
    private function syncRelationships(Budget $budget, array $data): void
    {
        $budget->categories()->sync($data['category_ids'] ?? []);
        $budget->subcategories()->sync($data['subcategory_ids'] ?? []);
        $budget->tags()->sync($data['tag_ids'] ?? []);
        $budget->accounts()->sync($data['account_ids'] ?? []);
    }
}
