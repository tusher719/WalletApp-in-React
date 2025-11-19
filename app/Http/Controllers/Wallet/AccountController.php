<?php
// app/Http/Controllers/Wallet/AccountController.php
// VERSION: 2.0 - Added records and statistics to Show method
// LAST UPDATED: 2025-01-17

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
        // ✅ Check if showing archived accounts
        $showArchived = $request->boolean('show_archived', false);

        $query = Account::where('user_id', auth()->id());

        if ($showArchived) {
            // Show only archived accounts
            $query->where('status', 'archive');
        } else {
            // Show only active/inactive accounts (not archived)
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
                // ✅ Unique per user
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

        // ✅ Generate unique slug with user prefix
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

        // ✅ Validate and get date range from request
        $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date'
        ]);

        // ✅ Default: Last 6 months if no dates provided
        $startDate = $request->get('start_date', Carbon::now()->subMonths(6)->toDateString());
        $endDate = $request->get('end_date', Carbon::now()->toDateString());

        // ✅ Ensure dates are valid
        try {
            $startDate = Carbon::parse($startDate)->toDateString();
            $endDate = Carbon::parse($endDate)->toDateString();
        } catch (\Exception $e) {
            // Fallback to default
            $startDate = Carbon::now()->subMonths(6)->toDateString();
            $endDate = Carbon::now()->toDateString();
        }

        // ✅ Find account
        $account = Account::where('slug', $slug)
            ->where('user_id', $userId)
            ->notArchived()
            ->firstOrFail();

        // ✅ Get records with date filter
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

        // ✅ Calculate statistics with date filter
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

        // ✅ Determine grouping: daily if range <= 31 days, otherwise monthly
        $startCarbon = Carbon::parse($startDate);
        $endCarbon = Carbon::parse($endDate);
        $daysDiff = $startCarbon->diffInDays($endCarbon);
        $groupBy = $daysDiff <= 31 ? 'daily' : 'monthly';

        // ✅ Generate daily trend (for short ranges)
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

            // Fill in missing dates with zero values
            $current = $startCarbon->copy();
            while ($current->lte($endCarbon)) {
                $dateKey = $current->format('Y-m-d');
                $data = $dailyData->get($dateKey, collect());

                $income = $data->where('type', 'income')->sum('total');
                $expense = $data->where('type', 'expense')->sum('total');
                $balance = $income - $expense;

                $dailyTrend[] = [
                    'date' => $dateKey,
                    'displayLabel' => $current->format('d M'), // ✅ "17 Jan" format
                    'label' => $current->format('l, F d, Y'), // ✅ "Wednesday, January 17, 2025"
                    'income' => (float)$income,
                    'expense' => (float)$expense,
                    'balance' => (float)$balance,
                ];

                $current->addDay();
            }
        }

        // ✅ Generate monthly trend (for longer ranges or as fallback)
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

        // Fill in missing months with zero values
        $currentMonth = $startCarbon->copy()->startOfMonth();
        while ($currentMonth->lte($endCarbon)) {
            $monthKey = $currentMonth->format('Y-m');
            $data = $monthlyData->get($monthKey, collect());

            $income = $data->where('type', 'income')->sum('total');
            $expense = $data->where('type', 'expense')->sum('total');
            $balance = $income - $expense;

            $monthlyTrend[] = [
                'month' => $monthKey,
                'displayLabel' => $currentMonth->format('M Y'), // ✅ "Jan 2025"
                'label' => $currentMonth->format('F Y'), // ✅ "January 2025"
                'income' => (float)$income,
                'expense' => (float)$expense,
                'balance' => (float)$balance,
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
            'dateRange' => [
                'start_date' => $startDate,
                'end_date' => $endDate
            ]
        ]);
    }

    /**
     * Update the specified account
     */
    public function Update(Request $request, $slug)
    {
        // ✅ Find by slug and ensure user owns it
        $account = Account::where('slug', $slug)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                // ✅ Unique per user, excluding current account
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

        // ✅ Regenerate slug if name changed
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
        // ✅ Find by slug and ensure user owns it
        $account = Account::where('slug', $slug)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        // ✅ Check if already archived - if yes, permanent delete
        if ($account->status === 'archive') {
            // Permanent delete
            $account->delete();

            return redirect()->route('account.index', ['show_archived' => true])
                ->with('success', 'Account permanently deleted');
        }

        // ✅ Check if account has transactions
        if ($account->records()->count() > 0) {
            return redirect()->back()
                ->with('error', 'Cannot delete account with existing transactions. Archive it instead.');
        }

        // ✅ Soft delete by archiving
        $account->update(['status' => 'archive']);

        return redirect()->route('account.index')
            ->with('success', 'Account archived successfully');
    }
}
