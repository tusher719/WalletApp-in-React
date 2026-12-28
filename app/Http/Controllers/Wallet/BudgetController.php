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
use Illuminate\Support\Carbon;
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
        return Inertia::render('wallets/Budget/Index', [
            'budgets' => $this->budgetRepo->getAllForUser(auth()->id())
                ->map(fn ($budget) => $this->budgetService->formatBudgetData($budget, now())),
        ]);
    }

    /**
     * Show the form for creating a new budget
     */
    public function create()
    {
        $userId = auth()->id();

        return Inertia::render('wallets/Budget/Form', [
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
    public function show(Request $request, Budget $budget)
    {
        $this->authorize('view', $budget);

        $budget->load(['categories', 'subcategories', 'tags', 'accounts']);
        $day = $request->validate(['period' => 'nullable|date_format:Y-m-d|after:1970-01-01'])['period'] ?? null;
        $period = $this->budgetService->periodAt($budget, $day);
        ['start' => $start, 'end' => $end] = $period;
        $transactions = $this->budgetService->getTransactions($budget, $start, $end);

        return Inertia::render('wallets/Budget/Show', [
            'budget' => $this->budgetService->formatBudgetData($budget, now(), $period),
            'history' => $this->budgetService->history($budget, $period),
            'transactions' => $transactions->map(fn ($record) => [
                'id' => $record->id,
                'date' => Carbon::parse($record->transaction_date)->toDateString(),
                'amount' => (float) $record->amount,
                'note' => $record->note,
                'category' => $record->category?->name,
                'subcategory' => $record->subcategory?->name,
                'icon' => $record->category?->category_icon,
                'color' => $record->category?->color,
                'account' => $record->account?->name,
            ]),
            'dailySpending' => $this->budgetService->generateDailySpending($budget, $transactions, $start, $end),
            'breakdowns' => $this->breakdownService->all($transactions),
        ]);
    }

    /**
     * Show the form for editing a budget
     */
    public function edit(Budget $budget)
    {
        $this->authorize('update', $budget);

        if ($budget->status === 'closed') {
            return redirect()->route('budget.show', $budget)->with('error', 'Reopen this budget to edit it');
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
            'risk_alert' => $budget->risk_alert,
            'alert_threshold' => $budget->alert_threshold,
            'status' => $budget->status,
        ];

        return Inertia::render('wallets/Budget/Form', [
            'budget' => $budgetData,
            'categories' => $this->budgetRepo->getCategoriesForUser($userId, $budgetData['category_ids']),
            'accounts' => $this->budgetRepo->getAccountsForUser($userId, $budgetData['account_ids']),
            'tags' => $this->budgetRepo->getTagsForUser($userId, $budgetData['tag_ids']),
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

        return back()
            ->with('success', 'Budget reactivated successfully!');
    }

    /**
     * Delete a budget
     */
    public function destroy(Budget $budget)
    {
        $this->authorize('delete', $budget);

        $budget->delete();

        return redirect()->route('budget.index')
            ->with('success', 'Budget deleted successfully!');
    }
}
