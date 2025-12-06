<?php

namespace App\Services;

class BudgetBreakdownService
{
    /**
     * Get category breakdown
     */
    public function getCategoryBreakdown($transactions, float $totalSpent): array
    {
        if ($totalSpent == 0) return [];

        $breakdown = [];
        $grouped = $transactions->groupBy('category_id');

        foreach ($grouped as $categoryId => $items) {
            $category = $items->first()->category;
            if ($category) {
                $amount = $items->sum('amount');
                $breakdown[] = [
                    'name' => $category->name,
                    'amount' => (float) $amount,
                    'percentage' => round(($amount / $totalSpent) * 100, 1),
                    'color' => $category->color,
                    'icon' => $category->category_icon,
                ];
            }
        }

        return collect($breakdown)->sortByDesc('amount')->values()->all();
    }

    /**
     * Get subcategory breakdown
     */
    public function getSubcategoryBreakdown($transactions, float $totalSpent): array
    {
        if ($totalSpent == 0) return [];

        $breakdown = [];
        $grouped = $transactions->where('subcategory_id', '!=', null)->groupBy('subcategory_id');

        foreach ($grouped as $subcategoryId => $items) {
            $subcategory = $items->first()->subcategory;
            if ($subcategory) {
                $amount = $items->sum('amount');
                $breakdown[] = [
                    'name' => $subcategory->name,
                    'amount' => (float) $amount,
                    'percentage' => round(($amount / $totalSpent) * 100, 1),
                    'color' => $subcategory->color,
                    'icon' => $subcategory->subcat_icon,
                ];
            }
        }

        return collect($breakdown)->sortByDesc('amount')->values()->all();
    }

    /**
     * Get tag breakdown
     */
    public function getTagBreakdown($transactions, float $totalSpent): array
    {
        if ($totalSpent == 0) return [];

        $tagAmounts = [];

        foreach ($transactions as $transaction) {
            foreach ($transaction->tags as $tag) {
                if (!isset($tagAmounts[$tag->id])) {
                    $tagAmounts[$tag->id] = [
                        'name' => $tag->name,
                        'amount' => 0,
                        'color' => $tag->color,
                        'icon' => $tag->icon,
                    ];
                }
                $tagAmounts[$tag->id]['amount'] += $transaction->amount;
            }
        }

        $breakdown = [];
        foreach ($tagAmounts as $data) {
            $breakdown[] = [
                'name' => $data['name'],
                'amount' => (float) $data['amount'],
                'percentage' => round(($data['amount'] / $totalSpent) * 100, 1),
                'color' => $data['color'],
                'icon' => $data['icon'],
            ];
        }

        return collect($breakdown)->sortByDesc('amount')->values()->all();
    }

    /**
     * Get account breakdown
     */
    public function getAccountBreakdown($transactions, float $totalSpent): array
    {
        if ($totalSpent == 0) return [];

        $breakdown = [];
        $grouped = $transactions->groupBy('account_id');

        foreach ($grouped as $accountId => $items) {
            $account = $items->first()->account;
            if ($account) {
                $amount = $items->sum('amount');
                $breakdown[] = [
                    'name' => $account->name,
                    'amount' => (float) $amount,
                    'percentage' => round(($amount / $totalSpent) * 100, 1),
                    'color' => $account->color,
                    'icon' => $account->icon,
                ];
            }
        }

        return collect($breakdown)->sortByDesc('amount')->values()->all();
    }
}
