<?php
/*
========================================
📝 FILE: DashboardController.php
Version: v2.0.0
Last Updated: 2025-01-17
========================================
✅ Features:
- Multiple period support (Today, This Week, This Month, etc.)
- Period-to-period comparison (Previous, Year Ago)
- Budget summary data
- Enhanced trend data with future dates
- Optimized queries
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

        // Get period from request (default: this_month)
        $period = $request->get('period', 'this_month');
        $dateRange = $this->getDateRange($period, $now);

        // ============================================
        // 1. CURRENT PERIOD STATISTICS
        // ============================================
        $currentStats = $this->getPeriodStatistics(
            $userId,
            $dateRange['start'],
            $dateRange['end']
        );

        // ============================================
        // 2. PREVIOUS PERIOD STATISTICS (for comparison)
        // ============================================
        $previousRange = $this->getPreviousPeriodRange($period, $now);
        $previousStats = $this->getPeriodStatistics(
            $userId,
            $previousRange['start'],
            $previousRange['end']
        );

        // ============================================
        // 3. YEAR AGO STATISTICS (for comparison)
        // ============================================
        $yearAgoRange = $this->getYearAgoPeriodRange($period, $now);
        $yearAgoStats = $this->getPeriodStatistics(
            $userId,
            $yearAgoRange['start'],
            $yearAgoRange['end']
        );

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
        // 5. TOTAL BALANCE (All Active Accounts)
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
        // 7. TREND DATA (Daily/Monthly based on period)
        // ============================================
        $trendData = $this->getTrendData(
            $userId,
            $dateRange['start'],
            $dateRange['end'],
            $period
        );

        // ============================================
        // 8. RECENT TRANSACTIONS (Last 10)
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
        // 9. TOP 5 SPENDING CATEGORIES (Current Period)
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
            ->filter(fn($record) => $record->category) // Filter out null categories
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
        // 10. BUDGET SUMMARY (Active Budgets)
        // ============================================
        $budgets = Budget::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'amount', 'spent', 'alert_threshold', 'period')
            ->get()
            ->map(function ($budget) {
                $amount = (float)$budget->amount;
                $spent = (float)$budget->spent;
                $percentage = $amount > 0 ? ($spent / $amount) * 100 : 0;
                $remaining = $amount - $spent;

                $isOverBudget = $spent > $amount;
                $isNearLimit = !$isOverBudget && $percentage >= $budget->alert_threshold;

                return [
                    'id' => $budget->id,
                    'name' => $budget->name,
                    'amount' => $amount,
                    'spent' => $spent,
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
        ]);
    }

    // ============================================
    // HELPER METHODS
    // ============================================

    private function getDateRange(string $period, Carbon $now): array
    {
        return match ($period) {
            'today' => [
                'start' => $now->copy()->startOfDay()->toDateString(),
                'end' => $now->copy()->endOfDay()->toDateString(),
                'label' => 'Today',
            ],
            'this_week' => [
                'start' => $now->copy()->startOfWeek()->toDateString(),
                'end' => $now->copy()->endOfWeek()->toDateString(),
                'label' => 'This Week',
            ],
            'this_month' => [
                'start' => $now->copy()->startOfMonth()->toDateString(),
                'end' => $now->copy()->endOfMonth()->toDateString(),
                'label' => 'This Month',
            ],
            'this_year' => [
                'start' => $now->copy()->startOfYear()->toDateString(),
                'end' => $now->copy()->endOfYear()->toDateString(),
                'label' => 'This Year',
            ],
            'last_7_days' => [
                'start' => $now->copy()->subDays(6)->startOfDay()->toDateString(),
                'end' => $now->copy()->endOfDay()->toDateString(),
                'label' => 'Last 7 Days',
            ],
            'last_30_days' => [
                'start' => $now->copy()->subDays(29)->startOfDay()->toDateString(),
                'end' => $now->copy()->endOfDay()->toDateString(),
                'label' => 'Last 30 Days',
            ],
            'last_12_weeks' => [
                'start' => $now->copy()->subWeeks(11)->startOfWeek()->toDateString(),
                'end' => $now->copy()->endOfWeek()->toDateString(),
                'label' => 'Last 12 Weeks',
            ],
            'last_6_months' => [
                'start' => $now->copy()->subMonths(5)->startOfMonth()->toDateString(),
                'end' => $now->copy()->endOfMonth()->toDateString(),
                'label' => 'Last 6 Months',
            ],
            'last_1_year' => [
                'start' => $now->copy()->subYear()->addDay()->toDateString(),
                'end' => $now->copy()->toDateString(),
                'label' => 'Last 1 Year',
            ],
            'all' => [
                'start' => '2000-01-01',
                'end' => $now->copy()->endOfDay()->toDateString(),
                'label' => 'All Time',
            ],
            default => [
                'start' => $now->copy()->startOfMonth()->toDateString(),
                'end' => $now->copy()->endOfMonth()->toDateString(),
                'label' => 'This Month',
            ],
        };
    }

    private function getPreviousPeriodRange(string $period, Carbon $now): array
    {
        return match ($period) {
            'today' => [
                'start' => $now->copy()->subDay()->startOfDay()->toDateString(),
                'end' => $now->copy()->subDay()->endOfDay()->toDateString(),
            ],
            'this_week' => [
                'start' => $now->copy()->subWeek()->startOfWeek()->toDateString(),
                'end' => $now->copy()->subWeek()->endOfWeek()->toDateString(),
            ],
            'this_month' => [
                'start' => $now->copy()->subMonth()->startOfMonth()->toDateString(),
                'end' => $now->copy()->subMonth()->endOfMonth()->toDateString(),
            ],
            'this_year' => [
                'start' => $now->copy()->subYear()->startOfYear()->toDateString(),
                'end' => $now->copy()->subYear()->endOfYear()->toDateString(),
            ],
            default => [
                'start' => $now->copy()->subMonth()->startOfMonth()->toDateString(),
                'end' => $now->copy()->subMonth()->endOfMonth()->toDateString(),
            ],
        };
    }

    private function getYearAgoPeriodRange(string $period, Carbon $now): array
    {
        return match ($period) {
            'today' => [
                'start' => $now->copy()->subYear()->startOfDay()->toDateString(),
                'end' => $now->copy()->subYear()->endOfDay()->toDateString(),
            ],
            'this_week' => [
                'start' => $now->copy()->subYear()->startOfWeek()->toDateString(),
                'end' => $now->copy()->subYear()->endOfWeek()->toDateString(),
            ],
            'this_month' => [
                'start' => $now->copy()->subYear()->startOfMonth()->toDateString(),
                'end' => $now->copy()->subYear()->endOfMonth()->toDateString(),
            ],
            'this_year' => [
                'start' => $now->copy()->subYears(2)->startOfYear()->toDateString(),
                'end' => $now->copy()->subYears(2)->endOfYear()->toDateString(),
            ],
            default => [
                'start' => $now->copy()->subYear()->startOfMonth()->toDateString(),
                'end' => $now->copy()->subYear()->endOfMonth()->toDateString(),
            ],
        };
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

        // Calculate days in period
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

        // Determine grouping (daily or monthly)
        $daysDiff = $start->diffInDays($end);
        $groupByDay = $daysDiff <= 90; // Daily if <= 3 months

        if ($groupByDay) {
            // Daily grouping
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

            // Fill all dates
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
            // Monthly grouping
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

            // Fill all months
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

    private function calculatePercentageChange($oldValue, $newValue): float
    {
        if ($oldValue == 0) {
            return $newValue > 0 ? 100 : 0;
        }

        $change = (($newValue - $oldValue) / abs($oldValue)) * 100;
        return round($change, 1);
    }
}
