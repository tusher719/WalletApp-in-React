<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\RecurringTransaction;
use App\Services\RecurringService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RecurringController extends Controller
{
    public function __construct(private RecurringService $service)
    {
    }

    public function index()
    {
        return Inertia::render('wallets/Recurring/Index', [
            'items' => RecurringTransaction::where('user_id', auth()->id())
                ->with(['account:id,name,status', 'category:id,name,category_icon,color', 'subcategory:id,name'])
                ->orderBy('next_occurrence')->orderBy('id')->get()
                ->map(fn (RecurringTransaction $item) => [
                    ...$item->only(['id', 'name', 'type', 'account_id', 'category_id', 'subcategory_id', 'frequency', 'note', 'auto_create', 'status']),
                    'amount' => (float) $item->amount,
                    'interval' => $item->frequency_interval,
                    'next' => $item->next_occurrence->toDateString(),
                    'last' => $item->last_occurrence?->toDateString(),
                    'end' => $item->end_date?->toDateString(),
                    'due' => $this->service->isDue($item),
                    'account' => $item->account?->only(['name', 'status']),
                    'category' => $item->category?->only(['name', 'category_icon', 'color']),
                    'subcategory' => $item->subcategory?->name,
                ]),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        RecurringTransaction::create([...$data, 'start_date' => $data['next_occurrence'], 'user_id' => auth()->id(), 'status' => 'active']);

        return back();
    }

    public function update(Request $request, RecurringTransaction $recurring)
    {
        $this->authorizeOwner($recurring);
        $data = $this->validated($request, $recurring);

        // A new day or rhythm is counted from the day chosen here.
        $moved = $data['next_occurrence'] !== $recurring->next_occurrence->toDateString()
            || $data['frequency'] !== $recurring->frequency || (int) $data['frequency_interval'] !== $recurring->frequency_interval;
        if ($moved) {
            $data['start_date'] = $data['next_occurrence'];
        }
        if ($recurring->status === 'completed') {
            $data['status'] = 'active';
        }
        $recurring->update($data);

        return back();
    }

    /** Pauses, or goes on from today: what was missed in between is not added. */
    public function status(Request $request, RecurringTransaction $recurring)
    {
        $this->authorizeOwner($recurring);
        $status = $request->validate(['status' => 'required|in:active,paused'])['status'];
        abort_if($recurring->status === 'completed', 422);

        if ($status === 'active' && $recurring->status === 'paused' && $recurring->next_occurrence->lt(today())) {
            $recurring->next_occurrence = $recurring->occurrenceAfter(today()->subDay());
            if ($recurring->end_date && $recurring->next_occurrence->gt($recurring->end_date)) {
                $status = 'completed';
            }
        }
        $recurring->status = $status;
        $recurring->save();

        return back();
    }

    public function add(Request $request, RecurringTransaction $recurring)
    {
        return $this->settle($request, $recurring, true);
    }

    public function skip(Request $request, RecurringTransaction $recurring)
    {
        return $this->settle($request, $recurring, false);
    }

    /** The transactions it made stay. */
    public function destroy(RecurringTransaction $recurring)
    {
        $this->authorizeOwner($recurring);
        $recurring->delete();

        return back();
    }

    private function settle(Request $request, RecurringTransaction $recurring, bool $add)
    {
        $this->authorizeOwner($recurring);
        $due = $request->validate(['due' => 'required|date_format:Y-m-d'])['due'];

        return $this->service->settle($recurring, $due, $add) ? back() : back()->with('error', 'This one was already added or skipped');
    }

    private function validated(Request $request, ?RecurringTransaction $recurring = null): array
    {
        $own = fn (string $table) => Rule::exists($table, 'id')->where('user_id', auth()->id());
        // One that waits for the user keeps its day, the others start today or later.
        $earliest = $recurring?->next_occurrence->min(today()) ?? today();

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:income,expense',
            'amount' => 'required|numeric|min:0.01|max:9999999999',
            'account_id' => ['required', $own('accounts')],
            'category_id' => ['required', $own('wallet_cats')->where('type', $request->input('type'))],
            'subcategory_id' => ['nullable', $own('wallet_sub_cats')->where('category_id', $request->input('category_id'))],
            'frequency' => 'required|in:daily,weekly,monthly,yearly',
            'frequency_interval' => 'required|integer|min:1|max:99',
            'next_occurrence' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.$earliest->toDateString(), 'before_or_equal:2100-01-01'],
            'end_date' => 'nullable|date_format:Y-m-d|after_or_equal:next_occurrence|before_or_equal:2100-01-01',
            'auto_create' => 'required|boolean',
            'note' => 'nullable|string|max:1000',
        ], [
            'name.required' => 'Enter a name',
            'amount.*' => 'Enter an amount above 0',
            'account_id.*' => 'Choose one of your accounts',
            'category_id.*' => 'Choose one of your categories',
            'subcategory_id.*' => 'This subcategory is not part of the category',
            'frequency_interval.*' => 'Enter a number from 1 to 99',
            'next_occurrence.after_or_equal' => 'Choose today or a later day',
            'end_date.after_or_equal' => "The last day can\u{2019}t be before the next one",
        ]);

        return $data + ['subcategory_id' => null, 'end_date' => null, 'note' => null];
    }

    private function authorizeOwner(RecurringTransaction $recurring): void
    {
        abort_unless($recurring->user_id === auth()->id(), 403);
    }
}
