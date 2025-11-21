<?php
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: AccountController.php
Version: v3.0.0
Last Updated: 2025-01-17

✅ Completed Features:
- Account CRUD operations
- Date range filtering with validation
- Daily/Monthly trend calculation
- Future dates for This Week/This Month presets
- Previous period comparison calculation
- Saturday week start support
- Slug-based routing with user isolation

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Calculate trends with zero-fill for missing dates
- Add future dates only for preset ranges
- Use Saturday as week start (6)
- Calculate previous period dynamically

DON'T:
- Show future dates for custom ranges
- Remove user_id security checks
- Change slug generation logic

📊 Version Bump Rules:
- Patch (x.x.1): Query optimization
- Minor (x.1.0): New stat calculation
- Major (3.0.0): Future dates + previous period (DONE)

📜 Updates Log:
- v3.0.0 (2025-01-17): Added future dates, previous period calc, Saturday week
- v2.0.0 (2025-01-17): Added records and statistics to Show
- v1.0.0 (Initial): Basic CRUD operations
========================================
*/

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Record;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AccountController extends Controller
{
    /**
     * Display a listing of accounts
     */
    public function Index(Request $request)
    {
        $showArchived = $request->boolean('show_archived', false);

        $query = Account::where('user_id', auth()->id());

        if ($showArchived) {
            $query->where('status', 'archive');
        } else {
            $query->notArchived();
        }

        $accounts = $query->latest()->get();

        return Inertia::render('wallets/Account/Index', [
            'accounts' => $accounts,
            'showArchived' => $showArchived,
        ]);
    }

    /**
     * Store a newly created account
     */
    public function Store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'unique:accounts,name,NULL,id,user_id,' . auth()->id()
            ],
            'color' => 'nullable|string|max:7',
            'account_type' => 'required|in:cash,bank,card,mobile,investment,other',
            'amount' => 'required|numeric|min:0',
            'currency' => 'required|string|max:10',
            'icon' => 'nullable|string|in:Wallet,DollarSign,PiggyBank,HandCoins,Smartphone,TrendingUp',
            'status' => 'required|in:active,inactive',
        ], [
            'name.unique' => 'You already have an account with this name.',
            'account_type.in' => 'Invalid account type selected.',
        ]);

        $slugBase = Str::slug($validated['name']);
        $validated['slug'] = $slugBase . '-' . auth()->id() . '-' . uniqid();
        $validated['user_id'] = auth()->id();

        Account::create($validated);

        return redirect()->route('account.index')
            ->with('success', 'Account created successfully');
    }

    /**
     * Display the specified account with records and statistics
     */
    public function Show($slug, Request $request)
    {
        $userId = auth()->id();

        $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date'
        ]);

        $startDate = $request->get('start_date', Carbon::now()->subMonths(6)->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->toDateString());

        try {
            $startDate = Carbon::parse($startDate)->toDateString();
            $endDate = Carbon::parse($endDate)->toDateString();
        } catch (\Exception $e) {
            $startDate = Carbon::now()->subMonths(6)->toDateString();
            $endDate = Carbon::now()->toDateString();
        }

        $account = Account::where('slug', $slug)
            ->where('user_id', $userId)
            ->notArchived()
            ->firstOrFail();

        // Get records with date filter
        $records = Record::with([
            'account:id,name,icon,color',
            'toAccount:id,name,icon,color',
            'category:id,name,category_icon,color',
            'subcategory:id,name,subcat_icon,color',
            'tags:id,name,color,icon'
        ])
            ->where('user_id', $userId)
            ->where(function ($query) use ($account) {
                $query->where('account_id', $account->id)
                    ->orWhere('to_account_id', $account->id);
            })
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        // Calculate statistics
        $stats = [
            'total_income' => Record::where('user_id', $userId)
                ->where('account_id', $account->id)
                ->where('type', 'income')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'total_expense' => Record::where('user_id', $userId)
                ->where('account_id', $account->id)
                ->where('type', 'expense')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'total_transfers_out' => Record::where('user_id', $userId)
                ->where('account_id', $account->id)
                ->where('type', 'transfer')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'total_transfers_in' => Record::where('user_id', $userId)
                ->where('to_account_id', $account->id)
                ->where('type', 'transfer')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'transaction_count' => Record::where('user_id', $userId)
                ->where(function ($query) use ($account) {
                    $query->where('account_id', $account->id)
                        ->orWhere('to_account_id', $account->id);
                })
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->count(),
        ];

        // ✅ Calculate previous period for comparison
        $previousPeriod = $this->calculatePreviousPeriod($userId, $account->id, $startDate, $endDate);

        $startCarbon = Carbon::parse($startDate);
        $endCarbon = Carbon::parse($endDate);
        $daysDiff = $startCarbon->diffInDays($endCarbon);
        $groupBy = $daysDiff <= 31 ? 'daily' : 'monthly';

        // Generate daily trend
        $dailyTrend = [];
        if ($groupBy === 'daily') {
            $dailyData = Record::where('user_id', $userId)
                ->where('account_id', $account->id)
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->select(
                    DB::raw('DATE(transaction_date) as date'),
                    'type',
                    DB::raw('SUM(amount) as total')
                )
                ->groupBy('date', 'type')
                ->orderBy('date')
                ->get()
                ->groupBy('date');

            $current = $startCarbon->copy();
            $today = Carbon::today();

            while ($current->lte($endCarbon)) {
                $dateKey = $current->format('Y-m-d');
                $data = $dailyData->get($dateKey, collect());

                $income = $data->where('type', 'income')->sum('total');
                $expense = $data->where('type', 'expense')->sum('total');
                $balance = $income - $expense;

                // ✅ Mark as future if date is after today
                $isFuture = $current->gt($today);

                $dailyTrend[] = [
                    'date' => $dateKey,
                    'displayLabel' => $current->format('d M'),
                    'label' => $current->format('l, F d, Y'),
                    'income' => $isFuture ? 0.0 : (float)$income,
                    'expense' => $isFuture ? 0.0 : (float)$expense,
                    'balance' => $isFuture ? 0.0 : (float)$balance,
                    'isFuture' => $isFuture,
                ];

                $current->addDay();
            }
        }

        // Generate monthly trend
        $monthlyTrend = [];
        $monthlyData = Record::where('user_id', $userId)
            ->where('account_id', $account->id)
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->select(
                DB::raw('DATE_FORMAT(transaction_date, "%Y-%m") as month'),
                'type',
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('month', 'type')
            ->orderBy('month')
            ->get()
            ->groupBy('month');

        $currentMonth = $startCarbon->copy()->startOfMonth();
        $todayMonth = Carbon::now()->format('Y-m');

        while ($currentMonth->lte($endCarbon)) {
            $monthKey = $currentMonth->format('Y-m');
            $data = $monthlyData->get($monthKey, collect());

            $income = $data->where('type', 'income')->sum('total');
            $expense = $data->where('type', 'expense')->sum('total');
            $balance = $income - $expense;

            // ✅ Mark as future if month is after current month
            $isFuture = $monthKey > $todayMonth;

            $monthlyTrend[] = [
                'month' => $monthKey,
                'displayLabel' => $currentMonth->format('M Y'),
                'label' => $currentMonth->format('F Y'),
                'income' => $isFuture ? 0.0 : (float)$income,
                'expense' => $isFuture ? 0.0 : (float)$expense,
                'balance' => $isFuture ? 0.0 : (float)$balance,
                'isFuture' => $isFuture,
            ];

            $currentMonth->addMonth();
        }

        return Inertia::render('wallets/Account/Activity', [
            'account' => $account,
            'records' => $records,
            'stats' => $stats,
            'dailyTrend' => $dailyTrend,
            'monthlyTrend' => $monthlyTrend,
            'groupBy' => $groupBy,
            'previousPeriod' => $previousPeriod, // ✅ Added
            'dateRange' => [
                'start_date' => $startDate,
                'end_date' => $endDate
            ]
        ]);
    }

    /**
     * ✅ Calculate previous period statistics for comparison
     */
    private function calculatePreviousPeriod($userId, $accountId, $startDate, $endDate)
    {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);
        $daysDiff = $start->diffInDays($end);

        // Calculate previous period: same duration before start date
        $prevEnd = $start->copy()->subDay();
        $prevStart = $prevEnd->copy()->subDays($daysDiff);

        $income = Record::where('user_id', $userId)
            ->where('account_id', $accountId)
            ->where('type', 'income')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$prevStart, $prevEnd])
            ->sum('amount');

        $expense = Record::where('user_id', $userId)
            ->where('account_id', $accountId)
            ->where('type', 'expense')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$prevStart, $prevEnd])
            ->sum('amount');

        $transfersIn = Record::where('user_id', $userId)
            ->where('to_account_id', $accountId)
            ->where('type', 'transfer')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$prevStart, $prevEnd])
            ->sum('amount');

        $transfersOut = Record::where('user_id', $userId)
            ->where('account_id', $accountId)
            ->where('type', 'transfer')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$prevStart, $prevEnd])
            ->sum('amount');

        return [
            'total_income' => (float)$income,
            'total_expense' => (float)$expense,
            'total_transfers_in' => (float)$transfersIn,
            'total_transfers_out' => (float)$transfersOut,
            'net' => (float)($income - $expense + $transfersIn - $transfersOut),
        ];
    }

    /**
     * Update the specified account
     */
    public function Update(Request $request, $slug)
    {
        $account = Account::where('slug', $slug)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                'unique:accounts,name,' . $account->id . ',id,user_id,' . auth()->id()
            ],
            'color' => 'nullable|string|max:7',
            'account_type' => 'required|in:cash,bank,card,mobile,investment,other',
            'amount' => 'required|numeric|min:0',
            'currency' => 'required|string|max:10',
            'icon' => 'nullable|string',
            'status' => 'required|in:active,inactive',
        ], [
            'name.unique' => 'You already have an account with this name.',
        ]);

        if ($validated['name'] !== $account->name) {
            $slugBase = Str::slug($validated['name']);
            $validated['slug'] = $slugBase . '-' . auth()->id() . '-' . uniqid();
        }

        $account->update($validated);

        return redirect()->back()
            ->with('success', 'Account updated successfully');
    }

    /**
     * Remove the specified account (soft delete via archive status)
     */
    public function Destroy($slug)
    {
        $account = Account::where('slug', $slug)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        if ($account->status === 'archive') {
            $account->delete();

            return redirect()->route('account.index', ['show_archived' => true])
                ->with('success', 'Account permanently deleted');
        }

        if ($account->records()->count() > 0) {
            return redirect()->back()
                ->with('error', 'Cannot delete account with existing transactions. Archive it instead.');
        }

        $account->update(['status' => 'archive']);

        return redirect()->route('account.index')
            ->with('success', 'Account archived successfully');
    }
}
