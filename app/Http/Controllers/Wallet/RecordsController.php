<?php
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: RecordsController.php
Version: v1.1.0
Last Updated: 2025-01-17

✅ Completed Features:
- Advanced filtering (search, type, status, account, category, tags, amount, date)
- Multi-sort options (time, amount, absolute)
- Bulk delete operations
- Complete CRUD operations
- CSV/Excel/PDF export with filters
- Tag management support
- Transfer validation and balance updates

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Use eager loading for performance
- Validate user ownership on all operations
- Apply filters consistently
- Export with applied filters
- Format dates properly (Y-m-d)

DON'T:
- Remove user_id security checks
- Skip balance update/revert on transactions
- Export without filter support
- Allow duplicate method declarations

📊 Version Bump Rules:
- Patch (x.x.1): Bug fixes, minor optimizations
- Minor (x.1.0): New features, method additions
- Major (2.0.0): Breaking changes, architecture updates

📜 Updates Log:
- v1.1.0 (2025-01-17): Fixed duplicate export() method declaration
- v1.0.0 (Initial): Complete CRUD with filters and export
========================================
*/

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
use Carbon\Carbon;

class RecordsController extends Controller
{
    /**
     * Display all records with filters
     */
    public function index(Request $request)
    {
        // ✅ STEP 1: Get ALL records (unfiltered) for count calculation
        // CRITICAL: Must include category and subcategory relations
        $allRecords = Record::where('user_id', auth()->id())
            ->with([
                'category:id,name',
                'subcategory:id,name'
            ])
            ->get(['id', 'category_id', 'subcategory_id']);

        \Log::info('📊 All Records Count:', [
            'total' => $allRecords->count(),
            'sample' => $allRecords->take(3)->map(fn($r) => [
                'id' => $r->id,
                'category_id' => $r->category_id,
                'category_name' => $r->category?->name,
                'subcategory_id' => $r->subcategory_id,
                'subcategory_name' => $r->subcategory?->name,
            ])
        ]);

        // ✅ STEP 2: Query builder for filtered records
        $query = Record::with([
            'account:id,name,icon,color,account_type,amount',
            'toAccount:id,name,icon,color,account_type',
            'category:id,name,category_icon,color,type',
            'subcategory:id,name,subcat_icon,color',
            'tags:id,name,color,icon'
        ])
        ->where('user_id', auth()->id());

        // 🔍 ADVANCED SEARCH
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('note', 'like', "%{$search}%")
                  ->orWhere('reference_number', 'like', "%{$search}%")
                  ->orWhere('amount', 'like', "%{$search}%")
                  ->orWhereHas('category', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('subcategory', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('account', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('toAccount', function($subQ) use ($search) {
                      $subQ->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // 💰 Transaction Type Filter
        if ($request->filled('type')) {
            $types = is_array($request->type) ? $request->type : explode(',', $request->type);
            if (!empty($types)) {
                $query->whereIn('type', $types);
            }
        }

        // 📊 Status Filter
        if ($request->filled('status')) {
            $statuses = is_array($request->status) ? $request->status : explode(',', $request->status);
            if (!empty($statuses)) {
                $query->whereIn('status', $statuses);
            }
        }

        // 🏦 Account Filter
        if ($request->filled('account_id')) {
            $accountIds = is_array($request->account_id)
                ? array_map('intval', array_filter($request->account_id))
                : array_map('intval', array_filter(explode(',', $request->account_id)));
            if (!empty($accountIds)) {
                $query->where(function ($q) use ($accountIds) {
                    $q->whereIn('account_id', $accountIds)
                      ->orWhereIn('to_account_id', $accountIds);
                });
            }
        }

        // 📁 Category + Subcategory Filter (Combined with OR)
        $hasCategoryFilter = $request->filled('category_id');
        $hasSubcategoryFilter = $request->filled('subcategory_id');

        if ($hasCategoryFilter || $hasSubcategoryFilter) {
            $query->where(function($q) use ($request, $hasCategoryFilter, $hasSubcategoryFilter) {

                // Category Filter
                if ($hasCategoryFilter) {
                    $categoryIds = is_array($request->category_id)
                        ? array_map('intval', array_filter($request->category_id, fn($v) => !empty($v) && is_numeric($v)))
                        : array_map('intval', array_filter(explode(',', $request->category_id), fn($v) => !empty(trim($v)) && is_numeric(trim($v))));

                    if (!empty($categoryIds)) {
                        $q->whereIn('category_id', $categoryIds);
                        \Log::info('🔍 Category Filter Applied:', $categoryIds);
                    }
                }

                // Subcategory Filter (OR condition)
                if ($hasSubcategoryFilter) {
                    $subcategoryIds = is_array($request->subcategory_id)
                        ? array_map('intval', array_filter($request->subcategory_id, fn($v) => !empty($v) && is_numeric($v)))
                        : array_map('intval', array_filter(explode(',', $request->subcategory_id), fn($v) => !empty(trim($v)) && is_numeric(trim($v))));

                    if (!empty($subcategoryIds)) {
                        // Use OR if both filters exist
                        if ($hasCategoryFilter && !empty($categoryIds ?? [])) {
                            $q->orWhereIn('subcategory_id', $subcategoryIds);
                        } else {
                            $q->whereIn('subcategory_id', $subcategoryIds);
                        }
                        \Log::info('🔍 Subcategory Filter Applied:', $subcategoryIds);
                    }
                }
            });
        }

        // 🏷️ Tags Filter
        if ($request->filled('tag_ids')) {
            $tagIds = is_array($request->tag_ids)
                ? array_map('intval', array_filter($request->tag_ids))
                : array_map('intval', array_filter(explode(',', $request->tag_ids)));
            if (!empty($tagIds)) {
                $query->whereHas('tags', function ($q) use ($tagIds) {
                    $q->whereIn('tags.id', $tagIds);
                });
            }
        }

        // 💳 Payment Method Filter
        if ($request->filled('payment_method')) {
            $paymentMethods = is_array($request->payment_method)
                ? $request->payment_method
                : explode(',', $request->payment_method);
            if (!empty($paymentMethods)) {
                $query->whereIn('payment_method', $paymentMethods);
            }
        }

        // 💵 Amount Range Filter
        if ($request->filled('amount_min')) {
            $query->where('amount', '>=', $request->amount_min);
        }
        if ($request->filled('amount_max')) {
            $query->where('amount', '<=', $request->amount_max);
        }

        // 📅 Date Range Filter
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->whereBetween('transaction_date', [
                $request->start_date,
                $request->end_date
            ]);
        }

        // 🔄 Sorting
        $sortBy = $request->get('sort_by', 'time_newest');
        switch ($sortBy) {
            case 'time_oldest':
                $query->orderBy('transaction_date', 'asc')->orderBy('created_at', 'asc');
                break;
            case 'amount_lowest':
                $query->orderBy('amount', 'asc');
                break;
            case 'amount_highest':
                $query->orderBy('amount', 'desc');
                break;
            case 'absolute_lowest':
                $query->orderByRaw('ABS(amount) asc');
                break;
            case 'absolute_highest':
                $query->orderByRaw('ABS(amount) desc');
                break;
            case 'time_newest':
            default:
                $query->orderBy('transaction_date', 'desc')->orderBy('created_at', 'desc');
                break;
        }

        // Paginate
        $records = $query->paginate(50)->withQueryString();

        // Get filter options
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

        // Helper function
        $toArray = function($value) {
            if (empty($value)) return [];
            if (is_array($value)) {
                return array_values(array_filter($value, function($v) {
                    return $v !== '' && $v !== null;
                }));
            }
            $exploded = array_filter(explode(',', $value), function($v) {
                return trim($v) !== '';
            });
            return array_values(array_map('trim', $exploded));
        };

        return Inertia::render('wallets/Records/Index', [
            'records' => $records,
            'allRecords' => $allRecords,
            'accounts' => $accounts,
            'categories' => $categories,
            'tags' => $tags,
            'filters' => [
                'search' => $request->search,
                'type' => $toArray($request->type),
                'status' => $toArray($request->status),
                'account_id' => $toArray($request->account_id),
                'category_id' => $toArray($request->category_id),
                'subcategory_id' => $toArray($request->subcategory_id),
                'tag_ids' => $toArray($request->tag_ids),
                'payment_method' => $toArray($request->payment_method),
                'amount_min' => $request->amount_min,
                'amount_max' => $request->amount_max,
                'sort_by' => $sortBy,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
            ],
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

                if ($validated['account_id'] === $validated['to_account_id']) {
                    return redirect()->back()
                        ->withErrors(['to_account_id' => 'Cannot transfer to the same account'])
                        ->withInput();
                }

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
     * Export records in CSV, Excel, or PDF format
     */
    public function export(Request $request, $format)
    {
        if (!in_array($format, ['csv', 'excel', 'pdf'])) {
            abort(400, 'Invalid export format');
        }

        $userId = auth()->id();

        // Build query with filters
        $query = Record::with([
            'account:id,name',
            'toAccount:id,name',
            'category:id,name',
            'subcategory:id,name',
            'tags:id,name'
        ])->where('user_id', $userId);

        // Apply filters from request
        if ($request->filled('type') && $request->type !== 'all') {
            $types = is_array($request->type) ? $request->type : explode(',', $request->type);
            $query->whereIn('type', $types);
        }

        if ($request->filled('status')) {
            $statuses = is_array($request->status) ? $request->status : explode(',', $request->status);
            $query->whereIn('status', $statuses);
        }

        if ($request->filled('account_id')) {
            $accountIds = is_array($request->account_id)
                ? $request->account_id
                : explode(',', $request->account_id);
            $query->where(function ($q) use ($accountIds) {
                $q->whereIn('account_id', $accountIds)
                  ->orWhereIn('to_account_id', $accountIds);
            });
        }

        if ($request->filled('category_id')) {
            $categoryIds = is_array($request->category_id)
                ? $request->category_id
                : explode(',', $request->category_id);
            $query->whereIn('category_id', $categoryIds);
        }

        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->whereBetween('transaction_date', [
                $request->start_date,
                $request->end_date
            ]);
        }

        $records = $query->orderBy('transaction_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();

        // Generate filename
        $timestamp = now()->format('Y-m-d_His');
        $filename = "transactions_export_{$timestamp}";

        // Export based on format
        switch ($format) {
            case 'csv':
                return $this->exportCsv($records, $filename);

            case 'excel':
                return $this->exportExcel($records, $filename);

            case 'pdf':
                return $this->exportPdf($records, $filename);
        }
    }

    /**
     * Export records as CSV
     */
    private function exportCsv($records, $filename)
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}.csv\"",
        ];

        $callback = function() use ($records) {
            $file = fopen('php://output', 'w');

            // CSV Headers
            fputcsv($file, [
                'Date',
                'Type',
                'Amount',
                'Account',
                'To Account',
                'Category',
                'Subcategory',
                'Payment Method',
                'Reference',
                'Note',
                'Tags',
                'Status',
            ]);

            // CSV Data
            foreach ($records as $record) {
                fputcsv($file, [
                    $record->transaction_date,
                    ucfirst($record->type),
                    $record->amount,
                    $record->account?->name ?? '',
                    $record->toAccount?->name ?? '',
                    $record->category?->name ?? '',
                    $record->subcategory?->name ?? '',
                    $record->payment_method ?? '',
                    $record->reference_number ?? '',
                    $record->note ?? '',
                    $record->tags->pluck('name')->join(', '),
                    ucfirst($record->status),
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Export records as Excel (using CSV with Excel-friendly formatting)
     */
    private function exportExcel($records, $filename)
    {
        $headers = [
            'Content-Type' => 'application/vnd.ms-excel',
            'Content-Disposition' => "attachment; filename=\"{$filename}.xls\"",
        ];

        $callback = function() use ($records) {
            $file = fopen('php://output', 'w');

            // Excel-friendly CSV with BOM for UTF-8
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));

            // Headers
            fputcsv($file, [
                'Date',
                'Type',
                'Amount',
                'Account',
                'To Account',
                'Category',
                'Subcategory',
                'Payment Method',
                'Reference',
                'Note',
                'Tags',
                'Status',
            ], "\t");

            // Data
            foreach ($records as $record) {
                fputcsv($file, [
                    $record->transaction_date,
                    ucfirst($record->type),
                    number_format($record->amount, 2, '.', ''),
                    $record->account?->name ?? '',
                    $record->toAccount?->name ?? '',
                    $record->category?->name ?? '',
                    $record->subcategory?->name ?? '',
                    $record->payment_method ?? '',
                    $record->reference_number ?? '',
                    $record->note ?? '',
                    $record->tags->pluck('name')->join(', '),
                    ucfirst($record->status),
                ], "\t");
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Export records as PDF (HTML format for printing)
     */
    private function exportPdf($records, $filename)
    {
        // Calculate summary statistics
        $totalIncome = $records->where('type', 'income')->sum('amount');
        $totalExpense = $records->where('type', 'expense')->sum('amount');
        $totalTransfers = $records->where('type', 'transfer')->count();
        $netBalance = $totalIncome - $totalExpense;

        $html = '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body { font-family: Arial, sans-serif; font-size: 12px; }
                .header { text-align: center; margin-bottom: 30px; }
                .header h1 { margin: 0; color: #333; }
                .header p { margin: 5px 0; color: #666; }
                .summary { margin-bottom: 20px; background: #f5f5f5; padding: 15px; border-radius: 5px; }
                .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; }
                .summary-item { text-align: center; }
                .summary-item .label { color: #666; font-size: 11px; }
                .summary-item .value { font-size: 18px; font-weight: bold; color: #333; margin-top: 5px; }
                .income { color: #10b981; }
                .expense { color: #ef4444; }
                .net { color: #3b82f6; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th { background: #333; color: white; padding: 10px; text-align: left; font-weight: 600; }
                td { padding: 8px; border-bottom: 1px solid #ddd; }
                tr:hover { background: #f9f9f9; }
                .type-income { color: #10b981; font-weight: 600; }
                .type-expense { color: #ef4444; font-weight: 600; }
                .type-transfer { color: #3b82f6; font-weight: 600; }
                .footer { margin-top: 30px; text-align: center; color: #999; font-size: 10px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Transaction Report</h1>
                <p>Generated on ' . now()->format('F d, Y \a\t H:i A') . '</p>
                <p>Total Records: ' . $records->count() . '</p>
            </div>

            <div class="summary">
                <div class="summary-grid">
                    <div class="summary-item">
                        <div class="label">Total Income</div>
                        <div class="value income">৳' . number_format($totalIncome, 2) . '</div>
                    </div>
                    <div class="summary-item">
                        <div class="label">Total Expense</div>
                        <div class="value expense">৳' . number_format($totalExpense, 2) . '</div>
                    </div>
                    <div class="summary-item">
                        <div class="label">Net Balance</div>
                        <div class="value net">৳' . number_format($netBalance, 2) . '</div>
                    </div>
                    <div class="summary-item">
                        <div class="label">Transfers</div>
                        <div class="value">' . $totalTransfers . '</div>
                    </div>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Account</th>
                        <th>Category</th>
                        <th>Note</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>';

        foreach ($records as $record) {
            $typeClass = 'type-' . $record->type;
            $html .= '
                    <tr>
                        <td>' . \Carbon\Carbon::parse($record->transaction_date)->format('M d, Y') . '</td>
                        <td class="' . $typeClass . '">' . ucfirst($record->type) . '</td>
                        <td>৳' . number_format($record->amount, 2) . '</td>
                        <td>' . ($record->account?->name ?? '') . '</td>
                        <td>' . ($record->category?->name ?? '') . '</td>
                        <td>' . (substr($record->note ?? '', 0, 30)) . '</td>
                        <td>' . ucfirst($record->status) . '</td>
                    </tr>';
        }

        $html .= '
                </tbody>
            </table>

            <div class="footer">
                <p>This is a computer-generated report. No signature required.</p>
            </div>
        </body>
        </html>';

        return response($html, 200)
            ->header('Content-Type', 'text/html')
            ->header('Content-Disposition', "inline; filename=\"{$filename}.html\"");
    }

    /**
     * Update account balances based on transaction
     */
    private function updateAccountBalances(Record $record)
    {
        if ($record->status !== 'completed') {
            return;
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
                $totalDeduction = $record->amount + ($record->transfer_fee ?? 0);
                $account->decrement('amount', $totalDeduction);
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
            return;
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
                $totalDeduction = $record->amount + ($record->transfer_fee ?? 0);
                $account->increment('amount', $totalDeduction);
                $toAccount->decrement('amount', $record->amount);
                break;
        }
    }
}
