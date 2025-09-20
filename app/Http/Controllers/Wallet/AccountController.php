<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AccountController extends Controller
{
    //
    public function Index()
    {
        $accounts = Account::all();
        return Inertia('wallets/Account/Index', ['accounts' => $accounts]);
    }


    // Store Method
    public function Store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'color' => 'nullable|string',
            'account_type' => 'nullable|string',
            'amount' => 'required|numeric',
            'currency' => 'nullable|string',
            'icon' => 'nullable|string|in:Wallet,DollarSign,PiggyBank,HandCoins,Smartphone,TrendingUp', // Validate icon names
        ]);

        // Generate a unique slug with name and UUID
        $slugBase = Str::slug($validated['name']);
        $uuid = Str::uuid()->toString();
        $validated['slug'] = "-Account_{$slugBase}_{$uuid}";

        // Create the account with the provided icon
        $account = Account::create($validated);

        return redirect()->route('account.index')->with('success', 'Account created successfully');
    }

    // Show Method
    public function Show($slug)
    {
        $account = Account::where('slug', $slug)->firstOrFail();
        return Inertia('wallets/Account/Activity', ['account' => $account]);
    }

}
