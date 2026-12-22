<?php
/*
========================================
📝 FILE: DashboardController.php
Version: v2.1.0
Last Updated: 2025-01-17
========================================
✅ Works with shared DateRangePicker
✅ Accepts start_date & end_date params
✅ Period-to-period comparison
✅ Budget summary data
✅ Optimized queries
========================================
*/

namespace App\Http\Controllers;

use App\Models\Account;
use App\Models\Budget;
use App\Models\Record;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
{
    $userId = auth()->id();
    $now = Carbon::now();

    // ============================================
    // DATE RANGE HANDLING
    // ============================================
    $startDate = $request->get('start_date');
    $endDate = $request->get('end_date');

    if ($startDate && $endDate) {
        $dateRange = [
            'start' => $startDate,
            'end' => $endDate,
            'label' => 'Custom Range',
        ];
        $period = 'custom';
    } else {
        $period = 'this_month';
        $dateRange = $this->getDateRange($period, $now);
    }

    // ============================================
    // 1. CURRENT PERIOD STATISTICS
    // ============================================
    $currentStats = $this->getPeriodStatistics(
        $userId,
        $dateRange['start'],
        $dateRange['end']
    );

    // ============================================
    // 2. PREVIOUS PERIOD STATISTICS
    // ============================================
    $previousRange = $this->getPreviousPeriodRange($dateRange['start'], $dateRange['end']);
    $previousStats = $this->getPeriodStatistics(
        $userId,
        $previousRange['start'],
        $previousRange['end']
    );

    // ============================================
    // 3. YEAR AGO STATISTICS
    // ============================================
    $yearAgoRange = $this->getYearAgoPeriodRange($dateRange['start'], $dateRange['end']);
    $yearAgoStats = $this->getPeriodStatistics(
        $userId,
        $yearAgoRange['start'],
        $yearAgoRange['end']
    );

    // ============================================
    // ✅ 3.5. GET DAILY COMPARISON DATA (MOVED HERE!)
    // ============================================
    // Current period daily data
    $currentStats['cash_flow_data'] = $this->getDailyComparisonData($userId, $dateRange['start'], $dateRange['end'], 'cash_flow');
    $currentStats['income_data'] = $this->getDailyComparisonData($userId, $dateRange['start'], $dateRange['end'], 'income');
    $currentStats['expense_data'] = $this->getDailyComparisonData($userId, $dateRange['start'], $dateRange['end'], 'expense');

    // Previous period daily data
    $previousStats['cash_flow_data'] = $this->getDailyComparisonData($userId, $previousRange['start'], $previousRange['end'], 'cash_flow');
    $previousStats['income_data'] = $this->getDailyComparisonData($userId, $previousRange['start'], $previousRange['end'], 'income');
    $previousStats['expense_data'] = $this->getDailyComparisonData($userId, $previousRange['start'], $previousRange['end'], 'expense');

    // Year ago period daily data
    $yearAgoStats['cash_flow_data'] = $this->getDailyComparisonData($userId, $yearAgoRange['start'], $yearAgoRange['end'], 'cash_flow');
    $yearAgoStats['income_data'] = $this->getDailyComparisonData($userId, $yearAgoRange['start'], $yearAgoRange['end'], 'income');
    $yearAgoStats['expense_data'] = $this->getDailyComparisonData($userId, $yearAgoRange['start'], $yearAgoRange['end'], 'expense');

    // ============================================
    // 4. CALCULATE PERCENTAGE CHANGES
    // ============================================
    $changes = [
        'income' => $this->calculatePercentageChange(
            $previousStats['total_income'],
            $currentStats['total_income']
        ),
        'expense' => $this->calculatePercentageChange(
            $previousStats['total_expense'],
            $currentStats['total_expense']
        ),
        'savings' => $this->calculatePercentageChange(
            $previousStats['net_savings'],
            $currentStats['net_savings']
        ),
    ];

    // ============================================
    // 5. TOTAL BALANCE
    // ============================================
    $totalBalance = Account::where('user_id', $userId)
        ->where('status', 'active')
        ->sum('amount');

    // ============================================
    // 6. ACCOUNTS OVERVIEW
    // ============================================
    $accounts = Account::where('user_id', $userId)
        ->where('status', 'active')
        ->select('id', 'name', 'slug', 'account_type', 'amount', 'currency', 'color', 'icon')
        ->orderBy('amount', 'desc')
        ->get();

    // ============================================
    // 7. TREND DATA
    // ============================================
    $trendData = $this->getTrendData(
        $userId,
        $dateRange['start'],
        $dateRange['end'],
        $period
    );
    $trendData = $this->withBalances(
        $trendData,
        $userId,
        (float) $totalBalance,
        $dateRange['start'],
        $dateRange['end']
    );

    // ============================================
    // 8. RECENT TRANSACTIONS
    // ============================================
    $recentTransactions = Record::with([
        'account:id,name,icon,color',
        'category:id,name,category_icon,color',
        'subcategory:id,name'
    ])
        ->where('user_id', $userId)
        ->where('status', 'completed')
        ->orderBy('transaction_date', 'desc')
        ->orderBy('created_at', 'desc')
        ->limit(10)
        ->get();

    // ============================================
    // 9. TOP CATEGORIES
    // ============================================
    $topCategories = Record::select(
        'category_id',
        DB::raw('COUNT(*) as count'),
        DB::raw('SUM(amount) as total')
    )
        ->where('user_id', $userId)
        ->where('type', 'expense')
        ->where('status', 'completed')
        ->whereBetween('transaction_date', [$dateRange['start'], $dateRange['end']])
        ->whereNotNull('category_id')
        ->groupBy('category_id')
        ->orderBy('total', 'desc')
        ->limit(5)
        ->with('category:id,name,category_icon,color')
        ->get()
        ->filter(fn($record) => $record->category)
        ->map(function ($record) use ($currentStats) {
            return [
                'id' => $record->category->id,
                'name' => $record->category->name,
                'icon' => $record->category->category_icon ?? 'Wallet',
                'color' => $record->category->color ?? '#6366f1',
                'total' => (float)$record->total,
                'count' => $record->count,
                'percentage' => $currentStats['total_expense'] > 0
                    ? round(($record->total / $currentStats['total_expense']) * 100, 1)
                    : 0,
            ];
        })
        ->values();

    // ============================================
    // 10. BUDGET SUMMARY
    // ============================================
    $budgets = Budget::where('user_id', $userId)
        ->where('status', 'active')
        ->select('id', 'name', 'amount', 'alert_threshold', 'period', 'start_date', 'end_date')
        ->get()
        ->map(function ($budget) use ($userId, $now) {
            $periodDates = $this->getBudgetPeriodDates($budget, $now);

            $spent = DB::table('records')
                ->where('user_id', $userId)
                ->where('type', 'expense')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [
                    $periodDates['start'],
                    $periodDates['end']
                ]);

            $budgetCategories = DB::table('budget_categories')
                ->where('budget_id', $budget->id)
                ->pluck('category_id');

            $budgetSubcategories = DB::table('budget_subcategories')
                ->where('budget_id', $budget->id)
                ->pluck('subcategory_id');

            $budgetTags = DB::table('budget_tags')
                ->where('budget_id', $budget->id)
                ->pluck('tag_id');

            $budgetAccounts = DB::table('budget_accounts')
                ->where('budget_id', $budget->id)
                ->pluck('account_id');

            if ($budgetCategories->isNotEmpty()) {
                $spent = $spent->whereIn('category_id', $budgetCategories);
            }

            if ($budgetSubcategories->isNotEmpty()) {
                $spent = $spent->whereIn('subcategory_id', $budgetSubcategories);
            }

            if ($budgetTags->isNotEmpty()) {
                $spent = $spent->whereExists(function ($query) use ($budgetTags) {
                    $query->select(DB::raw(1))
                        ->from('record_tag')
                        ->whereColumn('record_tag.record_id', 'records.id')
                        ->whereIn('record_tag.tag_id', $budgetTags);
                });
            }

            if ($budgetAccounts->isNotEmpty()) {
                $spent = $spent->whereIn('account_id', $budgetAccounts);
            }

            $spentAmount = (float)$spent->sum('amount');
            $amount = (float)$budget->amount;
            $percentage = $amount > 0 ? ($spentAmount / $amount) * 100 : 0;
            $remaining = $amount - $spentAmount;

            $isOverBudget = $spentAmount > $amount;
            $isNearLimit = !$isOverBudget && $percentage >= $budget->alert_threshold;

            return [
                'id' => $budget->id,
                'name' => $budget->name,
                'amount' => $amount,
                'spent' => $spentAmount,
                'remaining' => $remaining,
                'percentage' => round($percentage, 1),
                'is_over_budget' => $isOverBudget,
                'is_near_limit' => $isNearLimit,
                'period' => $budget->period,
            ];
        })
        ->sortByDesc('percentage')
        ->take(6)
        ->values();

    return Inertia::render('wallets/Dashboard/Index', [
        'summary' => [
            'total_balance' => (float)$totalBalance,
            'current_income' => $currentStats['total_income'],
            'current_expense' => $currentStats['total_expense'],
            'current_savings' => $currentStats['net_savings'],
            'income_change' => $changes['income'],
            'expense_change' => $changes['expense'],
            'savings_change' => $changes['savings'],
            'total_transactions' => $currentStats['transaction_count'],
            'avg_daily_expense' => $currentStats['avg_daily_expense'],
        ],
        'comparison' => [
            'current' => $currentStats,
            'previous' => $previousStats,
            'year_ago' => $yearAgoStats,
        ],
        'period' => $period,
        'dateRange' => [
            'start' => $dateRange['start'],
            'end' => $dateRange['end'],
            'label' => $dateRange['label'],
        ],
        'accounts' => $accounts,
        'trendData' => $trendData,
        'recentTransactions' => $recentTransactions,
        'topCategories' => $topCategories,
        'budgets' => $budgets,
        'safeToSpend' => $this->getSafeToSpend($userId, $now, (float) $totalBalance),
    ]);
}

