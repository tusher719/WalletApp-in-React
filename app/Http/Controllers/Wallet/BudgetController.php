<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\Record;
use App\Models\WalletCat;
use App\Models\Account;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class BudgetController extends Controller
{

    /**
     * Display a listing of budgets
     */
    public function index()
    {
        $userId = auth()->id();
        $currentDate = now();

        // Get ALL budgets first
        $allBudgets = Budget::with(['categories', 'subcategories', 'tags', 'accounts'])
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();

        // Separate active budgets
        $activeBudgets = $allBudgets->filter(function ($budget) {
            return $budget->status === 'active';
        })->map(function ($budget) use ($currentDate) {
            return $this->formatBudgetData($budget, $currentDate);
        })->values();

        // Separate archived budgets (inactive + closed)
        $archivedBudgets = $allBudgets->filter(function ($budget) {
            return in_array($budget->status, ['inactive', 'closed']);
        })->map(function ($budget) use ($currentDate) {
            return $this->formatBudgetData($budget, $currentDate);
        })->values();

        // Calculate totals (only active)
        $totalBudget = $activeBudgets->sum('amount');
        $totalSpent = $activeBudgets->sum('spent');

        return Inertia::render('wallets/Budget/Index', [
            'activeBudgets' => $activeBudgets,
            'archivedBudgets' => $archivedBudgets,
            'totalBudget' => $totalBudget,
            'totalSpent' => $totalSpent,
        ]);
    }


    /**
     * Format budget data
     */
    private function formatBudgetData($budget, $currentDate)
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
     * Show the form for creating a new budget
     */
    public function create()
    {
        $userId = auth()->id();

        // Get categories with subcategories
        $categories = WalletCat::with('subcategories:id,category_id,name,subcat_icon,color')
            ->where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'category_icon', 'color', 'type')
            ->orderBy('name')
            ->get();

        // Get accounts
        $accounts = Account::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color', 'account_type')
            ->orderBy('name')
            ->get();

        // Get tags
        $tags = Tag::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color')
            ->orderBy('name')
            ->get();

        return Inertia::render('wallets/Budget/Create', [
            'categories' => $categories,
            'accounts' => $accounts,
            'tags' => $tags,
        ]);
    }

    /**
     * Store a newly created budget
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'period' => 'required|in:daily,weekly,monthly,yearly,one-time',
            'start_date' => 'nullable|required_if:period,one-time|date',
            'end_date' => 'nullable|required_if:period,one-time|date|after:start_date',
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'exists:wallet_cats,id',
            'subcategory_ids' => 'nullable|array',
            'subcategory_ids.*' => 'exists:wallet_sub_cats,id',
            'tag_ids' => 'nullable|array',
            'tag_ids.*' => 'exists:tags,id',
            'account_ids' => 'nullable|array',
            'account_ids.*' => 'exists:accounts,id',
            'overspent_alert' => 'boolean',
            'risk_alert' => 'boolean',
            'alert_threshold' => 'nullable|integer|min:0|max:100',
        ]);

        // Create budget
        $budget = Budget::create([
            'user_id' => auth()->id(),
            'name' => $validated['name'],
            'amount' => $validated['amount'],
            'period' => $validated['period'],
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'overspent_alert' => $validated['overspent_alert'] ?? true,
            'risk_alert' => $validated['risk_alert'] ?? true,
            'alert_threshold' => $validated['alert_threshold'] ?? 80,
            'status' => 'active',
        ]);

        // Attach relationships
        if (!empty($validated['category_ids'])) {
            $budget->categories()->attach($validated['category_ids']);
        }

        if (!empty($validated['subcategory_ids'])) {
            $budget->subcategories()->attach($validated['subcategory_ids']);
        }

        if (!empty($validated['tag_ids'])) {
            $budget->tags()->attach($validated['tag_ids']);
        }

        if (!empty($validated['account_ids'])) {
            $budget->accounts()->attach($validated['account_ids']);
        }

        return redirect()->route('budget.index')
            ->with('success', 'Budget created successfully!');
    }

    /**
     * Display a specific budget with analytics
     */
    public function show(Budget $budget)
    {
        // Verify ownership
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        $currentDate = now();

        // Load relationships
        $budget->load(['categories', 'subcategories', 'tags', 'accounts']);

        // Get current period
        $period = $budget->getCurrentPeriod($currentDate);
        $periodStart = $period['start'];
        $periodEnd = $period['end'];

        // Get transactions for this period (ASC order for proper chart display)
        $transactions = Record::where('user_id', auth()->id())
            ->where('type', 'expense')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$periodStart, $periodEnd])
            ->with(['category', 'subcategory', 'account', 'tags'])
            ->orderBy('transaction_date', 'asc') // ✅ ASC for proper chart
            ->get();

        // Filter by budget criteria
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

        // Calculate spending
        $spent = $transactions->sum('amount');

        // ✅ Generate daily spending based on period type
        $dailySpending = [];

        if ($budget->period === 'weekly') {
            // ✅ WEEKLY: Only 7 days (Sat-Fri)
            $startOfWeek = $periodStart->copy()->startOfWeek(Carbon::SATURDAY);
            $endOfWeek = $startOfWeek->copy()->addDays(6); // Sat + 6 days = Fri

            for ($date = $startOfWeek->copy(); $date <= $endOfWeek; $date->addDay()) {
                $dayTransactions = $transactions->filter(function ($t) use ($date) {
                    return Carbon::parse($t->transaction_date)->isSameDay($date);
                });

                $dailySpending[] = [
                    'date' => $date->format('Y-m-d'),
                    'label' => $date->format('D'), // Sat, Sun, Mon, etc.
                    'amount' => (float) $dayTransactions->sum('amount'),
                ];
            }
        } elseif ($budget->period === 'monthly') {
            // MONTHLY: Each day of month
            for ($date = $periodStart->copy(); $date <= $periodEnd; $date->addDay()) {
                $dayTransactions = $transactions->filter(function ($t) use ($date) {
                    return Carbon::parse($t->transaction_date)->isSameDay($date);
                });

                $dailySpending[] = [
                    'date' => $date->format('Y-m-d'),
                    'label' => $date->format('j'), // Day number
                    'amount' => (float) $dayTransactions->sum('amount'),
                ];
            }
        } elseif ($budget->period === 'yearly') {
            // YEARLY: Each month
            for ($month = 0; $month < 12; $month++) {
                $monthStart = $periodStart->copy()->addMonths($month)->startOfMonth();
                $monthEnd = $monthStart->copy()->endOfMonth();

                $monthTransactions = $transactions->filter(function ($t) use ($monthStart, $monthEnd) {
                    $tDate = Carbon::parse($t->transaction_date);
                    return $tDate >= $monthStart && $tDate <= $monthEnd;
                });

                $dailySpending[] = [
                    'date' => $monthStart->format('Y-m-d'),
                    'label' => $monthStart->format('M'), // Jan, Feb, etc.
                    'amount' => (float) $monthTransactions->sum('amount'),
                ];
            }
        } else {
            // DAILY or ONE-TIME: Each day
            for ($date = $periodStart->copy(); $date <= $periodEnd; $date->addDay()) {
                $dayTransactions = $transactions->filter(function ($t) use ($date) {
                    return Carbon::parse($t->transaction_date)->isSameDay($date);
                });

                $dailySpending[] = [
                    'date' => $date->format('Y-m-d'),
                    'label' => $date->format('j M'), // 1 Dec
                    'amount' => (float) $dayTransactions->sum('amount'),
                ];
            }
        }

        // Get breakdowns
        $categoryBreakdown = $this->getCategoryBreakdown($transactions, $spent);
        $subcategoryBreakdown = $this->getSubcategoryBreakdown($transactions, $spent);
        $tagBreakdown = $this->getTagBreakdown($transactions, $spent);
        $accountBreakdown = $this->getAccountBreakdown($transactions, $spent);

        // ✅ Period stats - Fixed calculation
        $periodStartDate = $periodStart->copy()->startOfDay();
        $periodEndDate = $periodEnd->copy()->startOfDay();
        $todayDate = $currentDate->copy()->startOfDay();

        // Calculate total days (inclusive)
        $totalDays = (int) $periodStartDate->diffInDays($periodEndDate) + 1;

        // Days elapsed: Only count if today is within period
        if ($todayDate < $periodStartDate) {
            $daysElapsed = 0;
        } elseif ($todayDate > $periodEndDate) {
            $daysElapsed = $totalDays;
        } else {
            $daysElapsed = (int) $periodStartDate->diffInDays($todayDate) + 1;
        }

        // Days remaining: Only count if today is within period
        if ($todayDate >= $periodEndDate) {
            $daysRemaining = 0;
        } elseif ($todayDate < $periodStartDate) {
            $daysRemaining = $totalDays;
        } else {
            $daysRemaining = (int) $todayDate->diffInDays($periodEndDate);
        }

        $periodStats = [
            'total_days' => $totalDays,
            'days_elapsed' => $daysElapsed,
            'days_remaining' => $daysRemaining,
            'daily_budget' => $totalDays > 0 ? round($budget->amount / $totalDays, 2) : 0,
            'daily_average' => $daysElapsed > 0 ? round($spent / $daysElapsed, 2) : 0,
        ];

        // Format budget data
        $budgetData = [
            'id' => $budget->id,
            'name' => $budget->name,
            'amount' => (float) $budget->amount,
            'spent' => $spent,
            'remaining' => $budget->amount - $spent,
            'percentage' => $budget->amount > 0 ? ($spent / $budget->amount) * 100 : 0,
            'period' => $budget->period,
            'start_date' => $budget->start_date?->format('Y-m-d'),
            'end_date' => $budget->end_date?->format('Y-m-d'),
            'current_period_start' => $periodStart->format('Y-m-d'),
            'current_period_end' => $periodEnd->format('Y-m-d'),
            'overspent_alert' => $budget->overspent_alert,
            'risk_alert' => $budget->risk_alert,
            'alert_threshold' => $budget->alert_threshold,
            'is_over_budget' => $spent > $budget->amount,
            'is_near_limit' => $budget->amount > 0 && (($spent / $budget->amount) * 100) >= $budget->alert_threshold,
            'status' => $budget->status,
            'closed_at' => $budget->closed_at?->format('Y-m-d H:i:s'),
        ];

        return Inertia::render('wallets/Budget/Show', [
            'budget' => $budgetData,
            'transactions' => $transactions->values(), // ✅ Send all transactions for tooltip
            'dailySpending' => $dailySpending,
            'categoryBreakdown' => $categoryBreakdown,
            'subcategoryBreakdown' => $subcategoryBreakdown,
            'tagBreakdown' => $tagBreakdown,
            'accountBreakdown' => $accountBreakdown,
            'periodStats' => $periodStats,
        ]);
    }


    /**
     * Reactivate an inactive or closed budget
     */
    public function reactivate(Budget $budget)
    {
        // Verify ownership
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        // Cannot reactivate closed budgets
        if ($budget->status === 'closed') {
            return redirect()->back()->with('error', 'Cannot reactivate a closed budget. Please create a new one.');
        }

        // Reactivate
        $budget->update([
            'status' => 'active'
        ]);

        return redirect()->route('budget.index')->with('success', 'Budget reactivated successfully!');
    }

    /**
     * Show the form for editing a budget
     */
    public function edit(Budget $budget)
    {
        // Verify ownership
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        // Cannot edit closed budgets
        if ($budget->status === 'closed') {
            return redirect()->back()->with('error', 'Cannot edit a closed budget');
        }

        $userId = auth()->id();

        // Load relationships
        $budget->load(['categories', 'subcategories', 'tags', 'accounts']);

        // Get categories with subcategories
        $categories = WalletCat::with('subcategories:id,category_id,name,subcat_icon,color')
            ->where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'category_icon', 'color', 'type')
            ->orderBy('name')
            ->get();

        // Get accounts
        $accounts = Account::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color', 'account_type')
            ->orderBy('name')
            ->get();

        // Get tags
        $tags = Tag::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color')
            ->orderBy('name')
            ->get();

        // Format budget data for frontend
        $budgetData = [
            'id' => $budget->id,
            'name' => $budget->name,
            'amount' => (float) $budget->amount,
            'period' => $budget->period,
            'start_date' => $budget->start_date ? $budget->start_date->format('Y-m-d') : null,
            'end_date' => $budget->end_date ? $budget->end_date->format('Y-m-d') : null,
            'category_ids' => $budget->categories->pluck('id')->toArray(),
            'subcategory_ids' => $budget->subcategories->pluck('id')->toArray(),
            'tag_ids' => $budget->tags->pluck('id')->toArray(),
            'account_ids' => $budget->accounts->pluck('id')->toArray(),
            'overspent_alert' => $budget->overspent_alert,
            'risk_alert' => $budget->risk_alert,
            'alert_threshold' => $budget->alert_threshold,
            'status' => $budget->status,
        ];

        return Inertia::render('wallets/Budget/Edit', [
            'budget' => $budgetData,
            'categories' => $categories,
            'accounts' => $accounts,
            'tags' => $tags,
        ]);
    }

    /**
     * Update a budget
     */
    public function update(Request $request, Budget $budget)
    {
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        // Cannot update closed budgets
        if ($budget->status === 'closed') {
            return redirect()->back()->with('error', 'Cannot update a closed budget');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'period' => 'required|in:daily,weekly,monthly,yearly,one-time',
            'start_date' => 'nullable|required_if:period,one-time|date',
            'end_date' => 'nullable|required_if:period,one-time|date|after:start_date',
            'category_ids' => 'nullable|array',
            'subcategory_ids' => 'nullable|array',
            'tag_ids' => 'nullable|array',
            'account_ids' => 'nullable|array',
            'overspent_alert' => 'boolean',
            'risk_alert' => 'boolean',
            'alert_threshold' => 'nullable|integer|min:0|max:100',
            'status' => 'in:active,inactive',
        ]);

        // Update budget
        $budget->update([
            'name' => $validated['name'],
            'amount' => $validated['amount'],
            'period' => $validated['period'],
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'overspent_alert' => $validated['overspent_alert'] ?? true,
            'risk_alert' => $validated['risk_alert'] ?? true,
            'alert_threshold' => $validated['alert_threshold'] ?? 80,
            'status' => $validated['status'] ?? 'active',
        ]);

        // Sync relationships
        $budget->categories()->sync($validated['category_ids'] ?? []);
        $budget->subcategories()->sync($validated['subcategory_ids'] ?? []);
        $budget->tags()->sync($validated['tag_ids'] ?? []);
        $budget->accounts()->sync($validated['account_ids'] ?? []);

        return redirect()->route('budget.show', $budget->id)
            ->with('success', 'Budget updated successfully!');
    }

    /**
     * Close a budget
     */
    public function close(Budget $budget)
    {
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        $budget->close(auth()->id());

        return redirect()->route('budget.index')
            ->with('success', 'Budget closed successfully!');
    }

    /**
     * Delete a budget
     */
    public function destroy(Budget $budget)
    {
        if ($budget->user_id !== auth()->id()) {
            abort(403);
        }

        $budget->delete();

        return redirect()->back()->with('success', 'Budget deleted successfully!');
    }

    /**
     * Reopen a Budget
     */
    public function reopen(Budget $budget)
    {
        $budget->update(['status' => 'active', 'closed_at' => null]);
        return back()->with('success', 'Budget reopened successfully');
    }
    // ========================================
    // HELPER METHODS
    // ========================================

    /**
     * Get category breakdown
     */
    private function getCategoryBreakdown($transactions, $totalSpent)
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
    private function getSubcategoryBreakdown($transactions, $totalSpent)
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
    private function getTagBreakdown($transactions, $totalSpent)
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
    private function getAccountBreakdown($transactions, $totalSpent)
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
