<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\Record;
use Illuminate\Support\Carbon;

class BudgetService
{
    /**
     * Format budget data for frontend
     */
    public function formatBudgetData(Budget $budget, Carbon $currentDate): array
    {
        $period = $budget->getCurrentPeriod($currentDate);
        $spent = $budget->calculateSpent($period['start'], $period['end']);

        return [
            'id' => $budget->id,
            'name' => $budget->name,
            'amount' => (float) $budget->amount,
            'spent' => $spent,
            'remaining' => $budget->amount - $spent,
            'percentage' => $budget->amount > 0 ? ($spent / $budget->amount) * 100 : 0,
            'period' => $budget->period,
            'start_date' => $budget->start_date?->format('Y-m-d'),
            'end_date' => $budget->end_date?->format('Y-m-d'),
            'current_period_start' => $period['start']->format('Y-m-d'),
            'current_period_end' => $period['end']->format('Y-m-d'),
            'alert_threshold' => $budget->alert_threshold,
            'is_over_budget' => $spent > $budget->amount,
            'is_near_limit' => $budget->amount > 0 && (($spent / $budget->amount) * 100) >= $budget->alert_threshold,
            'categories' => $budget->categories,
            'subcategories' => $budget->subcategories,
            'tags' => $budget->tags,
            'accounts' => $budget->accounts,
            'tracks_all_categories' => $budget->categories->isEmpty(),
            'tracks_all_accounts' => $budget->accounts->isEmpty(),
            'status' => $budget->status,
            'closed_at' => $budget->closed_at?->format('Y-m-d H:i:s'),
            'created_at' => $budget->created_at->toDateTimeString(),
        ];
    }

