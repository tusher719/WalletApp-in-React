<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResource;
use App\Http\Resources\TransactionResourceCollection;
use App\Models\Transaction;
use App\Models\Color;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;

class TransactionController extends Controller
{
    //
    public function TransactionIndex()
    {
        $user = Auth::user();
        $query = Transaction::where('user_id', $user->id)
            ->with(['color'])
            ->orderBy('created_at', 'desc');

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


}
