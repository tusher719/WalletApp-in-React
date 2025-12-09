<?php
// app/Http/Controllers/Wallet/RecordsController.php
// VERSION: 9.0 - ADDED: Bulk update status and category methods

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Record;
use App\Models\Account;
use App\Models\WalletCat;
use App\Models\Tag;
use App\Models\RecordTemplate;
use App\Services\RecordService;
use App\Services\RecordExportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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

    public function index(Request $request)
    {
        $records = $this->recordService->getFilteredRecords($request);

        return Inertia::render('wallets/Records/Index', [
            'records' => $records,
            'accounts' => Account::where('user_id', auth()->id())->orderBy('name')->get(),
            'categories' => WalletCat::with('subcategories')->where('user_id', auth()->id())->orderBy('name')->get(),
            'tags' => Tag::where('user_id', auth()->id())->orderBy('name')->get(),
            'templates' => RecordTemplate::with(['account', 'category', 'subcategory', 'to_account', 'tags'])
                ->where('user_id', auth()->id())
                ->orderByDesc('is_favorite')
                ->orderByDesc('usage_count')
                ->limit(10)
                ->get(),
            'noteSuggestions' => Record::where('user_id', auth()->id())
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

    public function store(Request $request)
    {
        try {
            $this->authorize('create', Record::class);
        } catch (\Illuminate\Auth\Access\AuthorizationException $e) {
            return redirect()->back()
                ->with('error', 'Unauthorized to create transaction')
                ->withInput();
        }

        $validated = $request->validate([
            'type' => 'required|in:income,expense,transfer',
            'amount' => 'required|numeric|min:0.01',
            'account_id' => 'required|exists:accounts,id',
            'to_account_id' => 'nullable|required_if:type,transfer|exists:accounts,id|different:account_id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'transaction_date' => 'required|date',
            'transaction_time' => 'required|date_format:H:i:s,H:i',
            'note' => 'nullable|string|max:500',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,mobile_banking,check,other',
            'reference_number' => 'nullable|string|max:100',
            'transfer_fee' => 'nullable|numeric|min:0',
            'status' => 'required|in:completed,pending,cancelled',
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
            'template_id' => 'nullable|exists:record_templates,id',
        ]);

        try {
            DB::beginTransaction();

            $record = $this->recordService->createRecord($validated);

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

    public function update(Request $request, Record $record)
    {
        $this->authorize('update', $record);

        $validated = $request->validate([
            'type' => 'required|in:income,expense,transfer',
            'amount' => 'required|numeric|min:0.01',
            'account_id' => 'required|exists:accounts,id',
            'to_account_id' => 'nullable|required_if:type,transfer|exists:accounts,id|different:account_id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'transaction_date' => 'required|date',
            'transaction_time' => 'required|date_format:H:i:s,H:i',
            'note' => 'nullable|string|max:500',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,mobile_banking,check,other',
            'reference_number' => 'nullable|string|max:100',
            'transfer_fee' => 'nullable|numeric|min:0',
            'status' => 'required|in:completed,pending,cancelled',
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
        ]);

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
        $validated = $request->validate([
            'record_ids' => 'required|array',
            'record_ids.*' => 'exists:records,id',
        ]);

        try {
            DB::beginTransaction();

            $records = Record::where('user_id', auth()->id())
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

    /**
     * ✅ NEW: Bulk update status of multiple records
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

            $records = Record::where('user_id', auth()->id())
                ->whereIn('id', $validated['record_ids'])
                ->get();

            $updatedCount = 0;

            foreach ($records as $record) {
                $this->authorize('update', $record);

                // Store old status for balance handling
                $oldStatus = $record->status;

                // Revert balance if changing from completed
                if ($oldStatus === 'completed' && $validated['status'] !== 'completed') {
                    $this->recordService->revertAccountBalances($record);
                }

                // Update status
                $record->update(['status' => $validated['status']]);

                // Apply balance if changing to completed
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

    /**
     * ✅ NEW: Bulk update category of multiple records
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
            DB::beginTransaction();

            // Verify category ownership
            $category = WalletCat::where('id', $validated['category_id'])
                ->where('user_id', auth()->id())
                ->firstOrFail();

            $records = Record::where('user_id', auth()->id())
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

    public function export(Request $request, $format)
    {
        if (!in_array($format, ['csv', 'excel', 'pdf'])) {
            abort(404);
        }

        $records = Record::with(['account', 'to_account', 'category', 'subcategory', 'tags'])
            ->where('user_id', auth()->id())
            ->orderBy('transaction_date', 'desc')
            ->orderBy('transaction_time', 'desc')
            ->get();

        return $this->exportService->export($records, $format);
    }
}
