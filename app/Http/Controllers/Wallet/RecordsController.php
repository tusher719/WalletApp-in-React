<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Record;
use App\Models\Account;
use App\Models\WalletCat;
use App\Models\WalletSubCat;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Carbon\Carbon; // ✅ ADD THIS LINE

class RecordsController extends Controller
{
    /**
     * Display all records with filters
     */
    public function index(Request $request)
    {
        // Query builder start
        $query = Record::with([
            'account:id,name,icon,color,account_type,amount',
            'toAccount:id,name,icon,color,account_type',
            'category:id,name,category_icon,color,type',
            'subcategory:id,name,subcat_icon,color',
            'tags:id,name,color,icon'
        ])
        ->where('user_id', auth()->id());

        // ✅ ADVANCED SEARCH: Note, Reference, Amount, Category, Subcategory, Account
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function($q) use ($search) {
                // Search in record fields
                $q->where('note', 'like', "%{$search}%")
                  ->orWhere('reference_number', 'like', "%{$search}%")
                  ->orWhere('amount', 'like', "%{$search}%")

                  // ⭐ Search in Category name
                  ->orWhereHas('category', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  })

                  // ⭐ Search in Subcategory name
                  ->orWhereHas('subcategory', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  })

                  // ⭐ Search in Account name (from account)
                  ->orWhereHas('account', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  })

                  // ⭐ Search in To Account name (for transfers)
                  ->orWhereHas('toAccount', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // Filter by type
        if ($request->has('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }

        // Filter by account
        if ($request->has('account_id')) {
            $query->where('account_id', $request->account_id);
        }

        // Filter by category
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Filter by date range
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('transaction_date', [
                $request->start_date,
                $request->end_date
            ]);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $records = $query->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate(50);

        // Get options for filters and modals
        $accounts = Account::where('user_id', auth()->id())
            ->where('status', 'active')
            ->select('id', 'name', 'icon', 'color', 'account_type', 'amount')
            ->get();

        $categories = WalletCat::where('user_id', auth()->id())
            ->where('status', 'active')
            ->with('subcategories:id,category_id,name,subcat_icon,color,nature')
            ->select('id', 'name', 'type', 'category_icon', 'color', 'category_nature')
            ->get();

        $tags = Tag::where('user_id', auth()->id())
            ->where('status', 'active')
            ->select('id', 'name', 'color', 'icon')
            ->orderBy('name')
            ->get();

        return Inertia::render('wallets/Records/Index', [
            'records' => $records,
            'accounts' => $accounts,
            'categories' => $categories,
            'tags' => $tags,
            'filters' => $request->only(['type', 'account_id', 'category_id', 'start_date', 'end_date', 'status', 'search'])
        ]);
    }

    /**
     * Store a new record (Income/Expense/Transfer)
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:income,expense,transfer',
            'amount' => 'required|numeric|min:0.01',
            'account_id' => 'required|exists:accounts,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'transaction_date' => 'required|date',
            'note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|string|max:50',
            'reference_number' => 'nullable|string|max:100',
            'is_recurring' => 'boolean',
            'recurring_frequency' => 'nullable|in:daily,weekly,monthly,yearly',
            'status' => 'required|in:completed,pending,cancelled',

            // Transfer specific
            'to_account_id' => 'required_if:type,transfer|exists:accounts,id',
            'transfer_fee' => 'nullable|numeric|min:0',

            // Tags
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
        ]);

        try {
            DB::beginTransaction();

            // ✅ FIX: Format date to avoid timezone issues
            $validated['transaction_date'] = Carbon::parse($validated['transaction_date'])->format('Y-m-d');

            // Verify account ownership
            $account = Account::where('id', $validated['account_id'])
                ->where('user_id', auth()->id())
                ->firstOrFail();

            // Additional validation for transfers
            if ($validated['type'] === 'transfer') {
                $toAccount = Account::where('id', $validated['to_account_id'])
                    ->where('user_id', auth()->id())
                    ->firstOrFail();

                // Prevent transferring to same account
                if ($validated['account_id'] === $validated['to_account_id']) {
                    return redirect()->back()
                        ->withErrors(['to_account_id' => 'Cannot transfer to the same account'])
                        ->withInput();
                }

                // Check if source account has sufficient balance
                $totalDeduction = $validated['amount'] + ($validated['transfer_fee'] ?? 0);
                if ($account->amount < $totalDeduction) {
                    return redirect()->back()
                        ->withErrors(['amount' => 'Insufficient balance in source account'])
                        ->withInput();
                }
            }

            // Check balance for expense
            if ($validated['type'] === 'expense' && $account->amount < $validated['amount']) {
                return redirect()->back()
                    ->withErrors(['amount' => 'Insufficient account balance'])
                    ->withInput();
            }

            // Create record
            $validated['user_id'] = auth()->id();
            $record = Record::create($validated);

            // Attach tags if provided
            if (!empty($validated['tags'])) {
                $record->tags()->attach($validated['tags']);
            }

            // Update account balances
            $this->updateAccountBalances($record);

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', ucfirst($validated['type']) . ' recorded successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Record creation failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to create record: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * Display a specific record
     */
    public function show(Record $record)
    {
        // Verify ownership
        if ($record->user_id !== auth()->id()) {
            abort(403, 'Unauthorized');
        }

        $record->load([
            'account:id,name,icon,color,account_type',
            'toAccount:id,name,icon,color,account_type',
            'category:id,name,category_icon,color,type',
            'subcategory:id,name,subcat_icon,color,nature',
            'tags:id,name,color,icon'
        ]);

        return Inertia::render('wallets/Records/Show', [
            'record' => $record
        ]);
    }

    /**
     * Update an existing record
     */
    public function update(Request $request, Record $record)
    {
        // Verify ownership
        if ($record->user_id !== auth()->id()) {
            abort(403, 'Unauthorized');
        }

        $validated = $request->validate([
            'type' => 'required|in:income,expense,transfer',
            'amount' => 'required|numeric|min:0.01',
            'account_id' => 'required|exists:accounts,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'transaction_date' => 'required|date',
            'note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|string|max:50',
            'reference_number' => 'nullable|string|max:100',
            'is_recurring' => 'boolean',
            'recurring_frequency' => 'nullable|in:daily,weekly,monthly,yearly',
            'status' => 'required|in:completed,pending,cancelled',

            // Transfer specific
            'to_account_id' => 'required_if:type,transfer|exists:accounts,id',
            'transfer_fee' => 'nullable|numeric|min:0',

            // Tags
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
        ]);

        try {
            DB::beginTransaction();

            // ✅ FIX: Format date to avoid timezone issues
            $validated['transaction_date'] = Carbon::parse($validated['transaction_date'])->format('Y-m-d');

            // Revert old balance changes
            $this->revertAccountBalances($record);

            // Update record
            $record->update($validated);

            // Sync tags
            if (isset($validated['tags'])) {
                $record->tags()->sync($validated['tags']);
            } else {
                $record->tags()->detach();
            }

            // Apply new balance changes
            $this->updateAccountBalances($record->fresh());

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', 'Record updated successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Record update failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to update record: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * Delete a record
     */
    public function destroy(Record $record)
    {
        // Verify ownership
        if ($record->user_id !== auth()->id()) {
            abort(403, 'Unauthorized');
        }

        try {
            DB::beginTransaction();

            // Revert balance changes before deletion
            $this->revertAccountBalances($record);

            // Delete record (soft delete)
            $record->delete();

            DB::commit();

            return redirect()->back()
                ->with('success', 'Record deleted successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Record deletion failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to delete record');
        }
    }

    /**
     * Bulk delete records
     */
    public function bulkDelete(Request $request)
    {
        $validated = $request->validate([
            'record_ids' => 'required|array',
            'record_ids.*' => 'exists:records,id',
        ]);

        try {
            DB::beginTransaction();

            $records = Record::whereIn('id', $validated['record_ids'])
                ->where('user_id', auth()->id())
                ->get();

            if ($records->isEmpty()) {
                return redirect()->back()
                    ->with('error', 'No records found to delete');
            }

            foreach ($records as $record) {
                $this->revertAccountBalances($record);
                $record->delete();
            }

            DB::commit();

            return redirect()->back()
                ->with('success', count($records) . ' records deleted successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Bulk delete failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to delete records');
        }
    }

    /**
     * Export records
     */
    public function export(Request $request, $format)
    {
        if (!in_array($format, ['csv', 'excel', 'pdf'])) {
            abort(400, 'Invalid export format');
        }

        $query = Record::with([
            'account:id,name',
            'toAccount:id,name',
            'category:id,name',
            'subcategory:id,name',
        ])
        ->where('user_id', auth()->id());

        // Apply filters
        if ($request->has('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }

        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('transaction_date', [
                $request->start_date,
                $request->end_date
            ]);
        }

        $records = $query->orderBy('transaction_date', 'desc')->get();

        // TODO: Implement actual export logic based on format
        // For now, return JSON
        return response()->json([
            'success' => true,
            'format' => $format,
            'records' => $records,
            'message' => 'Export functionality to be implemented'
        ]);
    }

    /**
     * Update account balances based on transaction
     */
    private function updateAccountBalances(Record $record)
    {
        if ($record->status !== 'completed') {
            return; // Only update balances for completed transactions
        }

        $account = Account::findOrFail($record->account_id);

        switch ($record->type) {
            case 'income':
                $account->increment('amount', $record->amount);
                break;

            case 'expense':
                $account->decrement('amount', $record->amount);
                break;

            case 'transfer':
                $toAccount = Account::findOrFail($record->to_account_id);

                // Deduct from source account (including fee)
                $totalDeduction = $record->amount + ($record->transfer_fee ?? 0);
                $account->decrement('amount', $totalDeduction);

                // Add to destination account
                $toAccount->increment('amount', $record->amount);
                break;
        }
    }

    /**
     * Revert account balance changes
     */
    private function revertAccountBalances(Record $record)
    {
        if ($record->status !== 'completed') {
            return; // Only revert balances for completed transactions
        }

        $account = Account::findOrFail($record->account_id);

        switch ($record->type) {
            case 'income':
                $account->decrement('amount', $record->amount);
                break;

            case 'expense':
                $account->increment('amount', $record->amount);
                break;

            case 'transfer':
                $toAccount = Account::findOrFail($record->to_account_id);

                // Reverse the transfer
                $totalDeduction = $record->amount + ($record->transfer_fee ?? 0);
                $account->increment('amount', $totalDeduction);
                $toAccount->decrement('amount', $record->amount);
                break;
        }
    }
}