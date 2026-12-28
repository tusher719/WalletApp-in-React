<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Record;
use App\Models\Tag;
use App\Models\WalletCat;
use App\Services\AnalyticsService;
use App\Services\RecordService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    /** The page always counts completed income and expenses, so it has no filter for the type and status. */
    public const FILTERS = ['search', 'account_id', 'category_id', 'subcategory_id', 'tag_ids', 'payment_method', 'amount_min', 'amount_max'];

    public function index(Request $request, AnalyticsService $analytics): Response
    {
        $userId = $request->user()->id;
        $filters = [...$request->only(self::FILTERS), ...$this->dates($request)];

        // Changing a filter only asks for "report" and "filters", so the lists are not loaded again.
        return Inertia::render('wallets/Analytics/Index', [
            'filters' => $filters,
            'report' => fn () => $analytics->report($filters, $userId),
            'accounts' => fn () => Account::where('user_id', $userId)->orderBy('name')->get(['id', 'name', 'icon', 'color']),
            'categories' => fn () => WalletCat::where('user_id', $userId)->with('subcategories')->withCount('records as count')->orderBy('name')->get(),
            'tags' => fn () => Tag::where('user_id', $userId)->orderBy('name')->get(['id', 'name', 'icon', 'color']),
        ]);
    }

    /** The transactions behind one figure of the report, for its window. */
    public function records(Request $request, RecordService $records): JsonResponse
    {
        $request->validate(['type' => ['required', 'in:income,expense']]);
        $filters = [...$request->only(self::FILTERS), ...$this->dates($request), 'type' => $request->input('type'), 'status' => 'completed'];

        $query = $records->filteredQuery($filters, $request->user()->id)
            // A subcategory can be used under more than one category, and the filters match either of the two.
            ->when($request->integer('in_category'), fn ($query, $category) => $query->where('category_id', $category))
            ->when($request->boolean('no_subcategory'), fn ($query) => $query->whereNull('subcategory_id'));
        $days = (clone $query)->selectRaw('transaction_date, SUM(amount) as total')->groupBy('transaction_date')->toBase()->pluck('total', 'transaction_date');
        $page = $records->sortRecords($query->with(['account:id,name,color', 'category:id,name,category_icon,color', 'subcategory:id,name']), null)->paginate(50);

        return response()->json([
            'count' => $page->total(),
            'total' => (float) $days->sum(),
            'days' => (object) $days->mapWithKeys(fn ($total, $date) => [substr($date, 0, 10) => (float) $total])->all(),
            'next' => $page->hasMorePages() ? $page->currentPage() + 1 : null,
            'records' => $page->getCollection()->map(fn (Record $record) => [
                'id' => $record->id,
                'date' => substr((string) $record->getRawOriginal('transaction_date'), 0, 10),
                'time' => $record->getRawOriginal('transaction_time'),
                'amount' => (float) $record->amount,
                'note' => $record->note,
                'category' => $record->category?->name,
                'subcategory' => $record->subcategory?->name,
                'icon' => $record->category?->category_icon,
                'color' => $record->category?->color,
                'account' => $record->account?->name,
                'account_color' => $record->account?->color,
            ]),
        ]);
    }

    /** The dates in the address, or this year when they are missing or make no sense. */
    private function dates(Request $request): array
    {
        $dates = $request->only(['start_date', 'end_date']);
        $valid = Validator::make($dates, [
            'start_date' => ['required', 'date_format:Y-m-d', 'after:1990-01-01'],
            'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:start_date', 'before:2100-01-01'],
        ])->passes();

        return $valid ? $dates : ['start_date' => now()->startOfYear()->toDateString(), 'end_date' => now()->endOfYear()->toDateString()];
    }
}
