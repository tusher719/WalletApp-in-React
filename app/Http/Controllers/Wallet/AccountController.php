<?php
// app/Http/Controllers/Wallet/AccountController.php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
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
     * Display the specified account
     */
    public function Show($slug)
    {
        // ✅ Find by slug and ensure user owns it
        $account = Account::where('slug', $slug)
            ->where('user_id', auth()->id())
            ->notArchived()
            ->firstOrFail();

        return Inertia::render('wallets/Account/Activity', [
            'account' => $account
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
