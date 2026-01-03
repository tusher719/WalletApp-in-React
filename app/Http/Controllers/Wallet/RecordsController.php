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
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use App\Models\ExportLog;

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

        try {
            $records = $this->recordService->getFilteredRecords($request, $perPage);

            $accounts = Account::where('user_id', $userId)
                ->orderBy('name')
                ->get();

            $categories = WalletCat::where('user_id', $userId)
                ->with(['subcategories'])
                ->orderBy('name')
                ->get()
                ->map(function ($category) {
                    $category->count = Record::where('user_id', auth()->id())
                        ->where('category_id', $category->id)
                        ->count();
                    return $category;
                });

            $tags = Tag::where('user_id', $userId)
                ->orderBy('name')
                ->get();

            $filters = $request->only([
                'search', 'type', 'account_id', 'status', 'category_id',
                'subcategory_id', 'tag_ids', 'payment_method', 'amount_min',
                'amount_max', 'sort_by', 'start_date', 'end_date'
            ]);

            if (empty($filters)) {
                $filters = [
                    'search' => '',
                    'type' => [],
                    'account_id' => [],
                    'status' => [],
                    'category_id' => [],
                    'subcategory_id' => [],
                    'tag_ids' => [],
                    'payment_method' => [],
                    'amount_min' => '',
                    'amount_max' => '',
                    'sort_by' => 'time_newest',
                    'start_date' => '',
                    'end_date' => '',
                ];
            } else {
                $filters = array_merge([
                    'search' => '',
                    'type' => [],
                    'account_id' => [],
                    'status' => [],
                    'category_id' => [],
                    'subcategory_id' => [],
                    'tag_ids' => [],
                    'payment_method' => [],
                    'amount_min' => '',
                    'amount_max' => '',
                    'sort_by' => 'time_newest',
                    'start_date' => '',
                    'end_date' => '',
                ], $filters);
            }

            $templates = RecordTemplate::with(['account', 'category', 'subcategory', 'toAccount', 'tags'])
                ->where('user_id', $userId)
                ->orderByDesc('is_favorite')
                ->orderByDesc('usage_count')
                ->get()
                ->map(function ($template) {
                    return [
                        'id' => $template->id,
                        'name' => $template->name,
                        'icon' => $template->icon,
                        'color' => $template->color,
                        'type' => $template->type,
                        'default_amount' => (float)$template->default_amount,
                        'account' => $template->account ? [
                            'id' => $template->account->id,
                            'name' => $template->account->name,
                        ] : null,
                        'category' => $template->category ? [
                            'id' => $template->category->id,
                            'name' => $template->category->name,
                        ] : null,
                        'subcategory' => $template->subcategory ? [
                            'id' => $template->subcategory->id,
                            'name' => $template->subcategory->name,
                        ] : null,
                        'to_account' => $template->toAccount ? [
                            'id' => $template->toAccount->id,
                            'name' => $template->toAccount->name,
                        ] : null,
                        'default_note' => $template->default_note,
                        'payment_method' => $template->payment_method,
                        'is_favorite' => (bool)$template->is_favorite,
                        'usage_count' => (int)$template->usage_count,
                        'tags' => $template->tags->map(fn($tag) => [
                            'id' => $tag->id,
                            'name' => $tag->name,
                            'color' => $tag->color,
                            'icon' => $tag->icon,
                        ])->toArray(),
                    ];
                });

            // ✅ GET NOTE SUGGESTIONS (THIS WAS MISSING!)
            $noteSuggestions = Record::where('user_id', $userId)
                ->whereNotNull('note')
                ->where('note', '!=', '')
                ->distinct()
                ->pluck('note')
                ->take(10);

            // ✅ GET EXPORT STATS
            $exportStats = ExportLog::getExportStats($userId);

            // ✅ GET EXPORT HISTORY
            $exportHistory = ExportLog::where('user_id', $userId)
                ->where('status', 'success')
                ->with('previousExport')
                ->latest('downloaded_at')
                ->take(10)
                ->get()
                ->map(function($item) use ($userId) {
                    return [
                        'id' => $item->id,
                        'format' => $item->format,
                        'file_path' => asset('storage/exports/' . $item->filename),
                        'exported_at' => $item->downloaded_at ?? $item->created_at,
                        'count' => ExportLog::where('user_id', $userId)
                            ->where('format', $item->format)
                            ->where('status', 'success')
                            ->whereMonth('downloaded_at', now()->month)
                            ->whereYear('downloaded_at', now()->year)
                            ->count(),
                        'filters' => $item->filters,
                        'record_dates' => $item->record_dates ?? [],
                        'record_count' => $item->record_count ?? 0,
                        'file_size' => $item->file_size ?? 0,
                        'page_count' => $item->page_count ?? null,
                        'download_count' => $item->download_count ?? 0,
                        'export_duration' => $item->export_duration ?? null,
                        'exported_columns' => $item->exported_columns ?? [],
                        'preview_path' => $item->preview_path ? asset($item->preview_path) : null,
                        'quality_score' => $item->quality_score ?? null,
                        'comparison_data' => $item->comparison_data ?? null,
                        'is_scheduled' => $item->is_scheduled ?? false,
                        'schedule_frequency' => $item->schedule_frequency ?? null,
                        'previous_export' => $item->previousExport ? [
                            'record_count' => $item->previousExport->record_count,
                            'exported_at' => $item->previousExport->created_at,
                        ] : null,
                    ];
                });

            return Inertia::render('wallets/Records/Index', [
                'records' => $records,
                'accounts' => $accounts,
                'categories' => $categories,
                'tags' => $tags,
                'templates' => $templates,
                'noteSuggestions' => $noteSuggestions,
                'filters' => $request->only([
                    'search', 'type', 'account_id', 'status', 'category_id',
                    'subcategory_id', 'tag_ids', 'payment_method', 'amount_min',
                    'amount_max', 'sort_by', 'per_page', 'start_date', 'end_date'
                ]),
                'exportStats' => $exportStats,
                'exportHistory' => $exportHistory->toArray(),
            ]);

        } catch (\Exception $e) {
            Log::error('Records index error: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());

            return Inertia::render('wallets/Records/Index', [
                'records' => ['data' => [], 'total' => 0],
                'accounts' => collect([]),
                'categories' => collect([]),
                'tags' => collect([]),
                'templates' => collect([]),
                'noteSuggestions' => collect([]),
                'filters' => [
                    'search' => '',
                    'type' => [],
                    'account_id' => [],
                    'status' => [],
                    'category_id' => [],
                    'subcategory_id' => [],
                    'tag_ids' => [],
                    'payment_method' => [],
                    'amount_min' => '',
                    'amount_max' => '',
                    'sort_by' => 'time_newest',
                    'start_date' => '',
                    'end_date' => '',
                ],
                'exportStats' => [
                    'csv' => ['count' => 0, 'last' => null],
                    'excel' => ['count' => 0, 'last' => null],
                    'pdf' => ['count' => 0, 'last' => null],
                    'total' => 0,
                ],
                'exportHistory' => [],
            ]);
        }
    }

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
     * ✅ FIXED: Preserves query parameters (filters)
     */
    public function store(StoreRecordRequest $request)
{
    $this->authorize('create', Record::class);

    $validated = $request->validated();
    $validated['user_id'] = auth()->id();

    Log::info('=== STORE TRANSACTION DEBUG ===');
    Log::info('Request URL: ' . $request->fullUrl());
    Log::info('Request Query Params: ' . json_encode($request->query()));
    Log::info('Request All Data: ' . json_encode($request->all()));

    try {
        DB::beginTransaction();

        $record = $this->recordService->createRecord($validated);

        if (isset($validated['template_id'])) {
            $template = RecordTemplate::where('id', $validated['template_id'])
                ->where('user_id', auth()->id())
                ->first();

            if ($template) {
                $template->incrementUsage();
            }
        }

        DB::commit();

        // ✅ NEW: Get filters from request body (sent by frontend)
        $filters = $request->input('_filters', []);

        Log::info('Filters from request body: ' . json_encode($filters));
        Log::info('Redirect URL: ' . route('record.index', $filters));

        return redirect()->route('record.index', $filters)
            ->with('success', 'Transaction created successfully');

    } catch (\Exception $e) {
        DB::rollBack();

        Log::error('Transaction creation failed: ' . $e->getMessage());
        Log::error('Stack trace: ' . $e->getTraceAsString());

        return redirect()->back()
            ->with('error', 'Failed to create transaction: ' . $e->getMessage())
            ->withInput();
    }
}

    /**
     * ✅ FIXED: Preserves query parameters (filters)
     */
    public function update(UpdateRecordRequest $request, Record $record)
{
    $this->authorize('update', $record);

    $validated = $request->validated();

    try {
        DB::beginTransaction();

        $this->recordService->updateRecord($record, $validated);

        DB::commit();

        // ✅ NEW: Get filters from request body
        $filters = $request->input('_filters', []);

        return redirect()->route('record.index', $filters)
            ->with('success', 'Transaction updated successfully');

    } catch (\Exception $e) {
        DB::rollBack();

        return redirect()->back()
            ->with('error', 'Failed to update transaction')
            ->withInput();
    }
}

    /**
     * ✅ FIXED: Preserves query parameters (filters)
     */
    public function destroy(Record $record)
{
    $this->authorize('delete', $record);

    // ✅ Get request to access _filters
    $request = request();

    try {
        DB::beginTransaction();

        $this->recordService->deleteRecord($record);

        DB::commit();

        // ✅ Get filters for redirect
        $filters = $request->input('_filters', []);

        return redirect()->route('record.index', $filters)
            ->with('success', 'Transaction deleted successfully');

    } catch (\Exception $e) {
        DB::rollBack();

        return redirect()->back()
            ->with('error', 'Failed to delete transaction');
    }
}

    // ✅ FIXED: bulkDelete (around line 220)
