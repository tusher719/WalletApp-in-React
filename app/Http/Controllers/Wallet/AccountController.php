<?php
// app/Http/Controllers/Wallet/AccountController.php
// VERSION: 2.0 - Added records and statistics to Show method
// LAST UPDATED: 2025-01-17

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Record;
use Illuminate\Http\Request;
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
    public function Show($slug)
    {
        $userId = auth()->id();

        // ✅ Find by slug and ensure user owns it
        $account = Account::where('slug', $slug)
            ->where('user_id', $userId)
            ->notArchived()
            ->firstOrFail();

        // ✅ Get records for this account (both as source and destination)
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
            ->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        // ✅ Calculate statistics
        $stats = [
            'total_income' => Record::where('user_id', $userId)
                ->where('account_id', $account->id)
                ->where('type', 'income')
                ->where('status', 'completed')
                ->sum('amount'),

            'total_expense' => Record::where('user_id', $userId)
                ->where('account_id', $account->id)
                ->where('type', 'expense')
                ->where('status', 'completed')
                ->sum('amount'),

            'total_transfers_out' => Record::where('user_id', $userId)
                ->where('account_id', $account->id)
                ->where('type', 'transfer')
                ->where('status', 'completed')
                ->sum('amount'),

            'total_transfers_in' => Record::where('user_id', $userId)
                ->where('to_account_id', $account->id)
                ->where('type', 'transfer')
                ->where('status', 'completed')
                ->sum('amount'),

            'transaction_count' => Record::where('user_id', $userId)
                ->where(function ($query) use ($account) {
                    $query->where('account_id', $account->id)
                        ->orWhere('to_account_id', $account->id);
                })
                ->count(),
        ];

        // ✅ Monthly trend (last 6 months)
        $monthlyTrend = Record::where('user_id', $userId)
            ->where('account_id', $account->id)
            ->where('status', 'completed')
            ->where('transaction_date', '>=', now()->subMonths(6))
            ->select(
                DB::raw('DATE_FORMAT(transaction_date, "%Y-%m") as month'),
                'type',
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('month', 'type')
            ->orderBy('month')
            ->get()
            ->groupBy('month');

        return Inertia::render('wallets/Account/Activity', [
            'account' => $account,
            'records' => $records,
            'stats' => $stats,
            'monthlyTrend' => $monthlyTrend,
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
