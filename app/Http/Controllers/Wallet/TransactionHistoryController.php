<?php
// app/Http/Controllers/Wallet/TransactionHistoryController.php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class TransactionHistoryController extends Controller
{
    /**
     * Store a newly created transaction history
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'transaction_id' => 'required|exists:transactions,id',
            'type' => 'required|in:income,expense,gift,transfer,refund,withdrawal',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,bkash,nagad,rocket,bank,other',
            'charge' => 'nullable|numeric|min:0',
            'transaction_ref' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed',
            'date' => 'nullable|date',
            'time' => 'nullable|date_format:H:i:s',
            'attachment' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048',
            'note' => 'nullable|string',
        ]);

        // Verify transaction belongs to user
        $transaction = Transaction::where('user_id', auth()->id())
            ->findOrFail($validated['transaction_id']);

        // Generate transaction_ref if not provided for specific payment methods
        if (empty($validated['transaction_ref']) && in_array($validated['payment_method'], ['bkash', 'nagad', 'rocket', 'bank'])) {
            $validated['transaction_ref'] = 'TXN-' . strtoupper(Str::random(10));
        }

        // Handle file upload
        if ($request->hasFile('attachment')) {
            $validated['attachment'] = $request->file('attachment')->store('transaction-attachments', 'public');
        }

        TransactionHistory::create($validated);

        // Recalculate transaction amounts
        $this->recalculateTransactionAmounts($transaction);

        return redirect()->back()->with('success', 'Transaction history added successfully');
    }

    /**
     * Update the specified transaction history
     */
    public function update(Request $request, $id)
    {
        $history = TransactionHistory::whereHas('transaction', function ($query) {
            $query->where('user_id', auth()->id());
        })->findOrFail($id);

        $validated = $request->validate([
            'transaction_id' => 'required|exists:transactions,id',
            'type' => 'required|in:income,expense,gift,transfer,refund,withdrawal',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,bkash,nagad,rocket,bank,other',
            'charge' => 'nullable|numeric|min:0',
            'transaction_ref' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed',
            'date' => 'nullable|date',
            'time' => 'nullable|date_format:H:i:s',
            'attachment' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048',
            'note' => 'nullable|string',
        ]);

        // Verify new transaction belongs to user
        $transaction = Transaction::where('user_id', auth()->id())
            ->findOrFail($validated['transaction_id']);

        // Generate transaction_ref if not provided
        if (empty($validated['transaction_ref']) && in_array($validated['payment_method'], ['bkash', 'nagad', 'rocket', 'bank'])) {
            $validated['transaction_ref'] = 'TXN-' . strtoupper(Str::random(10));
        }

        // Handle file upload
        if ($request->hasFile('attachment')) {
            // Delete old attachment
            if ($history->attachment) {
                Storage::disk('public')->delete($history->attachment);
            }
            $validated['attachment'] = $request->file('attachment')->store('transaction-attachments', 'public');
        } else {
            unset($validated['attachment']);
        }

        $history->update($validated);

        // Recalculate transaction amounts
        $this->recalculateTransactionAmounts($transaction);

        return redirect()->back()->with('success', 'Transaction history updated successfully');
    }

    /**
     * Remove the specified transaction history
     */
    public function destroy($id)
    {
        $history = TransactionHistory::whereHas('transaction', function ($query) {
            $query->where('user_id', auth()->id());
        })->findOrFail($id);

        // Delete attachment if exists
        if ($history->attachment) {
            Storage::disk('public')->delete($history->attachment);
        }

        $transaction = $history->transaction;
        $history->delete();

        // Recalculate transaction amounts
        $this->recalculateTransactionAmounts($transaction);

        return redirect()->back()->with('success', 'Transaction history deleted successfully');
    }

    /**
     * Recalculate transaction saved amounts based on history without overwriting user target
     */
    private function recalculateTransactionAmounts(Transaction $transaction)
    {
        // Calculate income (saved amount)
        $totalIncome = (float) TransactionHistory::where('transaction_id', $transaction->id)
            ->where('type', 'income')
            ->sum('amount');

        // Calculate gifts
        $totalGifts = (float) TransactionHistory::where('transaction_id', $transaction->id)
            ->where('type', 'gift')
            ->sum('amount');

        // Calculate expenses
        $totalExpenses = (float) TransactionHistory::where('transaction_id', $transaction->id)
            ->where('type', 'expense')
            ->sum('amount');

        // Net saved amount: income + gifts - expenses (minimum 0)
        $netSaved = max(0, ($totalIncome + $totalGifts) - $totalExpenses);

        // Update transaction saved_amount (keep target_amount intact!)
        $transaction->update([
            'saved_amount' => $netSaved,
        ]);
    }
}