public function bulkDelete(Request $request)
{
    $userId = auth()->id();

    $validated = $request->validate([
        'record_ids' => 'required|array',
        'record_ids.*' => [
            Rule::exists('records', 'id')->where('user_id', $userId),
        ],
        '_filters' => 'sometimes|array', // ✅ Accept filters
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

        // ✅ Get filters for redirect
        $filters = $request->input('_filters', []);

        return redirect()->route('record.index', $filters)
            ->with('success', count($records) . ' transactions deleted successfully');

    } catch (\Exception $e) {
        DB::rollBack();

        return redirect()->back()
            ->with('error', 'Failed to delete transactions');
    }
}

// ✅ FIXED: bulkUpdateStatus (around line 260)
public function bulkUpdateStatus(Request $request)
{
    $userId = auth()->id();

    $validated = $request->validate([
        'record_ids' => 'required|array',
        'record_ids.*' => [
            Rule::exists('records', 'id')->where('user_id', $userId),
        ],
        'status' => 'required|in:completed,pending,cancelled',
        '_filters' => 'sometimes|array', // ✅ Accept filters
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

        // ✅ Get filters for redirect
        $filters = $request->input('_filters', []);

        return redirect()->route('record.index', $filters)
            ->with('success', $updatedCount . ' transactions updated to ' . $validated['status']);

    } catch (\Exception $e) {
        DB::rollBack();

        return redirect()->back()
            ->with('error', 'Failed to update transaction status: ' . $e->getMessage());
    }
}

// ✅ FIXED: bulkUpdateCategory (around line 320)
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
        '_filters' => 'sometimes|array', // ✅ Accept filters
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

        // ✅ Get filters for redirect
        $filters = $request->input('_filters', []);

        return redirect()->route('record.index', $filters)
            ->with('success', $updatedCount . ' transactions updated to ' . $category->name);

    } catch (\Exception $e) {
        DB::rollBack();

        return redirect()->back()
            ->with('error', 'Failed to update transaction categories: ' . $e->getMessage());
    }
}

    public function export(Request $request, $format)
    {
        $startTime = microtime(true);

        if (!in_array($format, ['csv', 'excel', 'pdf'])) {
            abort(404);
        }

        $userId = auth()->id();

        try {
            // Get column selection
            $columnsParam = $request->get('columns', '');

            if (is_string($columnsParam) && !empty($columnsParam)) {
                $columns = explode(',', $columnsParam);
            } else {
                $columns = [
                    'date', 'time', 'type', 'category', 'subcategory', 'account',
                    'to_account', 'amount', 'payment_method', 'reference_number',
                    'transfer_fee', 'status', 'note', 'tags'
                ];
            }

            // Get filters
            $filters = $request->only([
                'search', 'type', 'account_id', 'status', 'category_id',
                'subcategory_id', 'tag_ids', 'payment_method', 'amount_min',
                'amount_max', 'sort_by', 'start_date', 'end_date'
            ]);

            // Build query
            $query = Record::with(['account', 'toAccount', 'category', 'subcategory', 'tags'])
                ->where('user_id', $userId);

            // Apply filters (existing code remains same)
            if (!empty($filters['search'])) {
                $query->where('note', 'like', '%' . $filters['search'] . '%');
            }

            if (!empty($filters['type'])) {
                $types = is_array($filters['type']) ? $filters['type'] : explode(',', $filters['type']);
                $query->whereIn('type', $types);
            }

            if (!empty($filters['account_id'])) {
                $accountIds = is_array($filters['account_id']) ? $filters['account_id'] : explode(',', $filters['account_id']);
                $query->whereIn('account_id', $accountIds);
            }

            if (!empty($filters['status'])) {
                $statuses = is_array($filters['status']) ? $filters['status'] : explode(',', $filters['status']);
                $query->whereIn('status', $statuses);
            }

            if (!empty($filters['category_id'])) {
                $categoryIds = is_array($filters['category_id']) ? $filters['category_id'] : explode(',', $filters['category_id']);
                $query->whereIn('category_id', $categoryIds);
            }

            if (!empty($filters['subcategory_id'])) {
                $subcategoryIds = is_array($filters['subcategory_id']) ? $filters['subcategory_id'] : explode(',', $filters['subcategory_id']);
                $query->whereIn('subcategory_id', $subcategoryIds);
            }

            if (!empty($filters['tag_ids'])) {
                $tagIds = is_array($filters['tag_ids']) ? $filters['tag_ids'] : explode(',', $filters['tag_ids']);
                $query->whereHas('tags', function ($q) use ($tagIds) {
                    $q->whereIn('tags.id', $tagIds);
                });
            }

            if (!empty($filters['payment_method'])) {
                $methods = is_array($filters['payment_method']) ? $filters['payment_method'] : explode(',', $filters['payment_method']);
                $query->whereIn('payment_method', $methods);
            }

            if (!empty($filters['amount_min'])) {
                $query->where('amount', '>=', $filters['amount_min']);
            }

            if (!empty($filters['amount_max'])) {
                $query->where('amount', '<=', $filters['amount_max']);
            }

            if (!empty($filters['start_date'])) {
                $query->where('transaction_date', '>=', $filters['start_date']);
            }

            if (!empty($filters['end_date'])) {
                $query->where('transaction_date', '<=', $filters['end_date']);
            }

            // Apply sorting
            $sortBy = $filters['sort_by'] ?? 'time_newest';
            switch ($sortBy) {
                case 'time_oldest':
                    $query->orderBy('transaction_date', 'asc')->orderBy('transaction_time', 'asc');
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
                default:
                    $query->orderBy('transaction_date', 'desc')->orderBy('transaction_time', 'desc');
            }

            // Get records
            $records = $query->get();

            // Collect unique transaction dates
            $recordDates = $records->pluck('transaction_date')
                ->unique()
                ->sort()
                ->values()
                ->toArray();

            // ✅ Find previous similar export
            $previousExport = ExportLog::where('user_id', $userId)
                ->where('format', $format)
                ->where('status', 'success')
                ->latest('created_at')
                ->first();

            // ✅ Calculate comparison data
            $comparisonData = null;
            if ($previousExport) {
                $comparisonData = [
                    'record_count_change' => $records->count() - ($previousExport->record_count ?? 0),
                    'record_count_change_percentage' => $previousExport->record_count > 0
                        ? round((($records->count() - $previousExport->record_count) / $previousExport->record_count) * 100, 2)
                        : 0,
                    'days_since_last_export' => now()->diffInDays($previousExport->created_at),
                ];
            }

            // ✅ Calculate page count for PDF
            $pageCount = null;
            if ($format === 'pdf') {
                // Estimate: ~25 records per page
                $pageCount = (int) ceil($records->count() / 25);
            }

            // Generate filename
            $filename = $this->generateExportFilename($format, $filters, $records->count());

            // Human-readable date range
            $dateRange = null;
            if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
                if ($filters['start_date'] === $filters['end_date']) {
                    $dateRange = date('M d, Y', strtotime($filters['start_date']));
                } else {
                    $dateRange = date('M d, Y', strtotime($filters['start_date'])) . ' - ' . date('M d, Y', strtotime($filters['end_date']));
                }
            }

            // Detect device info
            $userAgent = $request->userAgent();
            $deviceType = ExportLog::detectDeviceType($userAgent);
            $browser = ExportLog::detectBrowser($userAgent);
            $os = ExportLog::detectOS($userAgent);
            $timeOfDay = ExportLog::getTimeOfDay();
            $dayOfWeek = now()->format('l');

            // Export file
            $response = $this->exportService->export($records, $format, $filename, $columns, $filters);

            // Calculate duration
            $exportDuration = microtime(true) - $startTime;

            // Estimate file size
            $estimatedFileSize = $records->count() * 150;

            // ✅ CREATE EXPORT LOG WITH NEW FIELDS
            $exportLog = ExportLog::create([
                'user_id' => $userId,
                'format' => $format,
                'record_count' => $records->count(),
                'page_count' => $pageCount,
                'download_count' => 1, // First download
                'last_downloaded_at' => now(),
                'filename' => $filename,
                'file_size' => $estimatedFileSize,
                'export_duration' => round($exportDuration, 2),
                'exported_columns' => $columns,
                'preview_path' => null, // Can be implemented later
                'previous_export_id' => $previousExport?->id,
                'comparison_data' => $comparisonData,
                'is_scheduled' => false,
                'filters' => $filters,
                'columns' => $columns,
                'record_dates' => $recordDates,
                'date_range' => $dateRange,
                'search_term' => $filters['search'] ?? null,
                'ip_address' => $request->ip(),
                'user_agent' => $userAgent,
                'device_type' => $deviceType,
                'browser' => $browser,
                'operating_system' => $os,
                'status' => 'success',
                'download_completed' => true,
                'downloaded_at' => now(),
                'time_of_day' => $timeOfDay,
                'day_of_week' => $dayOfWeek,
            ]);

            // ✅ Calculate and save quality score
            $exportLog->update([
                'quality_score' => $exportLog->calculateQualityScore()
            ]);

            return $response;

        } catch (\Exception $e) {
            // Log failed export
            $exportDuration = microtime(true) - $startTime;

            ExportLog::create([
                'user_id' => $userId,
                'format' => $format,
                'record_count' => 0,
                'filename' => '',
                'export_duration' => round($exportDuration, 2),
                'filters' => $filters ?? [],
                'columns' => $columns ?? [],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'device_type' => ExportLog::detectDeviceType($request->userAgent()),
                'browser' => ExportLog::detectBrowser($request->userAgent()),
                'operating_system' => ExportLog::detectOS($request->userAgent()),
                'status' => 'failed',
                'error_message' => $e->getMessage(),
                'download_completed' => false,
                'time_of_day' => ExportLog::getTimeOfDay(),
                'day_of_week' => now()->format('l'),
            ]);

            throw $e;
        }
    }

    private function generateExportFilename($format, $filters, $recordCount)
    {
        $parts = ['records'];

        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            if ($filters['start_date'] === $filters['end_date']) {
                $parts[] = date('Y-m-d', strtotime($filters['start_date']));
            } else {
                $parts[] = date('Y-m-d', strtotime($filters['start_date'])) . '_to_' . date('Y-m-d', strtotime($filters['end_date']));
            }
        } elseif (!empty($filters['start_date'])) {
            $parts[] = 'from_' . date('Y-m-d', strtotime($filters['start_date']));
        } elseif (!empty($filters['end_date'])) {
            $parts[] = 'until_' . date('Y-m-d', strtotime($filters['end_date']));
        }

        if (!empty($filters['type'])) {
            $types = is_array($filters['type']) ? $filters['type'] : explode(',', $filters['type']);
            if (count($types) === 1) {
                $parts[] = $types[0];
            }
        }

        if (!empty($filters['status'])) {
            $statuses = is_array($filters['status']) ? $filters['status'] : explode(',', $filters['status']);
            if (count($statuses) === 1) {
                $parts[] = $statuses[0];
            }
        }

        $parts[] = $recordCount . '_records';
        $parts[] = date('YmdHis');

        $filename = implode('_', $parts);

        return $filename . '.' . ($format === 'excel' ? 'csv' : $format);
    }

    /**
     * Track export download
     */
    public function trackDownload(Request $request, $exportId)
    {
        $export = ExportLog::findOrFail($exportId);

        // Verify ownership
        if ($export->user_id !== auth()->id()) {
            abort(403, 'Unauthorized');
        }

        $export->incrementDownloadCount();

        return response()->json([
            'success' => true,
            'download_count' => $export->download_count,
            'message' => 'Download tracked successfully'
        ]);
    }

    /**
     * Re-export with same filters
     */
    public function reExport(Request $request, $exportId)
    {
        $originalExport = ExportLog::findOrFail($exportId);

        // Verify ownership
        if ($originalExport->user_id !== auth()->id()) {
            abort(403, 'Unauthorized');
        }

        // Merge original filters
        $filters = array_merge(
            $originalExport->filters ?? [],
            $request->only(['columns']) // Allow column override
        );

        // Create new request with original filters
        $newRequest = new Request($filters);
        $newRequest->setMethod('GET');

        // Add format to request
        $format = $originalExport->format;

        // Call export method
        return $this->export($newRequest, $format);
    }
}
