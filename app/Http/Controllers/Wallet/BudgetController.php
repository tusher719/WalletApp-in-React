<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Http\Requests\Budget\StoreBudgetRequest;
use App\Http\Requests\Budget\UpdateBudgetRequest;
use App\Models\Budget;
use App\Repositories\BudgetRepository;
use App\Services\BudgetService;
use App\Services\BudgetBreakdownService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class BudgetController extends Controller
{
    use AuthorizesRequests;

    public function __construct(
        private BudgetRepository $budgetRepo,
        private BudgetService $budgetService,
        private BudgetBreakdownService $breakdownService
    ) {}

    /**
     * Display a listing of budgets
     */
    public function index()
    {
        $userId = auth()->id();
        $currentDate = now();

        $allBudgets = $this->budgetRepo->getAllForUser($userId);

        $activeBudgets = $allBudgets
            ->filter(fn($budget) => $budget->status === 'active')
            ->map(fn($budget) => $this->budgetService->formatBudgetData($budget, $currentDate))
            ->values();

        $archivedBudgets = $allBudgets
            ->filter(fn($budget) => in_array($budget->status, ['inactive', 'closed']))
            ->map(fn($budget) => $this->budgetService->formatBudgetData($budget, $currentDate))
            ->values();

        return Inertia::render('wallets/Budget/Index', [
            'activeBudgets' => $activeBudgets,
            'archivedBudgets' => $archivedBudgets,
            'totalBudget' => $activeBudgets->sum('amount'),
            'totalSpent' => $activeBudgets->sum('spent'),
        ]);
    }

    /**
     * Show the form for creating a new budget
     */
    public function create()
    {
        $userId = auth()->id();

        return Inertia::render('wallets/Budget/Create', [
            'categories' => $this->budgetRepo->getCategoriesForUser($userId),
            'accounts' => $this->budgetRepo->getAccountsForUser($userId),
            'tags' => $this->budgetRepo->getTagsForUser($userId),
        ]);
    }

    /**
     * Store a newly created budget
     */
    public function store(StoreBudgetRequest $request)
    {
        $this->budgetRepo->createWithRelationships(
            $request->validated(),
            auth()->id()
        );

        return redirect()->route('budget.index')
            ->with('success', 'Budget created successfully!');
    }

    /**
     * Display a specific budget with analytics
     */
    public function show(Budget $budget)
    {
        $this->authorize('view', $budget);

        $currentDate = now();
        $budget->load(['categories', 'subcategories', 'tags', 'accounts']);

        $period = $budget->getCurrentPeriod($currentDate);
        $periodStart = $period['start'];
        $periodEnd = $period['end'];

        $transactions = $this->budgetService->getFilteredTransactions($budget, $periodStart, $periodEnd);
        $spent = $transactions->sum('amount');

        $dailySpending = $this->budgetService->generateDailySpending($budget, $transactions, $periodStart, $periodEnd);
        $periodStats = $this->budgetService->calculatePeriodStats($budget, $periodStart, $periodEnd, $spent);

        $budgetData = array_merge(
            $this->budgetService->formatBudgetData($budget, $currentDate),
            [
                'spent' => $spent,
                'remaining' => $budget->amount - $spent,
                'percentage' => $budget->amount > 0 ? ($spent / $budget->amount) * 100 : 0,
                'is_over_budget' => $spent > $budget->amount,
                'is_near_limit' => $budget->amount > 0 && (($spent / $budget->amount) * 100) >= $budget->alert_threshold,
            ]
        );

        return Inertia::render('wallets/Budget/Show', [
            'budget' => $budgetData,
            'transactions' => $transactions->values(),
            'dailySpending' => $dailySpending,
            'categoryBreakdown' => $this->breakdownService->getCategoryBreakdown($transactions, $spent),
            'subcategoryBreakdown' => $this->breakdownService->getSubcategoryBreakdown($transactions, $spent),
            'tagBreakdown' => $this->breakdownService->getTagBreakdown($transactions, $spent),
            'accountBreakdown' => $this->breakdownService->getAccountBreakdown($transactions, $spent),
            'periodStats' => $periodStats,
        ]);
    }

    /**
     * Show the form for editing a budget
     */
    public function edit(Budget $budget)
    {
        $this->authorize('update', $budget);

        if ($budget->status === 'closed') {
            return redirect()->back()->with('error', 'Cannot edit a closed budget');
        }

        $userId = auth()->id();
        $budget->load(['categories', 'subcategories', 'tags', 'accounts']);

        $budgetData = [
            'id' => $budget->id,
            'name' => $budget->name,
            'amount' => (float) $budget->amount,
            'period' => $budget->period,
            'start_date' => $budget->start_date?->format('Y-m-d'),
            'end_date' => $budget->end_date?->format('Y-m-d'),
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
            'categories' => $this->budgetRepo->getCategoriesForUser($userId),
            'accounts' => $this->budgetRepo->getAccountsForUser($userId),
            'tags' => $this->budgetRepo->getTagsForUser($userId),
        ]);
    }

    /**
     * Update a budget
     */
    public function update(UpdateBudgetRequest $request, Budget $budget)
    {
        $this->authorize('update', $budget);

        if ($budget->status === 'closed') {
            return redirect()->back()->with('error', 'Cannot update a closed budget');
        }

        $this->budgetRepo->updateWithRelationships($budget, $request->validated());

        return redirect()->route('budget.show', $budget->id)
            ->with('success', 'Budget updated successfully!');
    }

    /**
     * Close a budget
     */
    public function close(Budget $budget)
    {
        $this->authorize('update', $budget);

        $budget->close(auth()->id());

        return redirect()->route('budget.index')
            ->with('success', 'Budget closed successfully!');
    }

    /**
     * Reopen a closed budget
     */
    public function reopen(Budget $budget)
    {
        $this->authorize('update', $budget);

        $budget->update([
            'status' => 'active',
            'closed_at' => null,
            'closed_by' => null,
        ]);

        return back()->with('success', 'Budget reopened successfully!');
    }

    /**
     * Reactivate an inactive budget
     */
    public function reactivate(Budget $budget)
    {
        $this->authorize('update', $budget);

        if ($budget->status === 'closed') {
            return redirect()->back()->with('error', 'Cannot reactivate a closed budget. Please create a new one.');
        }

        $budget->update(['status' => 'active']);

        return redirect()->route('budget.index')
            ->with('success', 'Budget reactivated successfully!');
    }

    /**
     * Delete a budget
     */
    public function destroy(Budget $budget)
    {
        $this->authorize('delete', $budget);

        $budget->delete();

        return redirect()->back()
            ->with('success', 'Budget deleted successfully!');
    }
}
