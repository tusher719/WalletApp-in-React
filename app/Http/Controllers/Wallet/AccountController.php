<?php
// app/Http/Controllers/Wallet/AccountController.php
// FIXED: Added Update & Destroy methods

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
    public function index()
    {
        $accounts = Account::where('status', '!=', 'archive')
            ->latest()
            ->get();
            
        return Inertia::render('wallets/Account/Index', [
            'accounts' => $accounts
        ]);
    }

    /**
     * Store a newly created account
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'color' => 'nullable|string',
            'account_type' => 'nullable|string',
            'amount' => 'required|numeric|min:0',
            'currency' => 'nullable|string',
            'icon' => 'nullable|string|in:Wallet,DollarSign,PiggyBank,HandCoins,Smartphone,TrendingUp',
        ]);

        // Generate unique slug
        $slugBase = Str::slug($validated['name']);
        $uuid = Str::uuid()->toString();
        $validated['slug'] = "account_{$slugBase}_{$uuid}";
        $validated['status'] = 'active';

        Account::create($validated);

        return redirect()->route('account.index')
            ->with('success', 'Account created successfully');
    }

    /**
     * Display the specified account
     */
    public function show($slug)
    {
        $account = Account::where('slug', $slug)->firstOrFail();
        
        return Inertia::render('wallets/Account/Activity', [
            'account' => $account
        ]);
    }

    /**
     * Update the specified account
     */
    public function update(Request $request, $id)
    {
        $account = Account::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'color' => 'nullable|string',
            'account_type' => 'nullable|string',
            'amount' => 'required|numeric|min:0',
            'currency' => 'nullable|string',
        ]);

        $account->update($validated);

        return redirect()->back()
            ->with('success', 'Account updated successfully');
    }

    /**
     * Remove the specified account
     */
    public function destroy($id)
    {
        $account = Account::findOrFail($id);
        
        // Soft delete by changing status
        $account->update(['status' => 'archive']);

        return redirect()->route('account.index')
            ->with('success', 'Account deleted successfully');
    }
}