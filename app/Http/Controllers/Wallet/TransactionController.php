<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResource;
use App\Http\Resources\TransactionResourceCollection;
use App\Models\Transaction;
use App\Models\Color;
use App\Models\TransactionHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;

class TransactionController extends Controller
{
    //
    public function TransactionIndex()
    {
        $user = Auth::user();
        $query = Transaction::where('user_id', $user->id)
            ->with(['color', 'histories'])
            ->orderBy('created_at', 'desc');

        $dateFilter = request('date_filter', 'all');
        if ($dateFilter === 'today') {
            $query->whereDate('created_at', today());
        } elseif ($dateFilter === 'yesterday') {
            $query->whereDate('created_at', today()->subDay());
        } elseif ($dateFilter === 'tomorrow') {
            $query->whereDate('created_at', today()->addDay());
        } elseif ($dateFilter === 'this_week') {
            $query->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()]);
        } elseif ($dateFilter === 'last_week') {
            $query->whereBetween('created_at', [now()->subWeek()->startOfWeek(), now()->subWeek()->endOfWeek()]);
        } elseif ($dateFilter === 'this_month') {
            $query->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year);
        } elseif ($dateFilter === 'last_month') {
            $query->whereMonth('created_at', now()->subMonth()->month)
                ->whereYear('created_at', now()->subMonth()->year);
        } elseif ($dateFilter === 'this_year') {
            $query->whereYear('created_at', now()->year);
        } elseif ($dateFilter === 'last_year') {
            $query->whereYear('created_at', now()->subYear()->year);
        } elseif ($dateFilter === 'all') {
            // No additional filter needed
        } else {
            return Redirect::back()->with('error', 'Invalid date filter provided.');
        }

        if (request()->has('search')) {
            $search = request('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('note', 'like', "%{$search}%");
            });
        }

        $filter = request('filter', 'all');
        if ($filter === 'active') {
            $query->where('status', 'active');
        } elseif ($filter === 'inactive') {
            $query->where('status', 'inactive');
        }

        $transactions = $query->paginate(10);
        $colors = Color::where('user_id', $user->id)->orderBy('color_name', 'asc')->get();

        return Inertia::render('wallets/transactions/Index', [
            'dateFilter' => request('date_filter', 'all'),
            'transactions' => new TransactionResourceCollection($transactions),
            'colors' => $colors,
            'filters' => [
                'search' => request('search', ''),
                'filter' => request('filter', 'all'),
            ],
            'flash' => [
                'success' => session('success'),
                'error' => session('error')
            ]
        ]);
    }

    public function TransactionStore(Request $request)
    {
        // dd($request->all());
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:255',
            'color_id' => 'nullable|exists:colors,id',
            'status' => 'required|in:active,inactive',
            'target_amount' => 'nullable|numeric',
            'saved_amount' => 'nullable|numeric',
            'target_date' => 'nullable|date',
            'current_date' => 'nullable|date',
            'note' => 'nullable|string',
        ]);
        $validated['user_id'] = Auth::id();
        Transaction::create($validated);
        return redirect()->route('transactions.index')->with('success', 'Transaction created successfully');
    }

    // Show a single transaction
    public function show($id)
    {
        //
    }

    public function edit($id)
    {
        //

    }


    // Update an existing transaction
    public function TransactionUpdate(Request $request, Transaction $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:255',
            'color_id' => 'nullable|exists:colors,id',
            'status' => 'required|in:active,inactive',
            'target_amount' => 'nullable|numeric',
            'saved_amount' => 'nullable|numeric',
            'target_date' => 'nullable|date',
            'current_date' => 'nullable|date',
            'note' => 'nullable|string',
        ]);
        $id->update($validated);
        return redirect()->route('transactions.index')->with('success', 'Transaction updated successfully');
    }

    public function destroy($id)
    {
        $transaction = Transaction::findOrFail($id);
        $transaction->delete();

        return redirect()->route('transactions.index')->with('success', 'Transaction deleted successfully.');
    }

    public function markDeleted(Transaction $transaction)
    {
        //
    }

    // Bulk delete transactions
    public function bulkDelete(Request $request)
    {
        //
    }





    // Display transaction history for a specific transaction
    // public function TransactionHistory($id)
    // {
    //     $user = Auth::user();
    //     $transaction = Transaction::where('user_id', $user->id)->findOrFail($id);
    //     $histories = TransactionHistory::where('transaction_id', $id)
    //         ->orderBy('date', 'ASC')
    //         ->get();

    //     return Inertia::render('wallets/transactions/History', [
    //         'transaction' => new TransactionResource($transaction),
    //         'histories' => $histories->map(function ($history) {
    //             return [
    //                 'id' => $history->id,
    //                 'transaction_id' => $history->transaction_id,
    //                 'amount' => $history->amount,
    //                 'payment_method' => $history->payment_method,
    //                 'date' => $history->date ? $history->date->toDateString() : null,
    //                 'attachment' => $history->attachment,
    //                 'created_at' => $history->created_at->toDateTimeString(),
    //             ];
    //         }),
    //         'flash' => [
    //             'success' => session('success'),
    //             'error' => session('error'),
    //         ],
    //     ]);
    // }

    // Store a new transaction history entry
    public function TransactionHistoryStore(Request $request)
    {
        $validated = $request->validate([
            'transaction_id' => 'required|exists:transactions,id',
            'type' => 'required|in:income,expense,gift',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,bkash,nagad,rocket,bank,other',
            'charge' => 'nullable|numeric|min:0',
            'transaction_ref' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed',
            'date' => 'nullable|date',
            'time' => 'nullable|date_format:H:i',
            'attachment' => 'nullable|file|mimes:jpg,png,pdf|max:2048',
            'note' => 'nullable|string',
        ]);

        // Generate unique transaction_ref if not provided for specific payment methods
        if (empty($validated['transaction_ref']) && in_array($validated['payment_method'], ['bkash', 'nagad', 'rocket', 'bank'])) {
            $validated['transaction_ref'] = 'TXN-' . Str::random(10);
        } elseif (empty($validated['transaction_ref'])) {
            $validated['transaction_ref'] = null;
        }

        if ($request->hasFile('attachment')) {
            $validated['attachment'] = $request->file('attachment')->store('attachments', 'public');
        }

        $user = Auth::user();
        $transaction = Transaction::where('user_id', $user->id)->findOrFail($validated['transaction_id']);

        TransactionHistory::create($validated);

        // Recalculate transaction amounts
        $totalSaved = TransactionHistory::where('transaction_id', $validated['transaction_id'])
            ->where('type', 'income')
            ->sum('amount');
        $totalGifted = TransactionHistory::where('transaction_id', $validated['transaction_id'])
            ->where('type', 'gift')
            ->sum('amount');
        $totalExpenses = TransactionHistory::where('transaction_id', $validated['transaction_id'])
            ->where('type', 'expense')
            ->sum('amount');

        $transaction->update([
            'saved_amount' => $totalSaved,
            'target_amount' => $totalExpenses, // Set target_amount to sum of all expense entries
        ]);

        return redirect()->back()->with('success', 'Transaction history created successfully');
    }

    public function TransactionHistoryUpdate(Request $request, $id)
    {
        $validated = $request->validate([
            'transaction_id' => 'required|exists:transactions,id',
            'type' => 'required|in:income,expense,gift',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|in:cash,bkash,nagad,rocket,bank,other',
            'charge' => 'nullable|numeric|min:0',
            'transaction_ref' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed',
            'date' => 'nullable|date',
            'time' => 'nullable|date_format:H:i',
            'attachment' => 'nullable|file|mimes:jpg,png,pdf|max:2048',
            'note' => 'nullable|string',
        ]);

        $user = Auth::user();
        $history = TransactionHistory::whereHas('transaction', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->findOrFail($id);

        // Handle transaction_ref
        if (empty($validated['transaction_ref']) && in_array($validated['payment_method'], ['bkash', 'nagad', 'rocket', 'bank'])) {
            $validated['transaction_ref'] = 'TXN-' . Str::random(10);
        } elseif (empty($validated['transaction_ref'])) {
            $validated['transaction_ref'] = null;
        }

        if ($request->hasFile('attachment')) {
            if ($history->attachment) {
                Storage::disk('public')->delete($history->attachment);
            }
            $validated['attachment'] = $request->file('attachment')->store('attachments', 'public');
        } else {
            unset($validated['attachment']);
        }

        $history->update($validated);

        // Recalculate transaction amounts
        $totalSaved = TransactionHistory::where('transaction_id', $history->transaction_id)
            ->where('type', 'income')
            ->sum('amount');
        $totalGifted = TransactionHistory::where('transaction_id', $history->transaction_id)
            ->where('type', 'gift')
            ->sum('amount');
        $totalExpenses = TransactionHistory::where('transaction_id', $history->transaction_id)
            ->where('type', 'expense')
            ->sum('amount');

        $history->transaction->update([
            'saved_amount' => $totalSaved,
            'target_amount' => $totalExpenses, // Set target_amount to sum of all expense entries
        ]);

        return redirect()->back()->with('success', 'Transaction history updated successfully');
    }

    public function TransactionHistoryDestroy($id)
    {
        $user = Auth::user();
        $history = TransactionHistory::whereHas('transaction', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->findOrFail($id);

        if ($history->attachment) {
            Storage::disk('public')->delete($history->attachment);
        }

        $transactionId = $history->transaction_id;
        $history->delete();

        // Recalculate transaction amounts
        $totalSaved = TransactionHistory::where('transaction_id', $transactionId)
            ->where('type', 'income')
            ->sum('amount');
        $totalGifted = TransactionHistory::where('transaction_id', $transactionId)
            ->where('type', 'gift')
            ->sum('amount');
        $totalExpenses = TransactionHistory::where('transaction_id', $transactionId)
            ->where('type', 'expense')
            ->sum('amount');

        $transaction = Transaction::findOrFail($transactionId);
        $transaction->update([
            'saved_amount' => $totalSaved,
            'target_amount' => $totalExpenses, // Set target_amount to sum of all remaining expense entries
        ]);

        return redirect()->back()->with('success', 'Transaction history deleted successfully');
    }
}
