<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Color;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;

class TransactionController extends Controller
{
    //
    public function TransactionIndex()
    {

        $user = Auth::user();
        return Inertia::render('wallets/transactions/Index', [
            'transactions' => Transaction::where('user_id', $user->id)->with('user')->get(),
            'colors' => Color::where('user_id', $user->id)->get(),
        ]);
    }

    public function TransactionStore(Request $request)
    {
        // dd($request->all());
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'target_amount' => 'nullable|string|max:255',
            'saved_amount' => 'nullable|string|max:255',
            'target_date' => 'nullable|date',
            'current_date' => 'nullable|date',
            'note' => 'nullable|string',
            'icon' => 'nullable|string|max:255',
            'colors_id' => 'nullable|exists:colors,id',
            'color' => 'nullable|string|max:255',
        ]);

        $transaction = new Transaction();
        $transaction->user_id = auth()->id();
        $transaction->name = $validated['name'];
        $transaction->target_amount = $validated['target_amount'] ?? null;
        $transaction->saved_amount = $validated['saved_amount'] ?? null;
        $transaction->target_date = $validated['target_date'] ?? null;
        $transaction->current_date = $validated['current_date'] ?? null;
        $transaction->note = $validated['note'] ?? null;
        $transaction->icon = $validated['icon'] ?? null;
        $transaction->colors_id = $validated['colors_id'] ?? null;
        $transaction->color = $validated['color'] ?? null;
        $transaction->slug = Str::slug($validated['name']) . '-' . uniqid();
        // Save the transaction
        $transaction->save();

        // $transaction = Transaction::create([
        //     'user_id' => auth()->id(),
        //     'name' => $validated['name'],
        //     'target_amount' => $validated['target_amount'] ?? null,
        //     'saved_amount' => $validated['saved_amount'] ?? null,
        //     'target_date' => $validated['target_date'] ?? null,
        //     'current_date' => $validated['current_date'] ?? null,
        //     'note' => $validated['note'] ?? null,
        //     'icon' => $validated['icon'] ?? null,
        //     'color' => $validated['color'] ?? null,
        //     'status' => $validated['status'],
        //     'slug' => Str::slug($validated['name']) . '-' . uniqid(),
        // ]);

        // Return the updated transactions list
        return redirect()->route('transactions.index')->with([
            'success' => 'Transaction created successfully',
            'transactions' => Transaction::where('user_id', auth()->id())->with('user')->get(),
        ]);
    }

    // Show a single transaction
    public function show(Transaction $transaction)
    {
        return Inertia::render('Wallets/Transactions/Show', [
            'transaction' => $transaction->load('user'),
        ]);
    }

    public function edit(Transaction $transaction)
    {
        $this->authorize('update', $transaction);
        // Load the transaction with the user relationship
        $transaction = Transaction::where('user_id', auth()->id())->findOrFail($transaction->id);

    }


    // Update an existing transaction
    public function update(Request $request, $wallettransaction)
    {
        $transaction = Transaction::findOrFail($wallettransaction);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'target_amount' => 'nullable|string|max:255',
            'saved_amount' => 'nullable|string|max:255',
            'target_date' => 'nullable|string|max:255',
            'current_date' => 'nullable|string|max:255',
            'note' => 'nullable|string',
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive',
        ]);

        $transaction->name = $validated['name'];
        $transaction->target_amount = $validated['target_amount'] ?? null;
        $transaction->saved_amount = $validated['saved_amount'] ?? null;
        $transaction->target_date = $validated['target_date'] ?? null;
        $transaction->current_date = $validated['current_date'] ?? null;
        $transaction->note = $validated['note'] ?? null;
        $transaction->icon = $validated['icon'] ?? null;
        $transaction->color = $validated['color'] ?? null;
        $transaction->status = $validated['status'];
        $transaction->save();

        return redirect()->route('transactions.index')->with([
            'success' => 'Transaction updated successfully',
            'transactions' => Transaction::where('user_id', auth()->id())->with('user')->get(),
        ]);
    }


    // public function destroy(Transaction $transaction)
    // {
    //     $this->authorize('delete', $transaction);
    //     $transaction->delete(); // Soft delete

    //     return redirect()->route('wallettransactions.index')->with([
    //         'success' => 'Transaction deleted successfully',
    //         'transactions' => Transaction::where('user_id', auth()->id())->with('user')->get(),
    //     ]);
    // }

    public function destroy($id)
    {
        $tag = Transaction::findOrFail($id);
        $tag->delete();

        return redirect()->route('transactions.index')->with('success', 'Transaction deleted successfully');
    }

    public function markDeleted(Transaction $transaction)
    {
        $this->authorize('delete', $transaction);

        $transaction->delete(); // Soft delete

        return redirect()->route('transactions.index')->with([
            'success' => 'Transaction marked as deleted',
            'transactions' => Transaction::where('user_id', auth()->id())->with('user')->get(),
        ]);
    }

    // Bulk delete transactions
    public function bulkDelete(Request $request)
    {
        $validated = $request->validate([
            'transactionIds' => 'required|array',
            'transactionIds.*' => 'exists:transactions,id',
        ]);

        $user = auth()->user();
        Transaction::where('user_id', $user->id)
            ->whereIn('id', $validated['transactionIds'])
            ->delete();

        return redirect()->route('wallet.transactions.index')->with('success', 'Selected transactions deleted successfully');
    }


}
