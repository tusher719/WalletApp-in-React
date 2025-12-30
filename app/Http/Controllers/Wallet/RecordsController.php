<?php
// app/Http/Controllers/Wallet/RecordsController.php
// VERSION: 13.0 - CLEANED: Removed debug logs

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Http\Requests\Record\StoreRecordRequest;
use App\Http\Requests\Record\UpdateRecordRequest;
use App\Models\Record;
use App\Models\Account;
use App\Models\WalletCat;
use App\Models\WalletSubCat;
use App\Models\Tag;
use App\Models\RecordTemplate;
use App\Services\RecordService;
use App\Services\RecordExportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RecordsController extends Controller
{
    use \Illuminate\Foundation\Auth\Access\AuthorizesRequests;

    protected $recordService;
    protected $exportService;

    public function __construct(RecordService $recordService, RecordExportService $exportService)
    {
        $this->recordService = $recordService;
        $this->exportService = $exportService;
    }

    /**
     * ✅ FIXED: Display a listing of records with pre-calculated counts
     */
    public function index(Request $request)
    {
        $userId = auth()->id();

        $perPage = min((int)$request->get('per_page', 50), 200);

        // Get filtered records (paginated)
        $records = $this->recordService->getFilteredRecords($request, $perPage);

        // ✅ Get ALL categories with subcategories + pre-calculated counts
        $categories = WalletCat::where('user_id', $userId)
            ->with(['subcategories'])
            ->orderBy('name')
            ->get()
            ->map(function ($category) {
                // ✅ Count records for this category
                $category->count = Record::where('user_id', auth()->id())
                    ->where('category_id', $category->id)
                    ->count();

                // ✅ Count subcategories
                if ($category->subcategories) {
                    $category->subcategories = $category->subcategories->map(function ($subcategory) {
                        $subcategory->count = Record::where('user_id', auth()->id())
                            ->where('subcategory_id', $subcategory->id)
                            ->count();
                        return $subcategory;
                    });
                }

                return $category;
            });

        return Inertia::render('wallets/Records/Index', [
            'records' => $records,
            'accounts' => Account::where('user_id', $userId)
                ->orderBy('name')
                ->get(),
            'categories' => $categories, // ✅ With pre-calculated counts
            'tags' => Tag::where('user_id', $userId)
                ->orderBy('name')
                ->get(),
            'templates' => RecordTemplate::with(['account', 'category', 'subcategory', 'to_account', 'tags'])
                ->where('user_id', $userId)
                ->orderByDesc('is_favorite')
                ->orderByDesc('usage_count')
                ->limit(10)
                ->get(),
            'noteSuggestions' => Record::where('user_id', $userId)
                ->whereNotNull('note')
                ->where('note', '!=', '')
                ->distinct()
                ->orderBy('transaction_date', 'desc')
                ->pluck('note')
                ->unique()
                ->take(50)
                ->values(),
            'filters' => $request->only([
                'search', 'type', 'account_id', 'status', 'category_id',
                'subcategory_id', 'tag_ids', 'payment_method', 'amount_min',
                'amount_max', 'sort_by', 'start_date', 'end_date'
            ]),
        ]);
    }

    /**
     * ✅ Show a single record
     */
    public function show(Record $record)
    {
        $this->authorize('view', $record);

        return Inertia::render('wallets/Records/Show', [
            'record' => $record->load([
                'account:id,name,icon,color,account_type',
                'toAccount:id,name,icon,color,account_type',
                'category:id,name,category_icon,color',
                'subcategory:id,name,subcat_icon,color',
                'tags:id,name,icon,color'
            ]),
        ]);
    }

    /**
     * ✅ FIXED: Store with user_id
     */
    public function store(StoreRecordRequest $request)
    {
        $this->authorize('create', Record::class);

        // Validation already done by StoreRecordRequest
        $validated = $request->validated();

        // ✅ Add user_id to validated data
        $validated['user_id'] = auth()->id();

        try {
            DB::beginTransaction();

            $record = $this->recordService->createRecord($validated);

            // FIXED: Use incrementUsage() instead of increment()
            if (isset($validated['template_id'])) {
                $template = RecordTemplate::where('id', $validated['template_id'])
                    ->where('user_id', auth()->id())
                    ->first();

                if ($template) {
                    $template->incrementUsage();
                }
            }

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', 'Transaction created successfully');

        } catch (\Exception $e) {
            DB::rollBack();

            return redirect()->back()
                ->with('error', 'Failed to create transaction: ' . $e->getMessage())
                ->withInput();
        }
    }

    /**
     * FIXED: Using UpdateRecordRequest for validation
     */
    public function update(UpdateRecordRequest $request, Record $record)
    {
        $this->authorize('update', $record);

        // Validation already done by UpdateRecordRequest
        $validated = $request->validated();

        try {
            DB::beginTransaction();

            $this->recordService->updateRecord($record, $validated);

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', 'Transaction updated successfully');

        } catch (\Exception $e) {
            DB::rollBack();

            return redirect()->back()
                ->with('error', 'Failed to update transaction')
                ->withInput();
        }
    }

    public function destroy(Record $record)
    {
        $this->authorize('delete', $record);

        try {
            DB::beginTransaction();

            $this->recordService->deleteRecord($record);

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', 'Transaction deleted successfully');

        } catch (\Exception $e) {
            DB::rollBack();

            return redirect()->back()
                ->with('error', 'Failed to delete transaction');
        }
    }

    public function bulkDelete(Request $request)
    {
        $userId = auth()->id();

        $validated = $request->validate([
            'record_ids' => 'required|array',
            'record_ids.*' => [
                Rule::exists('records', 'id')->where('user_id', $userId),
            ],
        ]);

        try {
            DB::beginTransaction();

            $records = Record::where('user_id', $userId)
                ->whereIn('id', $validated['record_ids'])
                ->get();

            foreach ($records as $record) {
                $this->authorize('delete', $record);
                $this->recordService->deleteRecord($record);
            }

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', count($records) . ' transactions deleted successfully');

        } catch (\Exception $e) {
            DB::rollBack();

            return redirect()->back()
                ->with('error', 'Failed to delete transactions');
        }
    }

    public function bulkUpdateStatus(Request $request)
    {
        $userId = auth()->id();

        $validated = $request->validate([
            'record_ids' => 'required|array',
            'record_ids.*' => [
                Rule::exists('records', 'id')->where('user_id', $userId),
            ],
            'status' => 'required|in:completed,pending,cancelled',
        ]);

        try {
            DB::beginTransaction();

            $records = Record::where('user_id', $userId)
                ->whereIn('id', $validated['record_ids'])
                ->get();

            $updatedCount = 0;

            foreach ($records as $record) {
                $this->authorize('update', $record);

                $oldStatus = $record->status;

                if ($oldStatus === 'completed' && $validated['status'] !== 'completed') {
                    $this->recordService->revertAccountBalances($record);
                }

                $record->update(['status' => $validated['status']]);

                if ($oldStatus !== 'completed' && $validated['status'] === 'completed') {
                    $this->recordService->updateAccountBalances($record);
                }

                $updatedCount++;
            }

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', $updatedCount . ' transactions updated to ' . $validated['status']);

        } catch (\Exception $e) {
            DB::rollBack();

            return redirect()->back()
                ->with('error', 'Failed to update transaction status: ' . $e->getMessage());
        }
    }

    public function bulkUpdateCategory(Request $request)
    {
        $userId = auth()->id();

        $validated = $request->validate([
            'record_ids' => 'required|array',
            'record_ids.*' => [
                Rule::exists('records', 'id')->where('user_id', $userId),
            ],
            'category_id' => [
                'required',
                Rule::exists('wallet_cats', 'id')->where('user_id', $userId),
            ],
            'subcategory_id' => [
                'nullable',
                Rule::exists('wallet_sub_cats', 'id')->where('user_id', $userId),
            ],
        ]);

        try {
            DB::beginTransaction();

            $category = WalletCat::where('id', $validated['category_id'])
                ->where('user_id', $userId)
                ->firstOrFail();

            $records = Record::where('user_id', $userId)
                ->whereIn('id', $validated['record_ids'])
                ->get();

            $updatedCount = 0;

            foreach ($records as $record) {
                $this->authorize('update', $record);

                $record->update([
                    'category_id' => $validated['category_id'],
                    'subcategory_id' => $validated['subcategory_id'] ?? null,
                ]);

                $updatedCount++;
            }

            DB::commit();

            return redirect()->route('record.index')
                ->with('success', $updatedCount . ' transactions updated to ' . $category->name);

        } catch (\Exception $e) {
            DB::rollBack();

            return redirect()->back()
                ->with('error', 'Failed to update transaction categories: ' . $e->getMessage());
        }
    }

    /**
     * FIXED: Export route - accepts format as route parameter
     */
    public function export(Request $request, $format)
    {
        if (!in_array($format, ['csv', 'excel', 'pdf'])) {
            abort(404);
        }

        $records = Record::with(['account', 'toAccount', 'category', 'subcategory', 'tags'])
            ->where('user_id', auth()->id())
            ->orderBy('transaction_date', 'desc')
            ->orderBy('transaction_time', 'desc')
            ->get();

        return $this->exportService->export($records, $format);
    }
}
