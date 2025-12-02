<?php
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: DashboardController.php
Version: v1.0.0
Last Updated: 2025-01-17

✅ Completed Features:
- Current month income/expense/transfer stats
- Net balance across all accounts
- Recent 10 transactions
- Top 5 spending categories with percentage
- Account balance overview cards
- Savings rate calculation
- Previous month comparison

❌ Pending Tasks:
- Chart data optimization for large datasets

🛠 AI Workflow Rules:
DO:
- Calculate all stats dynamically
- Use eager loading for performance
- Show completed transactions only
- Group by categories efficiently

DON'T:
- Remove user_id security checks
- Load unnecessary relations
- Calculate cancelled/pending transactions

📜 Updates Log:
- v1.0.0 (2025-01-17): Initial dashboard implementation
========================================
*/

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Record;
use App\Models\WalletCat;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Display wallet dashboard with comprehensive statistics
     */
    public function index()
    {
        $userId = auth()->id();
        $now = Carbon::now();

        // Current month date range
        $currentMonthStart = $now->copy()->startOfMonth()->toDateString();
        $currentMonthEnd = $now->copy()->endOfMonth()->toDateString();

        // Previous month date range
        $previousMonthStart = $now->copy()->subMonth()->startOfMonth()->toDateString();
        $previousMonthEnd = $now->copy()->subMonth()->endOfMonth()->toDateString();

        // ============================================
        // 1. CURRENT MONTH STATISTICS
        // ============================================
        $currentStats = $this->getMonthStatistics($userId, $currentMonthStart, $currentMonthEnd);
        $previousStats = $this->getMonthStatistics($userId, $previousMonthStart, $previousMonthEnd);

        // Calculate percentage changes
        $changes = [
            'income' => $this->calculatePercentageChange($previousStats['total_income'], $currentStats['total_income']),
            'expense' => $this->calculatePercentageChange($previousStats['total_expense'], $currentStats['total_expense']),
            'savings' => $this->calculatePercentageChange($previousStats['net_savings'], $currentStats['net_savings']),
        ];

        // ============================================
        // 2. NET BALANCE (All Active Accounts)
        // ============================================
        $totalBalance = Account::where('user_id', $userId)
            ->where('status', 'active')
            ->sum('amount');

        // ============================================
        // 3. ACCOUNT OVERVIEW CARDS
        // ============================================
        $accounts = Account::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'slug', 'account_type', 'amount', 'currency', 'color', 'icon')
            ->orderBy('amount', 'desc')
            ->get()
            ->map(function ($account) use ($totalBalance) {
                return [
                    'id' => $account->id,
                    'name' => $account->name,
                    'slug' => $account->slug,
                    'account_type' => $account->account_type,
                    'amount' => (float)$account->amount,
                    'currency' => $account->currency,
                    'color' => $account->color,
                    'icon' => $account->icon,
                    'percentage' => $totalBalance > 0 ? round(($account->amount / $totalBalance) * 100, 1) : 0,
                ];
            });

        // ============================================
        // 4. RECENT 10 TRANSACTIONS
        // ============================================
        $recentTransactions = Record::with([
            'account:id,name,icon,color',
            'toAccount:id,name,icon,color',
            'category:id,name,category_icon,color',
            'subcategory:id,name,subcat_icon,color'
        ])
            ->where('user_id', $userId)
            ->where('status', 'completed')
            ->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        // ============================================
        // 5. TOP 5 SPENDING CATEGORIES (Current Month)
        // ============================================
        $topCategories = Record::select(
            'category_id',
            DB::raw('SUM(amount) as total_spent')
        )
            ->where('user_id', $userId)
            ->where('type', 'expense')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$currentMonthStart, $currentMonthEnd])
            ->groupBy('category_id')
            ->orderBy('total_spent', 'desc')
            ->limit(5)
            ->with('category:id,name,category_icon,color')
            ->get()
            ->map(function ($record) use ($currentStats) {
                return [
                    'category' => $record->category,
                    'total_spent' => (float)$record->total_spent,
                    'percentage' => $currentStats['total_expense'] > 0
                        ? round(($record->total_spent / $currentStats['total_expense']) * 100, 1)
                        : 0,
                ];
            });

        // ============================================
        // 6. SPENDING TREND (Last 7 Days)
        // ============================================
        $last7Days = $now->copy()->subDays(6)->toDateString();
        $spendingTrend = Record::select(
            DB::raw('DATE(transaction_date) as date'),
            DB::raw('SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income'),
            DB::raw('SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense')
        )
            ->where('user_id', $userId)
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$last7Days, $now->toDateString()])
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function ($record) {
                return [
                    'date' => $record->date,
                    'label' => Carbon::parse($record->date)->format('M d'),
                    'income' => (float)$record->income,
                    'expense' => (float)$record->expense,
                ];
            });

        // Fill missing dates with zeros
        $filledTrend = $this->fillMissingDates($spendingTrend, $last7Days, $now->toDateString());

        // ============================================
        // 7. TRANSACTION COUNT BY TYPE (Current Month)
        // ============================================
        $transactionCount = Record::select(
            'type',
            DB::raw('COUNT(*) as count')
        )
            ->where('user_id', $userId)
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$currentMonthStart, $currentMonthEnd])
            ->groupBy('type')
            ->get()
            ->pluck('count', 'type');

        return Inertia::render('wallets/Dashboard/Index', [
            // Summary object (matches React Props)
    'summary' => [
        'total_balance' => (float)$totalBalance,
        'current_month_income' => $currentStats['total_income'],
        'current_month_expense' => $currentStats['total_expense'],
        'current_month_savings' => $currentStats['net_savings'],
        'income_change' => $changes['income'],
        'expense_change' => $changes['expense'],
        'total_transactions' => $transactionCount->get('income', 0) + $transactionCount->get('expense', 0) + $transactionCount->get('transfer', 0),
        'avg_daily_expense' => $currentStats['total_expense'] > 0 ? round($currentStats['total_expense'] / $now->day, 2) : 0,
    ],

    'accounts' => $accounts,
    'recentTransactions' => $recentTransactions,

    'topCategories' => $topCategories->map(function($cat) use ($currentMonthStart, $currentMonthEnd) {
        return [
            'id' => $cat['category']->id,
            'name' => $cat['category']->name,
            'icon' => $cat['category']->category_icon,
            'color' => $cat['category']->color,
            'total' => $cat['total_spent'],
            'count' => Record::where('category_id', $cat['category']->id)
                ->where('user_id', auth()->id())
                ->where('type', 'expense')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$currentMonthStart, $currentMonthEnd])
                ->count(),
            'percentage' => $cat['percentage'],
        ];
    }),

    'dailyTrend' => $filledTrend,
    'accountTypeDistribution' => [],
    'currentMonth' => $now->format('F Y'),
        ]);
    }

    /**
     * Get statistics for a given month
     */
    private function getMonthStatistics($userId, $startDate, $endDate)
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

        $transfersOut = Record::where('user_id', $userId)
            ->where('type', 'transfer')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum(DB::raw('amount + COALESCE(transfer_fee, 0)'));

        $transfersIn = Record::where('user_id', $userId)
            ->where('type', 'transfer')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->sum('amount');

        $netSavings = $income - $expense;
        $savingsRate = $income > 0 ? ($netSavings / $income) * 100 : 0;

        return [
            'total_income' => (float)$income,
            'total_expense' => (float)$expense,
            'net_savings' => (float)$netSavings,
            'savings_rate' => round($savingsRate, 1),
            'total_transfers_out' => (float)$transfersOut,
            'total_transfers_in' => (float)$transfersIn,
        ];
    }

    /**
     * Calculate percentage change between two values
     */
    private function calculatePercentageChange($oldValue, $newValue)
    {
        if ($oldValue == 0) {
            return $newValue > 0 ? 100 : 0;
        }

        $change = (($newValue - $oldValue) / abs($oldValue)) * 100;
        return round($change, 1);
    }

    /**
     * Fill missing dates in trend data with zeros
     */
    private function fillMissingDates($trendData, $startDate, $endDate)
    {
        $filled = [];
        $current = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);

        // Create a map of existing data
        $dataMap = $trendData->keyBy('date');

        while ($current->lte($end)) {
            $dateKey = $current->toDateString();

            if ($dataMap->has($dateKey)) {
                $filled[] = $dataMap[$dateKey];
            } else {
                $filled[] = [
                    'date' => $dateKey,
                    'label' => $current->format('M d'),
                    'income' => 0.0,
                    'expense' => 0.0,
                ];
            }

            $current->addDay();
        }

        return $filled;
    }
}
