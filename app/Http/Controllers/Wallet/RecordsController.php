<?php
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: RecordsController.php
Version: v2.0.0 - Refactored
Last Updated: 2025-01-17

✅ Refactoring Complete:
- Separated business logic into RecordService
- Separated export logic into RecordExportService
- Separated database queries into RecordRepository
- Added Form Requests for validation
- Added Policy for authorization
- Controller reduced from 500+ lines to ~200 lines
- Maintained all original functionality

📜 Updates Log:
- v2.0.0 (2025-01-17): Complete refactoring with services/repositories
- v1.2.0 (2025-01-17): Filter preservation on redirects
========================================
*/

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Http\Requests\Record\StoreRecordRequest;
use App\Http\Requests\Record\UpdateRecordRequest;
use App\Models\Record;
use App\Repositories\RecordRepository;
use App\Services\RecordService;
use App\Services\RecordExportService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class RecordsController extends Controller
{
    use AuthorizesRequests;

    public function __construct(
        private RecordRepository $recordRepo,
        private RecordService $recordService,
        private RecordExportService $exportService
    ) {}

    /**
     * Display all records with filters
     */
    public function index(Request $request)
    {
        $userId = auth()->id();

        // Get all records (unfiltered) for count calculation
        $allRecords = $this->recordRepo->getAllForUser($userId);

        // Build filtered query
        $query = $this->recordRepo->getQueryWithRelations($userId);

        // Apply filters
        $filters = $request->all();
        $query = $this->recordService->applyFilters($query, $filters);

        // Apply sorting
        $sortBy = $request->get('sort_by', 'time_newest');
        $query = $this->recordService->applySorting($query, $sortBy);

        // Paginate
        $records = $query->paginate(50)->withQueryString();

        // Get filter options
        $accounts = $this->recordRepo->getAccountsForUser($userId);
        $categories = $this->recordRepo->getCategoriesForUser($userId);
        $tags = $this->recordRepo->getTagsForUser($userId);

        return Inertia::render('wallets/Records/Index', [
            'records' => $records,
            'allRecords' => $allRecords,
            'accounts' => $accounts,
            'categories' => $categories,
            'tags' => $tags,
            'filters' => $this->recordService->formatFilters($request->all()),
        ]);
    }

    /**
     * Store a new record
     */
    public function store(StoreRecordRequest $request)
    {
        try {
            DB::beginTransaction();

            $validated = $request->validated();

            // Verify account ownership
            $this->recordRepo->verifyAccountOwnership($validated['account_id'], auth()->id());

            // Validate transfer rules
            if ($error = $this->recordService->validateTransfer($validated, auth()->id())) {
                return redirect()->back()->withErrors(['to_account_id' => $error])->withInput();
            }

            // Validate expense balance
            if ($error = $this->recordService->validateExpenseBalance($validated, auth()->id())) {
                return redirect()->back()->withErrors(['amount' => $error])->withInput();
            }

            // Create record
            $record = $this->recordRepo->createWithTags($validated, auth()->id());

            // Update account balances
            $this->recordService->updateAccountBalances($record);

            DB::commit();

            return redirect()
                ->route('record.index', $request->query())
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
        $this->authorize('view', $record);

        $record = $this->recordRepo->findWithRelations($record->id);

        return Inertia::render('wallets/Records/Show', [
            'record' => $record
        ]);
    }

    /**
     * Update an existing record
     */
    public function update(UpdateRecordRequest $request, Record $record)
    {
        $this->authorize('update', $record);

        try {
            DB::beginTransaction();

            $validated = $request->validated();

            // Revert old balance changes
            $this->recordService->revertAccountBalances($record);

            // Update record
            $record = $this->recordRepo->updateWithTags($record, $validated);

            // Apply new balance changes
            $this->recordService->updateAccountBalances($record);

            DB::commit();

            return redirect()
                ->route('record.index', $request->query())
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
        $this->authorize('delete', $record);

        try {
            DB::beginTransaction();

            // Revert balance changes
            $this->recordService->revertAccountBalances($record);

            // Delete record
            $record->delete();

            DB::commit();

            return redirect()
                ->route('record.index', request()->query())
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

            $records = $this->recordRepo->bulkDeleteForUser($validated['record_ids'], auth()->id());

            if ($records->isEmpty()) {
                return redirect()->back()
                    ->with('error', 'No records found to delete');
            }

            foreach ($records as $record) {
                $this->recordService->revertAccountBalances($record);
                $record->delete();
            }

            DB::commit();

            return redirect()
                ->route('record.index', request()->query())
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
        $query = $this->recordRepo->getExportQuery($userId);

        // Apply filters
        $query = $this->recordService->applyFilters($query, $request->all());
        $query = $this->recordService->applySorting($query, 'time_newest');

        $records = $query->get();

        // Generate filename
        $timestamp = now()->format('Y-m-d_His');
        $filename = "transactions_export_{$timestamp}";

        // Export based on format
        return match($format) {
            'csv' => $this->exportService->exportCsv($records, $filename),
            'excel' => $this->exportService->exportExcel($records, $filename),
            'pdf' => $this->exportService->exportPdf($records, $filename),
        };
    }
}
