<?php

namespace App\Services;

use App\Models\Budget;
use Illuminate\Support\Carbon;

class BudgetService
{
    /**
     * The period a budget shows: the current one, or for a closed budget the one it was closed in.
     */
    public function period(Budget $budget, ?Carbon $now = null): array
    {
        $at = $budget->status === 'closed' ? $budget->closed_at : null;

        return $budget->getCurrentPeriod($at ?? $now ?? now());
    }

    /**
     * Format budget data for frontend. `$period` is for another period than the current one.
     */
    public function formatBudgetData(Budget $budget, Carbon $currentDate, ?array $period = null): array
    {
        $period ??= $this->period($budget, $currentDate);
        $amount = (float) $budget->amount;
        $spent = round($budget->calculateSpent($period['start'], $period['end']), 2);
        $remaining = round($amount - $spent, 2);
        $percentage = $amount > 0 ? ($spent / $amount) * 100 : 0;

        $first = $period['start']->copy()->startOfDay();
        $last = $period['end']->copy()->startOfDay();
        $today = $currentDate->copy()->startOfDay();
        $running = $budget->status === 'active' && $today->betweenIncluded($first, $last);
        $totalDays = (int) $first->diffInDays($last) + 1;
        $daysElapsed = $budget->status === 'closed' ? $totalDays : max(0, min($totalDays, (int) $first->diffInDays($today, false) + 1));
        // Today still counts as a day to spend on.
        $daysLeft = $running ? $totalDays - $daysElapsed + 1 : 0;

        return [
            'id' => $budget->id,
            'name' => $budget->name,
            'amount' => $amount,
            'spent' => $spent,
            'remaining' => $remaining,
            'percentage' => $percentage,
            'period' => $budget->period,
            'current_period_start' => $first->toDateString(),
            'current_period_end' => $last->toDateString(),
            'state' => match (true) {
                $budget->status !== 'active' => $budget->status,
                $today->lt($first) => 'upcoming',
                $today->gt($last) => 'ended',
                $remaining < 0 => 'over',
                $budget->risk_alert && $percentage >= $budget->alert_threshold => 'near',
                default => 'ok',
            },
            'total_days' => $totalDays,
            'days_elapsed' => $daysElapsed,
            'days_left' => $daysLeft,
            'daily_budget' => round($amount / $totalDays, 2),
            'daily_average' => $daysElapsed > 0 ? round($spent / $daysElapsed, 2) : 0,
            // Where it ends when every day stays like the days so far. On the first day there is nothing to go by.
            'forecast' => $running && $spent > 0 && $daysElapsed > 1 && $daysLeft > 1 ? round($spent / $daysElapsed * $totalDays, 2) : null,
            'daily_left' => $daysLeft > 0 ? round(max($remaining, 0) / $daysLeft, 2) : null,
            'icon' => $budget->categories->first()?->category_icon ?? $budget->subcategories->first()?->subcat_icon,
            'color' => $budget->categories->first()?->color ?? $budget->subcategories->first()?->color,
            'categories' => $budget->categories->pluck('name')->merge($budget->subcategories->pluck('name'))->all(),
            'accounts' => $budget->accounts->pluck('name')->all(),
            'tags' => $budget->tags->pluck('name')->all(),
            'status' => $budget->status,
        ];
    }

    /**
     * The period that a day is in, never later than the latest one. A budget with its own dates has only one.
     */
    public function periodAt(Budget $budget, ?string $day): array
    {
        $latest = $this->period($budget);
        if (! $day || $budget->period === 'one-time') {
            return $latest;
        }
        $date = Carbon::parse($day);

        return $date->lt($latest['start']) ? $budget->getCurrentPeriod($date) : $latest;
    }

    /**
     * This period and the ones before it, oldest first, for as long as there is something in them.
     * The limit is always the one of today: older limits are not kept.
     */
    public function history(Budget $budget, array $shown, int $count = 6): array
    {
        if ($budget->period === 'one-time') {
            return ['periods' => [], 'previous' => null, 'next' => null];
        }

        $before = fn (array $period) => $budget->getCurrentPeriod($period['start']->copy()->subDay());
        $after = fn (array $period) => $budget->getCurrentPeriod($period['end']->copy()->addDay());
        $latest = $this->period($budget);
        $oldest = $budget->spending(Carbon::parse('1970-01-01'), $latest['end'])->min('transaction_date');
        $hasBefore = fn (array $period) => $oldest !== null && $period['start']->toDateString() > $oldest;

        // The latest ones, or when an older one is shown those that end with it.
        $period = $latest;
        $starts = [];
        for ($i = 0; $i < $count; $i++) {
            $starts[] = $period['start']->toDateString();
            $period = $before($period);
        }
        $period = in_array($shown['start']->toDateString(), $starts, true) ? $latest : $shown;

        $periods = [];
        while (count($periods) < $count) {
            array_unshift($periods, [
                'start' => $period['start']->toDateString(),
                'end' => $period['end']->toDateString(),
                'spent' => round($budget->calculateSpent($period['start'], $period['end']), 2),
            ]);
            if (! $hasBefore($period)) {
                break;
            }
            $period = $before($period);
        }

        return [
            'periods' => $periods,
            'previous' => $hasBefore($shown) ? $before($shown)['start']->toDateString() : null,
            'next' => $shown['start']->lt($latest['start']) ? $after($shown)['start']->toDateString() : null,
        ];
    }

    /**
     * The transactions a budget counts, newest first
     */
    public function getTransactions(Budget $budget, Carbon $periodStart, Carbon $periodEnd)
    {
        return $budget->spending($periodStart, $periodEnd)
            ->with(['category', 'subcategory', 'account', 'tags'])
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->get();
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
     * Generate weekly spending (7 days, from the user's first day of the week)
     */
    private function generateWeeklySpending($transactions, Carbon $periodStart): array
    {
        $dailySpending = [];
        $startOfWeek = $periodStart->copy()->startOfDay();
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
