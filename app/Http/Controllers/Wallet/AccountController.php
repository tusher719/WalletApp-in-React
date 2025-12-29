<?php
// app/Http/Controllers/Wallet/AccountController.php
// VERSION: 4.0.0 - Clean, organized, with proper error handling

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
    // =============================================
    // INDEX - List all accounts
    // =============================================

    /**
     * Display a listing of accounts (active or archived)
     */
    public function Index(Request $request)
    {
        $showArchived = $request->boolean('show_archived', false);

        $accounts = Account::where('user_id', auth()->id())
            ->when($showArchived, fn($q) => $q->archived(), fn($q) => $q->notArchived())
            ->latest()
            ->get();

        return Inertia::render('wallets/Account/Index', [
            'accounts' => $accounts,
            'showArchived' => $showArchived,
        ]);
    }

    // =============================================
    // STORE - Create new account
    // =============================================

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

        // Generate unique slug
        $slugBase = Str::slug($validated['name']);
        $validated['slug'] = $slugBase . '-' . auth()->id() . '-' . uniqid();
        $validated['user_id'] = auth()->id();

        Account::create($validated);

        return redirect()->route('account.index')
            ->with('success', 'Account created successfully');
    }

    // =============================================
    // SHOW - Display account activity
    // =============================================

    /**
     * Display the specified account with records and statistics
     */
    public function Show($slug, Request $request)
    {
        $userId = auth()->id();

        // Validate date range
        $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date'
        ]);

        // Default: Last 6 months
        $startDate = $request->get('start_date', Carbon::now()->subMonths(6)->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->toDateString());

        try {
            $startDate = Carbon::parse($startDate)->toDateString();
            $endDate = Carbon::parse($endDate)->toDateString();
        } catch (\Exception $e) {
            $startDate = Carbon::now()->subMonths(6)->toDateString();
            $endDate = Carbon::now()->toDateString();
        }

        // Get account
        $account = Account::where('slug', $slug)
            ->where('user_id', $userId)
            ->notArchived()
            ->firstOrFail();

        // Get records (paginated)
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
        $stats = $this->calculateAccountStats($userId, $account->id, $startDate, $endDate);

        // Get previous period for comparison
        $previousPeriod = $this->calculatePreviousPeriod($userId, $account->id, $startDate, $endDate);

        // Generate trends
        $startCarbon = Carbon::parse($startDate);
        $endCarbon = Carbon::parse($endDate);
        $daysDiff = $startCarbon->diffInDays($endCarbon);
        $groupBy = $daysDiff <= 31 ? 'daily' : 'monthly';

        $dailyTrend = $groupBy === 'daily'
            ? $this->generateDailyTrend($userId, $account->id, $startDate, $endDate)
            : [];

        $monthlyTrend = $this->generateMonthlyTrend($userId, $account->id, $startDate, $endDate);

        return Inertia::render('wallets/Account/Activity', [
            'account' => $account,
            'records' => $records,
            'stats' => $stats,
            'dailyTrend' => $dailyTrend,
            'monthlyTrend' => $monthlyTrend,
            'groupBy' => $groupBy,
            'previousPeriod' => $previousPeriod,
            'dateRange' => [
                'start_date' => $startDate,
                'end_date' => $endDate
            ]
        ]);
    }

    // =============================================
    // UPDATE - Edit account
    // =============================================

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
            'status' => 'required|in:active,inactive,archive',
        ], [
            'name.unique' => 'You already have an account with this name.',
        ]);

        // Regenerate slug if name changed
        if ($validated['name'] !== $account->name) {
            $slugBase = Str::slug($validated['name']);
            $validated['slug'] = $slugBase . '-' . auth()->id() . '-' . uniqid();
        }

        $account->update($validated);

        return redirect()->back()
            ->with('success', 'Account updated successfully');
    }

    // =============================================
    // DESTROY - Archive or permanently delete
    // =============================================

    /**
     * Remove the specified account (archive or permanent delete)
     */
    public function Destroy($slug)
    {
        $account = Account::where('slug', $slug)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        // If already archived, permanently delete
        if ($account->status === 'archive') {
            $account->delete();

            return redirect()->route('account.index', ['show_archived' => true])
                ->with('success', 'Account permanently deleted');
        }

        // Archive the account (regardless of transactions)
        $account->update(['status' => 'archive']);

        return redirect()->route('account.index', ['show_archived' => true])
            ->with('success', 'Account archived successfully');
    }

    // =============================================
    // PRIVATE HELPER METHODS
    // =============================================

    /**
     * Calculate account statistics for given period
     */
    private function calculateAccountStats($userId, $accountId, $startDate, $endDate)
    {
        return [
            'total_income' => Record::where('user_id', $userId)
                ->where('account_id', $accountId)
                ->where('type', 'income')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'total_expense' => Record::where('user_id', $userId)
                ->where('account_id', $accountId)
                ->where('type', 'expense')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'total_transfers_out' => Record::where('user_id', $userId)
                ->where('account_id', $accountId)
                ->where('type', 'transfer')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'total_transfers_in' => Record::where('user_id', $userId)
                ->where('to_account_id', $accountId)
                ->where('type', 'transfer')
                ->where('status', 'completed')
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->sum('amount'),

            'transaction_count' => Record::where('user_id', $userId)
                ->where(function ($query) use ($accountId) {
                    $query->where('account_id', $accountId)
                        ->orWhere('to_account_id', $accountId);
                })
                ->whereBetween('transaction_date', [$startDate, $endDate])
                ->count(),
        ];
    }

    /**
     * Calculate previous period statistics for comparison
     */
    private function calculatePreviousPeriod($userId, $accountId, $startDate, $endDate)
    {
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);
        $daysDiff = $start->diffInDays($end);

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
     * Generate daily trend data
     */
    private function generateDailyTrend($userId, $accountId, $startDate, $endDate)
    {
        $dailyData = Record::where('user_id', $userId)
            ->where('account_id', $accountId)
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

        $startCarbon = Carbon::parse($startDate);
        $endCarbon = Carbon::parse($endDate);
        $today = Carbon::today();
        $trend = [];

        $current = $startCarbon->copy();
        while ($current->lte($endCarbon)) {
            $dateKey = $current->format('Y-m-d');
            $data = $dailyData->get($dateKey, collect());

            $income = $data->where('type', 'income')->sum('total');
            $expense = $data->where('type', 'expense')->sum('total');
            $balance = $income - $expense;
            $isFuture = $current->gt($today);

            $trend[] = [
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

        return $trend;
    }

    /**
     * Generate monthly trend data
     */
    private function generateMonthlyTrend($userId, $accountId, $startDate, $endDate)
    {
        $monthlyData = Record::where('user_id', $userId)
            ->where('account_id', $accountId)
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

        $startCarbon = Carbon::parse($startDate);
        $endCarbon = Carbon::parse($endDate);
        $todayMonth = Carbon::now()->format('Y-m');
        $trend = [];

        $currentMonth = $startCarbon->copy()->startOfMonth();
        while ($currentMonth->lte($endCarbon)) {
            $monthKey = $currentMonth->format('Y-m');
            $data = $monthlyData->get($monthKey, collect());

            $income = $data->where('type', 'income')->sum('total');
            $expense = $data->where('type', 'expense')->sum('total');
            $balance = $income - $expense;
            $isFuture = $monthKey > $todayMonth;

            $trend[] = [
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

        return $trend;
    }
}