/**
 * ✅ Get daily time series data for comparison chart
 */
/**
 * ✅ Get daily time series data - FILL ALL DATES
 */
private function getDailyComparisonData($userId, $startDate, $endDate, $type = 'cash_flow'): array
{
    // Get daily aggregated data
    $data = Record::select(
        DB::raw('DATE(transaction_date) as date'),
        DB::raw('SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income'),
        DB::raw('SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense')
    )
        ->where('user_id', $userId)
        ->where('status', 'completed')
        ->whereBetween('transaction_date', [$startDate, $endDate])
        ->groupBy('date')
        ->orderBy('date')
        ->get()
        ->keyBy('date');

    // ✅ Generate all dates in range
    $start = Carbon::parse($startDate);
    $end = Carbon::parse($endDate);
    $result = [];

    $current = $start->copy();
    while ($current->lte($end)) {
        $dateKey = $current->toDateString();

        if ($data->has($dateKey)) {
            $income = (float)$data[$dateKey]->income;
            $expense = (float)$data[$dateKey]->expense;
        } else {
            $income = 0.0;
            $expense = 0.0;
        }

        $amount = 0;
        if ($type === 'cash_flow') {
            $amount = $income - $expense;
        } elseif ($type === 'income') {
            $amount = $income;
        } elseif ($type === 'expense') {
            $amount = $expense;
        }

        $result[] = [
            'date' => $dateKey,
            'amount' => (float)$amount,
        ];

        $current->addDay();
    }

    return $result;
}

