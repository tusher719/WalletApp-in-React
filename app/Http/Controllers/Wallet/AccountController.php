<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    //
    public function Index()
    {
        $accounts = Account::all();
        return Inertia('wallets/Account/Index', ['accounts' => $accounts]);
    }


    // Data Store Method
    public function Store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'color' => 'nullable|string',
            'account_type' => 'nullable|string|in:General,Cash,Savings,Loan,bKash,Nagad,Rocket,Investment', // Validate against allowed values
            'amount' => 'required|numeric',
            'currency' => 'nullable|string',
        ]);

        Account::create($validated);

        return redirect()->route('account.index')->with('success', 'Account created successfully');
    }
}
