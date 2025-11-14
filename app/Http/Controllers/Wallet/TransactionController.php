<?php

namespace App\Http\Controllers\Wallet;
use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResourceCollection;
use App\Models\Transaction;
use App\Models\Color;
use Illuminate\Http\Request;
use Inertia\Inertia;
class TransactionController extends Controller
{
/**
* Display a listing of transactions
*/
public function index()
{
    $query = Transaction::with(['color', 'histories'])
        ->where('user_id', auth()->id())
        ->orderBy('created_at', 'desc');

    // ------------------------------
    // DATE FILTER
    // ------------------------------
    $dateFilter = request('date_filter', 'all');

    switch ($dateFilter) {
        case 'today':
            $query->whereDate('created_at', today());
            break;

        case 'yesterday':
            $query->whereDate('created_at', today()->subDay());
            break;

        case 'tomorrow':
            $query->whereDate('created_at', today()->addDay());
            break;

        case 'this_week':
            $query->whereBetween('created_at', [
                now()->startOfWeek(),
                now()->endOfWeek(),
            ]);
            break;

        case 'last_week':
            $query->whereBetween('created_at', [
                now()->subWeek()->startOfWeek(),
                now()->subWeek()->endOfWeek(),
            ]);
            break;

        case 'this_month':
            $query->whereMonth('created_at', now()->month)
                  ->whereYear('created_at', now()->year);
            break;

        case 'last_month':
            $query->whereMonth('created_at', now()->subMonth()->month)
                  ->whereYear('created_at', now()->subMonth()->year);
            break;

        case 'this_year':
            $query->whereYear('created_at', now()->year);
            break;

        case 'last_year':
            $query->whereYear('created_at', now()->subYear()->year);
            break;
    }

    // ------------------------------
    // SEARCH FILTER
    // ------------------------------
    if (request()->filled('search')) {
        $search = request('search');
        $query->where(function ($q) use ($search) {
            $q->where('name', 'like', "%{$search}%")
              ->orWhere('note', 'like', "%{$search}%");
        });
    }

    // ------------------------------
    // STATUS FILTER
    // ------------------------------
    $filter = request('filter', 'all');

    if ($filter === 'active') {
        $query->where('status', 'active');
    } elseif ($filter === 'inactive') {
        $query->where('status', 'inactive');
    }

    // ------------------------------
    // AUTO INFINITE SCROLL PAGINATION
    // ------------------------------
    $transactions = $query->paginate(10)->withQueryString();

    $colors = Color::where('user_id', auth()->id())
        ->orderBy('color_name', 'asc')
        ->get();

    return Inertia::render('wallets/transactions/Index', [
        'transactions' => new TransactionResourceCollection($transactions),
        'colors'       => $colors,
        'filters'      => [
            'search'     => request('search', ''),
            'filter'     => request('filter', 'all'),
            'dateFilter' => request('date_filter', 'all'),
        ],
        'flash'        => [
            'success' => session('success'),
            'error'   => session('error'),
        ],
    ]);
}




/**
 * Store a newly created transaction
 */
public function store(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'icon' => 'nullable|string|max:255',
        'color_id' => 'nullable|exists:colors,id',
        'status' => 'required|in:active,inactive',
        'target_amount' => 'nullable|numeric|min:0',
        'saved_amount' => 'nullable|numeric|min:0',
        'target_date' => 'nullable|date',
        'current_date' => 'nullable|date',
        'note' => 'nullable|string',
    ]);

    // Verify color belongs to user if provided
    if (isset($validated['color_id'])) {
        $color = Color::where('id', $validated['color_id'])
            ->where('user_id', auth()->id())
            ->first();

        if (!$color) {
            return redirect()->back()
                ->withErrors(['color_id' => 'Invalid color selected'])
                ->withInput();
        }
    }

    Transaction::create(array_merge($validated, [
        'user_id' => auth()->id(),
    ]));

    return redirect()->route('transactions.index')->with('success', 'Transaction created successfully');
}

/**
 * Update the specified transaction
 */
public function update(Request $request, $id)
{
    $transaction = Transaction::where('user_id', auth()->id())
        ->findOrFail($id);

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'icon' => 'nullable|string|max:255',
        'color_id' => 'nullable|exists:colors,id',
        'status' => 'required|in:active,inactive',
        'target_amount' => 'nullable|numeric|min:0',
        'saved_amount' => 'nullable|numeric|min:0',
        'target_date' => 'nullable|date',
        'current_date' => 'nullable|date',
        'note' => 'nullable|string',
    ]);

    // Verify color belongs to user if provided
    if (isset($validated['color_id'])) {
        $color = Color::where('id', $validated['color_id'])
            ->where('user_id', auth()->id())
            ->first();

        if (!$color) {
            return redirect()->back()
                ->withErrors(['color_id' => 'Invalid color selected'])
                ->withInput();
        }
    }

    $transaction->update($validated);

    return redirect()->route('transactions.index')->with('success', 'Transaction updated successfully');
}

/**
 * Remove the specified transaction
 */
public function destroy($id)
{
    $transaction = Transaction::where('user_id', auth()->id())
        ->findOrFail($id);

    $transaction->delete();

    return redirect()->route('transactions.index')->with('success', 'Transaction deleted successfully');
}
}