    /**
     * Get filtered transactions for a budget
     */
    public function getFilteredTransactions(Budget $budget, Carbon $periodStart, Carbon $periodEnd)
    {
        $transactions = Record::where('user_id', $budget->user_id)
            ->where('type', 'expense')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$periodStart, $periodEnd])
            ->with(['category', 'subcategory', 'account', 'tags'])
            ->orderBy('transaction_date', 'asc')
            ->get();

        // Apply budget filters
        if (!$budget->categories->isEmpty()) {
            $categoryIds = $budget->categories->pluck('id');
            $transactions = $transactions->whereIn('category_id', $categoryIds);
        }

        if (!$budget->subcategories->isEmpty()) {
            $subcategoryIds = $budget->subcategories->pluck('id');
            $transactions = $transactions->whereIn('subcategory_id', $subcategoryIds);
        }

        if (!$budget->accounts->isEmpty()) {
            $accountIds = $budget->accounts->pluck('id');
            $transactions = $transactions->whereIn('account_id', $accountIds);
        }

        if (!$budget->tags->isEmpty()) {
            $tagIds = $budget->tags->pluck('id')->toArray();
            $transactions = $transactions->filter(function ($record) use ($tagIds) {
                return $record->tags->pluck('id')->intersect($tagIds)->isNotEmpty();
            });
        }

        return $transactions;
    }

    /**
     * Calculate period statistics
     */
    public function calculatePeriodStats(Budget $budget, Carbon $periodStart, Carbon $periodEnd, float $spent): array
    {
        $currentDate = now();
        $periodStartDate = $periodStart->copy()->startOfDay();
        $periodEndDate = $periodEnd->copy()->startOfDay();
        $todayDate = $currentDate->copy()->startOfDay();

        $totalDays = (int) $periodStartDate->diffInDays($periodEndDate) + 1;

        // Days elapsed
        if ($todayDate < $periodStartDate) {
            $daysElapsed = 0;
        } elseif ($todayDate > $periodEndDate) {
            $daysElapsed = $totalDays;
        } else {
            $daysElapsed = (int) $periodStartDate->diffInDays($todayDate) + 1;
        }

        // Days remaining
        if ($todayDate >= $periodEndDate) {
            $daysRemaining = 0;
        } elseif ($todayDate < $periodStartDate) {
            $daysRemaining = $totalDays;
        } else {
            $daysRemaining = (int) $todayDate->diffInDays($periodEndDate);
        }

        return [
            'total_days' => $totalDays,
            'days_elapsed' => $daysElapsed,
            'days_remaining' => $daysRemaining,
            'daily_budget' => $totalDays > 0 ? round($budget->amount / $totalDays, 2) : 0,
            'daily_average' => $daysElapsed > 0 ? round($spent / $daysElapsed, 2) : 0,
        ];
    }

    /**
     * Generate daily spending data based on period type
     */
    public function generateDailySpending(Budget $budget, $transactions, Carbon $periodStart, Carbon $periodEnd): array
    {
        $dailySpending = [];

        switch ($budget->period) {
            case 'weekly':
                $dailySpending = $this->generateWeeklySpending($transactions, $periodStart);
                break;
            case 'yearly':
                $dailySpending = $this->generateYearlySpending($transactions, $periodStart);
                break;
            case 'monthly':
                $dailySpending = $this->generateMonthlySpending($transactions, $periodStart, $periodEnd);
                break;
            default:
                $dailySpending = $this->generateDefaultSpending($transactions, $periodStart, $periodEnd);
                break;
        }

        return $dailySpending;
    }

    /**
     * Generate weekly spending (7 days: Sat-Fri)
     */
    private function generateWeeklySpending($transactions, Carbon $periodStart): array
    {
        $dailySpending = [];
        $startOfWeek = $periodStart->copy()->startOfWeek(Carbon::SATURDAY);
        $endOfWeek = $startOfWeek->copy()->addDays(6);

        for ($date = $startOfWeek->copy(); $date <= $endOfWeek; $date->addDay()) {
            $dayTransactions = $transactions->filter(fn($t) => Carbon::parse($t->transaction_date)->isSameDay($date));
            $dailySpending[] = [
                'date' => $date->format('Y-m-d'),
                'label' => $date->format('D'),
                'amount' => (float) $dayTransactions->sum('amount'),
            ];
        }

        return $dailySpending;
    }

    /**
     * Generate yearly spending (12 months)
     */
    private function generateYearlySpending($transactions, Carbon $periodStart): array
    {
        $dailySpending = [];

        for ($month = 0; $month < 12; $month++) {
            $monthStart = $periodStart->copy()->addMonths($month)->startOfMonth();
            $monthEnd = $monthStart->copy()->endOfMonth();

            $monthTransactions = $transactions->filter(function ($t) use ($monthStart, $monthEnd) {
                $tDate = Carbon::parse($t->transaction_date);
                return $tDate >= $monthStart && $tDate <= $monthEnd;
            });

            $dailySpending[] = [
                'date' => $monthStart->format('Y-m-d'),
                'label' => $monthStart->format('M'),
                'amount' => (float) $monthTransactions->sum('amount'),
            ];
        }

        return $dailySpending;
    }

    /**
     * Generate monthly spending (each day)
     */
    private function generateMonthlySpending($transactions, Carbon $periodStart, Carbon $periodEnd): array
    {
        $dailySpending = [];

        for ($date = $periodStart->copy(); $date <= $periodEnd; $date->addDay()) {
            $dayTransactions = $transactions->filter(fn($t) => Carbon::parse($t->transaction_date)->isSameDay($date));
            $dailySpending[] = [
                'date' => $date->format('Y-m-d'),
                'label' => $date->format('j'),
                'amount' => (float) $dayTransactions->sum('amount'),
            ];
        }

        return $dailySpending;
    }

    /**
     * Generate default spending (daily/one-time)
     */
    private function generateDefaultSpending($transactions, Carbon $periodStart, Carbon $periodEnd): array
    {
        $dailySpending = [];

        for ($date = $periodStart->copy(); $date <= $periodEnd; $date->addDay()) {
            $dayTransactions = $transactions->filter(fn($t) => Carbon::parse($t->transaction_date)->isSameDay($date));
            $dailySpending[] = [
                'date' => $date->format('Y-m-d'),
                'label' => $date->format('j M'),
                'amount' => (float) $dayTransactions->sum('amount'),
            ];
        }

        return $dailySpending;
    }
}