// ... keep all other helper methods as they are ...

    // ============================================
    // HELPER METHODS
    // ============================================

    private function getDateRange(string $period, Carbon $now): array
    {
        $currentDayOfWeek = $now->dayOfWeek;
        if ($currentDayOfWeek == 6) {
            $currentWeekStart = $now->copy()->startOfDay();
        } else {
            $daysToSubtract = ($currentDayOfWeek + 1) % 7;
            $currentWeekStart = $now->copy()->subDays($daysToSubtract)->startOfDay();
        }
        $currentWeekEnd = $currentWeekStart->copy()->addDays(6)->endOfDay();

        $previousWeekStart = $currentWeekStart->copy()->subWeek()->startOfDay();
        $previousWeekEnd = $previousWeekStart->copy()->addDays(6)->endOfDay();

        return match ($period) {
            'today' => [
                'start' => $now->copy()->startOfDay()->toDateString(),
                'end' => $now->copy()->endOfDay()->toDateString(),
                'label' => 'Today',
            ],
            'yesterday' => [
                'start' => $now->copy()->subDay()->startOfDay()->toDateString(),
                'end' => $now->copy()->subDay()->endOfDay()->toDateString(),
                'label' => 'Yesterday',
            ],
            'this_week' => [
                'start' => $currentWeekStart->toDateString(),
                'end' => $currentWeekEnd->toDateString(),
                'label' => 'This Week',
            ],
            'previous_week' => [
                'start' => $previousWeekStart->toDateString(),
                'end' => $previousWeekEnd->toDateString(),
                'label' => 'Previous Week',
            ],
            'this_month' => [
                'start' => $now->copy()->startOfMonth()->toDateString(),
                'end' => $now->copy()->endOfMonth()->toDateString(),
                'label' => 'This Month',
            ],
            'previous_month' => [
                'start' => $now->copy()->subMonth()->startOfMonth()->toDateString(),
                'end' => $now->copy()->subMonth()->endOfMonth()->toDateString(),
                'label' => 'Previous Month',
            ],
            'this_year' => [
                'start' => $now->copy()->startOfYear()->toDateString(),
                'end' => $now->copy()->endOfYear()->toDateString(),
                'label' => 'This Year',
            ],
            default => [
                'start' => $now->copy()->startOfMonth()->toDateString(),
                'end' => $now->copy()->endOfMonth()->toDateString(),
                'label' => 'This Month',
            ],
        };
    }

    private function getPreviousPeriodRange(string $startDate, string $endDate): array
    {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);
        $diff = $start->diffInDays($end) + 1;

        return [
            'start' => $start->copy()->subDays($diff)->toDateString(),
            'end' => $end->copy()->subDays($diff)->toDateString(),
        ];
    }

    private function getYearAgoPeriodRange(string $startDate, string $endDate): array
    {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);

        return [
            'start' => $start->copy()->subYear()->toDateString(),
            'end' => $end->copy()->subYear()->toDateString(),
        ];
    }

    private function getPeriodStatistics($userId, $startDate, $endDate): array
    {
        $income = Record::where('user_id', $userId)
            ->where('type', 'income')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum('amount');

        $expense = Record::where('user_id', $userId)
            ->where('type', 'expense')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum('amount');

        $transactionCount = Record::where('user_id', $userId)
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->count();

        $netSavings = $income - $expense;
        $cashFlow = $income - $expense;

        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);
        $daysInPeriod = max($start->diffInDays($end) + 1, 1);

        $avgDailyExpense = $daysInPeriod > 0 ? $expense / $daysInPeriod : 0;

        return [
            'total_income' => (float)$income,
            'total_expense' => (float)$expense,
            'net_savings' => (float)$netSavings,
            'cash_flow' => (float)$cashFlow,
            'transaction_count' => $transactionCount,
            'avg_daily_expense' => round($avgDailyExpense, 2),
        ];
    }

    private function getTrendData($userId, $startDate, $endDate, $period): array
    {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);
        $now = Carbon::now();

        $daysDiff = $start->diffInDays($end);
        $groupByDay = $daysDiff <= 90;

        if ($groupByDay) {
            $data = Record::select(
                DB::raw('DATE(transaction_date) as date'),
                DB::raw('SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income'),
                DB::raw('SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense')
            )
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->groupBy('date')
                ->orderBy('date')
                ->get()
                ->keyBy('date');

            $result = [];
            $current = $start->copy();

            while ($current->lte($end)) {
                $dateKey = $current->toDateString();
                $isFuture = $current->isAfter($now);

                if ($data->has($dateKey)) {
                    $result[] = [
                        'date' => $dateKey,
                        'label' => $current->format('M d'),
                        'displayLabel' => $current->format('D d'),
                        'income' => (float)$data[$dateKey]->income,
                        'expense' => (float)$data[$dateKey]->expense,
                        'net' => (float)($data[$dateKey]->income - $data[$dateKey]->expense),
                        'isFuture' => $isFuture,
                    ];
                } else {
                    $result[] = [
                        'date' => $dateKey,
                        'label' => $current->format('M d'),
                        'displayLabel' => $current->format('D d'),
                        'income' => 0.0,
                        'expense' => 0.0,
                        'net' => 0.0,
                        'isFuture' => $isFuture,
                    ];
                }

                $current->addDay();
            }

            return $result;
        } else {
            $data = Record::select(
                DB::raw('DATE_FORMAT(transaction_date, "%Y-%m") as month'),
                DB::raw('SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income'),
                DB::raw('SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense')
            )
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->groupBy('month')
                ->orderBy('month')
                ->get()
                ->keyBy('month');

            $result = [];
            $current = $start->copy()->startOfMonth();
            $endMonth = $end->copy()->startOfMonth();

            while ($current->lte($endMonth)) {
                $monthKey = $current->format('Y-m');
                $isFuture = $current->isAfter($now);

                if ($data->has($monthKey)) {
                    $result[] = [
                        'date' => $monthKey,
                        'label' => $current->format('M Y'),
                        'displayLabel' => $current->format('M'),
                        'income' => (float)$data[$monthKey]->income,
                        'expense' => (float)$data[$monthKey]->expense,
                        'net' => (float)($data[$monthKey]->income - $data[$monthKey]->expense),
                        'isFuture' => $isFuture,
                    ];
                } else {
                    $result[] = [
                        'date' => $monthKey,
                        'label' => $current->format('M Y'),
                        'displayLabel' => $current->format('M'),
                        'income' => 0.0,
                        'expense' => 0.0,
                        'net' => 0.0,
                        'isFuture' => $isFuture,
                    ];
                }

                $current->addMonth();
            }

            return $result;
        }
    }

    /**
     * Add the closing balance to each trend point.
     *
     * Balances are not stored per day, so they are worked out backwards from today's total
     * using the same rules as RecordService::updateAccountBalances(). Records dated in the
     * future have already changed the account balance, so they count as today.
     */
    private function withBalances(array $trendData, int $userId, float $total, string $startDate, string $endDate): array
    {
        $today = Carbon::now()->toDateString();
        $start = Carbon::parse($startDate)->toDateString();
        $end = Carbon::parse($endDate)->toDateString();
        $active = Account::where('user_id', $userId)->where('status', 'active')->pluck('id')->flip();

        $changes = [];
        $records = Record::where('user_id', $userId)
            ->where('status', 'completed')
            ->where('transaction_date', '>=', min($start, $today))
            ->toBase()
            ->get(['type', 'amount', 'transfer_fee', 'account_id', 'to_account_id', 'transaction_date']);

        foreach ($records as $record) {
            $amount = (float) $record->amount;
            $change = 0.0;
            if ($active->has($record->account_id)) {
                $change += $record->type === 'income' ? $amount : -($amount + (float) $record->transfer_fee);
            }
            if ($record->type === 'transfer' && $record->to_account_id && $active->has($record->to_account_id)) {
                $change += $amount;
            }
            $date = min(substr($record->transaction_date, 0, 10), $today);
            $changes[$date] = ($changes[$date] ?? 0) + $change;
        }
        krsort($changes);

        // Walk from the newest point to the oldest, undoing every change made after it.
        $balance = $total;
        $undoAfter = function (string $date) use (&$changes, &$balance): float {
            while ($changes && array_key_first($changes) > $date) {
                $balance -= array_shift($changes);
            }

            return round($balance, 2);
        };

        for ($i = count($trendData) - 1; $i >= 0; $i--) {
            $date = $trendData[$i]['date'];
            $closing = strlen($date) === 7 ? min(Carbon::parse($date.'-01')->endOfMonth()->toDateString(), $end) : $date;
            $trendData[$i]['balance'] = $trendData[$i]['isFuture'] ? null : $undoAfter($closing);
        }

        return $trendData;
    }

    /**
     * What can be spent per day until the end of the current month.
     *
     * This month's income minus its expenses, never more than the account balance, shared over
     * the days left. Today's spending is added back first, so the daily limit stays the same
     * during the day. Always the current month, whatever date range the page shows.
     */
    private function getSafeToSpend(int $userId, Carbon $now, float $balance): array
    {
        $today = $now->toDateString();
        $monthEnd = $now->copy()->endOfMonth();
        $daysLeft = $monthEnd->day - $now->day + 1;

        $totals = Record::where('user_id', $userId)
            ->where('status', 'completed')
            ->whereDate('transaction_date', '>=', $now->copy()->startOfMonth()->toDateString())
            ->whereDate('transaction_date', '<=', $monthEnd->toDateString())
            ->toBase()
            ->selectRaw('COALESCE(SUM(CASE WHEN type = "income" THEN amount END), 0) as income')
            ->selectRaw('COALESCE(SUM(CASE WHEN type = "expense" THEN amount END), 0) as expense')
            ->selectRaw('COALESCE(SUM(CASE WHEN type = "expense" AND DATE(transaction_date) = ? THEN amount END), 0) as today', [$today])
            ->selectRaw('COALESCE(SUM(CASE WHEN type = "expense" AND DATE(transaction_date) <= ? THEN amount END), 0) as to_date', [$today])
            ->first();

        $unspent = (float) $totals->income - (float) $totals->expense;
        $available = min($unspent, $balance);
        $average = (float) $totals->to_date / $now->day;

        return [
            'income' => (float) $totals->income,
            'available' => round($available, 2),
            'limited_by_balance' => $balance < $unspent,
            'per_day' => max(0, floor(($available + (float) $totals->today) / $daysLeft)),
            'spent_today' => (float) $totals->today,
            'average' => round($average, 2),
            'projected' => round($available - $average * ($daysLeft - 1), 2),
            'days_left' => $daysLeft,
            'month_end' => $monthEnd->toDateString(),
        ];
    }

    private function calculatePercentageChange($oldValue, $newValue): float
    {
        if ($oldValue == 0) {
            return $newValue > 0 ? 100 : 0;
        }

        $change = (($newValue - $oldValue) / abs($oldValue)) * 100;
        return round($change, 1);
    }

    private function getBudgetPeriodDates($budget, Carbon $now): array
    {
        $period = $budget->period;

        if ($period === 'one-time' && $budget->start_date && $budget->end_date) {
            return [
                'start' => $budget->start_date,
                'end' => $budget->end_date,
            ];
        }

        switch ($period) {
            case 'daily':
                return [
                    'start' => $now->copy()->startOfDay()->toDateString(),
                    'end' => $now->copy()->endOfDay()->toDateString(),
                ];

            case 'weekly':
                $currentDayOfWeek = $now->dayOfWeek;
                if ($currentDayOfWeek == 6) {
                    $weekStart = $now->copy()->startOfDay();
                } else {
                    $daysToSubtract = ($currentDayOfWeek + 1) % 7;
                    $weekStart = $now->copy()->subDays($daysToSubtract)->startOfDay();
                }
                $weekEnd = $weekStart->copy()->addDays(6)->endOfDay();

                return [
                    'start' => $weekStart->toDateString(),
                    'end' => $weekEnd->toDateString(),
                ];

            case 'monthly':
                return [
                    'start' => $now->copy()->startOfMonth()->toDateString(),
                    'end' => $now->copy()->endOfMonth()->toDateString(),
                ];

            case 'yearly':
                return [
                    'start' => $now->copy()->startOfYear()->toDateString(),
                    'end' => $now->copy()->endOfYear()->toDateString(),
                ];

            default:
                return [
                    'start' => $now->copy()->startOfMonth()->toDateString(),
                    'end' => $now->copy()->endOfMonth()->toDateString(),
                ];
        }
    }
}
