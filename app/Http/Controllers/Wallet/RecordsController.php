<?php
// app/Http/Controllers/Wallet/RecordsController.php
// VERSION: 5.0 - WITH FRESH DATA AFTER EVERY ACTION

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Http\Requests\Record\StoreRecordRequest;
use App\Http\Requests\Record\UpdateRecordRequest;
use App\Models\Record;
use App\Models\RecordTemplate;
use App\Models\Account;
use App\Models\WalletCat;
use App\Models\Tag;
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
     * ✅ FIXED: Helper method to get fresh data with correct column names
     */
    private function getFreshData($userId)
    {
        // Fresh accounts with current balances
        $accounts = Account::where('user_id', $userId)
            ->select('id', 'name', 'amount', 'account_type', 'icon', 'color')
            ->orderBy('name')
            ->get();

        // ✅ FIXED: Use correct column name 'category_id' (not 'cat_id')
        $categories = WalletCat::where('user_id', $userId)
            ->with(['subcategories' => function($query) use ($userId) {
                $query->where('user_id', $userId)
                    ->where('status', 'active')
                    ->select('id', 'category_id', 'name', 'subcat_icon', 'color')
                    ->orderBy('name');
            }])
            ->where('status', 'active')
            ->select('id', 'name', 'type', 'category_icon', 'color')
            ->orderBy('name')
            ->get();

        // Fresh tags (only user's active tags)
        $tags = Tag::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'color', 'icon')
            ->orderBy('name')
            ->get();

        // Fresh templates
        $templates = RecordTemplate::forUser($userId)
            ->with(['account:id,name', 'category:id,name', 'tags:id,name'])
            ->orderBy('is_favorite', 'desc')
            ->orderBy('usage_count', 'desc')
            ->get();

        // Fresh note suggestions
        $noteSuggestions = Record::getUniqueNotes($userId, 20);

        return [
            'accounts' => $accounts,
            'categories' => $categories,
            'tags' => $tags,
            'templates' => $templates,
            'noteSuggestions' => $noteSuggestions,
        ];
    }

    /**
     * Display all records with filters (OPTIMIZED)
     */
    public function index(Request $request)
    {
        $userId = auth()->id();

        // Get all records count only (no full data)
        $allRecordsCount = $this->recordRepo->getCountForUser($userId);

        // Build filtered query with optimized relations
        $query = $this->recordRepo->getOptimizedQuery($userId);

        // Apply filters
        $filters = $request->all();
        $query = $this->recordService->applyFilters($query, $filters);

        // Apply sorting
        $sortBy = $request->get('sort_by', 'time_newest');
        $query = $this->recordService->applySorting($query, $sortBy);

        // Paginate (increased for virtual scroll)
        $records = $query->paginate(100)->withQueryString();

        // ✅ Get fresh data
        $freshData = $this->getFreshData($userId);

        return Inertia::render('wallets/Records/Index', array_merge([
            'records' => $records,
            'allRecordsCount' => $allRecordsCount,
            'filters' => $this->recordService->formatFilters($request->all()),
        ], $freshData));
    }

    /**
     * ✅ UPDATED: Store with fresh data return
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

            // If created from template, increment usage
            if (!empty($validated['template_id'])) {
                RecordTemplate::find($validated['template_id'])?->incrementUsage();
            }

            DB::commit();

            // ✅ Get fresh data after action
            $freshData = $this->getFreshData(auth()->id());

            return redirect()
                ->route('record.index', $request->query())
                ->with(array_merge(
                    ['success' => ucfirst($validated['type']) . ' recorded successfully'],
                    $freshData
                ));

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Record creation failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to create record: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * ✅ UPDATED: Update with fresh data return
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

            // ✅ Get fresh data after action
            $freshData = $this->getFreshData(auth()->id());

            return redirect()
                ->route('record.index', $request->query())
                ->with(array_merge(
                    ['success' => 'Record updated successfully'],
                    $freshData
                ));

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Record update failed: ' . $e->getMessage());
            return redirect()->back()
                ->with('error', 'Failed to update record: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * ✅ UPDATED: Delete with fresh data return
     */
    public function destroy(Record $record)
    {
        $this->authorize('delete', $record);

        try {
            DB::beginTransaction();

            // Revert balance changes
            $this->recordService->revertAccountBalances($record);

            // Soft delete
            $record->delete();

            DB::commit();

            // ✅ Get fresh data after action
            $freshData = $this->getFreshData(auth()->id());

            return redirect()
                ->route('record.index', request()->query())
                ->with(array_merge(
                    ['success' => 'Record deleted successfully'],
                    $freshData
                ));

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Record deletion failed: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to delete record');
        }
    }

    /**
     * ✅ UPDATED: Bulk delete with fresh data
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

            foreach ($records as $record) {
                $this->recordService->revertAccountBalances($record);
                $record->delete();
            }

            DB::commit();

            // ✅ Get fresh data after action
            $freshData = $this->getFreshData(auth()->id());

            return redirect()
                ->route('record.index', request()->query())
                ->with(array_merge(
                    ['success' => count($records) . ' records deleted successfully'],
                    $freshData
                ));

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Bulk delete failed: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to delete records');
        }
    }

    /**
     * ✅ UPDATED: Bulk update status with fresh data
     */
    public function bulkUpdateStatus(Request $request)
    {
        $validated = $request->validate([
            'record_ids' => 'required|array',
            'record_ids.*' => 'exists:records,id',
            'status' => 'required|in:completed,pending,cancelled',
        ]);

        try {
            DB::beginTransaction();

            $records = Record::whereIn('id', $validated['record_ids'])
                ->where('user_id', auth()->id())
                ->get();

            foreach ($records as $record) {
                $oldStatus = $record->status;

                if ($oldStatus === 'completed') {
                    $this->recordService->revertAccountBalances($record);
                }

                $record->update(['status' => $validated['status']]);

                if ($validated['status'] === 'completed') {
                    $this->recordService->updateAccountBalances($record);
                }
            }

            DB::commit();

            // ✅ Get fresh data after action
            $freshData = $this->getFreshData(auth()->id());

            return redirect()
                ->route('record.index')
                ->with(array_merge(
                    ['success' => count($records) . ' records status updated'],
                    $freshData
                ));

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Bulk status update failed: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to update status');
        }
    }

    /**
     * ✅ UPDATED: Bulk update category with fresh data
     */
    public function bulkUpdateCategory(Request $request)
    {
        $validated = $request->validate([
            'record_ids' => 'required|array',
            'record_ids.*' => 'exists:records,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
        ]);

        try {
            Record::whereIn('id', $validated['record_ids'])
                ->where('user_id', auth()->id())
                ->update([
                    'category_id' => $validated['category_id'],
                    'subcategory_id' => $validated['subcategory_id'],
                ]);

            // ✅ Get fresh data after action
            $freshData = $this->getFreshData(auth()->id());

            return redirect()
                ->route('record.index', request()->query())
                ->with(array_merge(
                    ['success' => 'Category updated for selected records'],
                    $freshData
                ));

        } catch (\Exception $e) {
            Log::error('Bulk category update failed: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to update category');
        }
    }

    /**
     * Export records
     */
    public function export(Request $request)
    {
        try {
            $userId = auth()->id();
            $format = $request->get('format', 'csv');
            $filters = $request->all();

            $query = $this->recordRepo->getOptimizedQuery($userId);
            $query = $this->recordService->applyFilters($query, $filters);

            $records = $query->get();

            switch ($format) {
                case 'excel':
                    return $this->exportService->exportToExcel($records);
                case 'pdf':
                    return $this->exportService->exportToPdf($records);
                case 'csv':
                default:
                    return $this->exportService->exportToCsv($records);
            }

        } catch (\Exception $e) {
            Log::error('Export failed: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to export records');
        }
    }
}
