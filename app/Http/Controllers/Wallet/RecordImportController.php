<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\RecordImport;
use App\Models\WalletCat;
use App\Services\RecordImportService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use RuntimeException;

class RecordImportController extends Controller
{
    /** Rows sent to the page for each kind; the counts are about all of them. */
    private const SHOWN = 100;

    public function __construct(private RecordImportService $imports) {}

    public function index()
    {
        $userId = auth()->id();

        return Inertia::render('wallets/Import/Index', [
            'accounts' => Account::where('user_id', $userId)->orderBy('name')->get(['id', 'name', 'icon', 'color', 'status']),
            'categories' => WalletCat::where('user_id', $userId)->orderBy('name')->get(['id', 'name', 'type', 'category_icon', 'color', 'status']),
            'imports' => RecordImport::where('user_id', $userId)->withCount('records')->latest('id')->take(10)->get()->map(fn (RecordImport $import) => [
                'id' => $import->id,
                'file' => $import->file_name,
                'date' => $import->created_at->toDateString(),
                'count' => $import->record_count,
                // Some may have been deleted since.
                'left' => $import->records_count,
            ]),
        ]);
    }

    public function columns(Request $request)
    {
        $request->validate($this->fileRule());

        return response()->json($this->run(fn () => $this->imports->columns($request->file('file'))));
    }

    public function check(Request $request)
    {
        $options = $this->options($request);
        $result = $this->run(fn () => $this->imports->check($request->file('file'), $options, auth()->id()));

        $items = collect($result['items'])->groupBy('status');
        $counts = $lists = [];
        foreach (['ready', 'duplicate', 'problem'] as $status) {
            $counts[$status] = $items->get($status, collect())->count();
            $lists[$status] = $items->get($status, collect())->take(self::SHOWN)->map(fn ($item) => collect($item)
                ->only(['line', 'message', 'type', 'amount', 'date', 'account_id', 'to_account_id', 'category_id', 'new_category', 'by_rule', 'note', 'state']))->values();
        }
        $ready = $items->get('ready', collect());

        return response()->json([
            ...collect($result)->except('items')->all(),
            'counts' => $counts,
            'rows' => $lists,
            'income' => round($ready->where('type', 'income')->sum('amount'), 2),
            'expense' => round($ready->where('type', 'expense')->sum('amount'), 2),
            'from' => $ready->min('date'),
            'to' => $ready->max('date'),
            'types' => $items->flatten(1)->pluck('type')->unique()->values(),
        ]);
    }

    public function store(Request $request)
    {
        $options = $this->options($request);
        set_time_limit(180);
        $import = $this->run(fn () => $this->imports->import($request->file('file'), $options, auth()->id()));
        if (! $import) {
            throw ValidationException::withMessages(['file' => 'There is nothing to import with these choices.']);
        }

        return redirect()->route('import.index');
    }

    public function destroy(RecordImport $import)
    {
        abort_unless($import->user_id === auth()->id(), 403);
        set_time_limit(180);
        $this->imports->undo($import);

        return back();
    }

    private function fileRule(): array
    {
        // By the content, not the name: a CSV has many types, and SheetReader refuses what is neither.
        return ['file' => 'required|file|max:5120'];
    }

    private function options(Request $request): array
    {
        $userId = auth()->id();
        $category = ['nullable', 'integer', Rule::exists('wallet_cats', 'id')->where('user_id', $userId)];
        $options = $request->validate([
            ...$this->fileRule(),
            'columns' => ['required', 'array:'.implode(',', array_keys(RecordImportService::FIELDS))],
            'columns.*' => 'integer|min:0|max:59|distinct',
            'columns.date' => 'required',
            'account_id' => ['nullable', 'integer', Rule::exists('accounts', 'id')->where('user_id', $userId)],
            'expense_category_id' => $category,
            'income_category_id' => $category,
            'transfer_category_id' => $category,
            // As pairs, because a name from a file can have any sign in it.
            'accounts' => 'nullable|array',
            'accounts.*.key' => 'required|string|max:1000',
            'accounts.*.value' => 'required|integer',
            'categories' => 'nullable|array',
            'categories.*.key' => 'required|string|max:1000',
            'categories.*.value' => 'required|string|max:20',
            'date_order' => 'nullable|in:dmy,mdy',
            'positive' => 'nullable|in:income,expense',
            'duplicates' => 'nullable|boolean',
            'keep_balances' => 'nullable|boolean',
        ], ['columns.date.required' => 'Choose the column with the date.']);
        if (! array_intersect(['amount', 'income', 'expense'], array_keys($options['columns']))) {
            throw ValidationException::withMessages(['columns' => 'Choose the column with the amount.']);
        }

        foreach (['accounts', 'categories'] as $kind) {
            $options[$kind] = array_column($options[$kind] ?? [], 'value', 'key');
        }

        return $options;
    }

    /** What is wrong with a file is a message for the user, not an error of the app. */
    private function run(callable $work): mixed
    {
        try {
            return $work();
        } catch (RuntimeException $error) {
            if ($error::class !== RuntimeException::class) {
                throw $error;
            }
            throw ValidationException::withMessages(['file' => $error->getMessage()]);
        }
    }
}
