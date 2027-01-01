<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\SplitEvent;
use App\Models\SplitExpense;
use App\Models\SplitItem;
use App\Models\SplitMember;
use App\Models\SplitPayment;
use App\Models\WalletCat;
use App\Services\GoalService;
use App\Services\RecordService;
use App\Services\SplitService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/** Costs shared with friends. Nothing here touches an account, except the user's own share when it is added to Records. */
class SplitController extends Controller
{
    public function __construct(private SplitService $splits) {}

    public function index()
    {
        return Inertia::render('wallets/Split/Index', [
            'events' => SplitEvent::where('user_id', auth()->id())->with(SplitService::RELATIONS)->orderByDesc('event_date')->orderByDesc('id')->get()
                ->map(fn (SplitEvent $event) => $this->splits->format($event)),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validateEvent($request);

        $event = DB::transaction(function () use ($data) {
            $event = SplitEvent::create([...$data['event'], 'user_id' => auth()->id()]);
            if ($data['with_me']) {
                $event->members()->create(['name' => auth()->user()->name, 'is_me' => true]);
            }
            foreach ($data['friends'] as $friend) {
                $event->members()->create(['name' => $friend['name']]);
            }

            return $event;
        });

        return redirect()->route('split.show', $event);
    }

    public function show(SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $event->load([...SplitService::RELATIONS, 'expenses.items']);

        return Inertia::render('wallets/Split/Show', [
            'event' => $this->splits->format($event),
            'expenses' => $event->expenses->map(fn (SplitExpense $expense) => [
                'id' => $expense->id,
                'title' => $expense->title,
                'amount' => (float) $expense->amount,
                'date' => $expense->spent_on->toDateString(),
                'paid_by' => $expense->paid_by,
                'method' => $expense->method,
                'shares' => $expense->shares->map(fn ($share) => [
                    'member_id' => $share->split_member_id,
                    'amount' => (float) $share->amount,
                    'percent' => $share->percent === null ? null : (float) $share->percent,
                ]),
                'items' => $expense->items->map(fn (SplitItem $item) => [
                    'name' => $item->name,
                    'qty' => $item->qty === null ? null : (float) $item->qty,
                    'unit' => $item->unit,
                    'rate' => $item->rate === null ? null : (float) $item->rate,
                    'amount' => (float) $item->amount,
                    'is_cost' => $item->is_cost,
                ]),
            ]),
            'payments' => $event->payments->map(fn (SplitPayment $payment) => [
                'id' => $payment->id,
                'from' => $payment->from_id,
                'to' => $payment->to_id,
                'amount' => (float) $payment->amount,
                'date' => $payment->paid_on->toDateString(),
            ]),
            // To choose from when the event is edited, the ones seen last first.
            'known' => SplitMember::where('is_me', false)->whereIn('split_event_id', SplitEvent::where('user_id', auth()->id())->select('id'))
                ->latest('id')->pluck('name')->unique(fn ($name) => Str::lower($name))->values(),
            'accounts' => $this->accounts()->orderBy('name')->get(['id', 'name', 'icon', 'color']),
            'categories' => $this->categories()->orderBy('name')->get(['id', 'name', 'category_icon as icon', 'color']),
        ]);
    }

    public function update(Request $request, SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $data = $this->validateEvent($request);

        DB::transaction(function () use ($event, $data) {
            $this->lock($event);
            $event->update($data['event']);
            $friends = $event->members->where('is_me', false)->keyBy('id');
            $kept = collect($data['friends'])->pluck('id')->filter();

            $me = $event->members->firstWhere('is_me', true);
            $gone = $friends->except($kept->all())->values()->when($me && ! $data['with_me'], fn ($gone) => $gone->push($me));
            foreach ($gone as $friend) {
                $used = $event->expenses->contains(fn ($expense) => $expense->paid_by === $friend->id || $expense->shares->contains('split_member_id', $friend->id))
                    || $event->payments->contains(fn ($payment) => in_array($friend->id, [$payment->from_id, $payment->to_id], true));
                if ($used) {
                    throw ValidationException::withMessages(['friends' => ($friend->is_me ? 'You are' : "{$friend->name} is") . ' part of an expense or a payment. Change or delete that first.']);
                }
                $friend->delete();
            }
            if (! $me && $data['with_me']) {
                $event->members()->create(['name' => auth()->user()->name, 'is_me' => true]);
            }
            foreach ($data['friends'] as $friend) {
                if (empty($friend['id'])) {
                    $event->members()->create(['name' => $friend['name']]);
                } else {
                    $member = $friends->get($friend['id']) ?? throw ValidationException::withMessages(['friends' => 'One of these friends is gone. Reload the page and try again.']);
                    $member->update(['name' => $friend['name']]);
                }
            }
        });

        return back();
    }

    public function destroy(SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $event->delete();

        return redirect()->route('split.index');
    }

    public function storeExpense(Request $request, SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $this->saveExpense($request, $event, new SplitExpense(['split_event_id' => $event->id]));

        return back();
    }

    public function updateExpense(Request $request, SplitEvent $event, SplitExpense $expense)
    {
        $this->authorizeOwner($event);
        abort_unless($expense->split_event_id === $event->id, 404);
        $this->saveExpense($request, $event, $expense);

        return back();
    }

    public function destroyExpense(SplitEvent $event, SplitExpense $expense)
    {
        $this->authorizeOwner($event);
        abort_unless($expense->split_event_id === $event->id, 404);
        $expense->delete();

        return back();
    }

    public function storePayment(Request $request, SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $data = $request->validate([
            'from_id' => 'required|integer',
            'to_id' => 'required|integer|different:from_id',
            'amount' => 'required|numeric|min:0.01|max:9999999999',
            'paid_on' => 'required|date|before_or_equal:today',
        ]);

        DB::transaction(function () use ($event, $data) {
            // A second click finds the debt paid already.
            $this->lock($event);
            $balances = $this->splits->balances($event);
            $open = max(0, min(-($balances[$data['from_id']] ?? 0), $balances[$data['to_id']] ?? 0));
            if (SplitService::paisa($data['amount']) > $open) {
                throw ValidationException::withMessages(['amount' => $open ? 'Only ৳' . number_format($open / 100, 2) . ' is open between them' : 'Nothing is open between them any more']);
            }
            $event->payments()->create($data);
        });

        return back();
    }

    public function destroyPayment(SplitEvent $event, SplitPayment $payment)
    {
        $this->authorizeOwner($event);
        abort_unless($payment->split_event_id === $event->id, 404);
        $payment->delete();

        return back();
    }

    /**
     * Adds the user's own share to Records as one expense. Only when everyone is even: then it is exactly what left their pocket.
     * Once it is there, this brings its amount up to date.
     */
    public function storeRecord(Request $request, SplitEvent $event, RecordService $records)
    {
        $this->authorizeOwner($event);

        DB::transaction(function () use ($request, $event, $records) {
            $this->lock($event);
            $now = $this->splits->format($event);
            if (! $now['settled'] || $now['my_share'] <= 0) {
                throw ValidationException::withMessages(['record' => $now['settled'] ? 'You have no share in this' : 'Settle up first, then add your share']);
            }

            if ($event->record) {
                $records->updateRecord($event->record, [...$event->record->getAttributes(), 'amount' => $now['my_share']]);

                return;
            }

            $data = $request->validate([
                'account_id' => ['required', 'integer', Rule::in($this->accounts()->pluck('id'))],
                'category_id' => ['required', 'integer', Rule::in($this->categories()->pluck('id'))],
                'transaction_date' => 'required|date|before_or_equal:today',
            ]);
            $record = $records->createRecord([...$data, 'user_id' => $event->user_id, 'type' => 'expense', 'amount' => $now['my_share'],
                'transaction_time' => now()->format('H:i:s'), 'note' => "{$event->name} (my share)", 'status' => 'completed']);
            $event->update(['record_id' => $record->id]);
        });

        return back();
    }

    private function saveExpense(Request $request, SplitEvent $event, SplitExpense $expense): void
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0.01|max:9999999999',
            'spent_on' => 'required|date',
            'paid_by' => 'required|integer',
            'method' => 'required|in:equal,amount,percent',
            'shares' => 'required|array|min:1|max:100',
            'shares.*.member_id' => 'required|integer|distinct',
            // The amount or the percent. Not used when it is divided equally.
            'shares.*.value' => 'required_unless:method,equal|nullable|numeric|min:0.01|max:9999999999',
            // What was bought. Optional, but when it is there it has to come to the amount.
            'items' => 'nullable|array|max:200',
            'items.*.name' => 'required|string|max:255',
            'items.*.qty' => 'nullable|numeric|min:0|max:99999999',
            'items.*.unit' => 'nullable|string|max:20',
            'items.*.rate' => 'nullable|numeric|min:0|max:9999999999',
            'items.*.amount' => 'required|numeric|min:0.01|max:9999999999',
            'items.*.is_cost' => 'boolean',
        ], ['items.max' => 'A list can have 200 lines at most', 'items.*.name.required' => 'Give every line a name', 'items.*.amount.*' => 'Every line needs an amount above zero', 'shares.required' => 'Choose who it was for', 'shares.*.value.*' => 'Enter a number above zero for everyone who takes part']);

        $items = collect($data['items'] ?? []);
        if ($items->isNotEmpty() && $items->sum(fn ($item) => SplitService::paisa($item['amount'])) !== SplitService::paisa($data['amount'])) {
            throw ValidationException::withMessages(['items' => 'The list and the amount are not the same']);
        }

        DB::transaction(function () use ($event, $expense, $data, $items) {
            $this->lock($event);
            $values = collect($data['shares'])->mapWithKeys(fn ($share) => [(int) $share['member_id'] => round((float) ($share['value'] ?? 0), 2)])->all();
            $members = $event->members->pluck('id');
            if (! $members->contains((int) $data['paid_by']) || $members->intersect(array_keys($values))->count() !== count($values)) {
                throw ValidationException::withMessages(['shares' => 'One of these friends is gone. Reload the page and try again.']);
            }

            $sum = array_sum(array_map(SplitService::paisa(...), $values));
            if ($data['method'] === 'percent' && $sum !== 10000) {
                throw ValidationException::withMessages(['shares' => 'The percentages have to add up to 100']);
            }
            if ($data['method'] === 'amount' && $sum !== SplitService::paisa($data['amount'])) {
                throw ValidationException::withMessages(['shares' => 'The amounts have to add up to the total']);
            }

            $parts = match ($data['method']) {
                // In the order of the members, whatever order they were sent in.
                'equal' => SplitService::divideEqually((float) $data['amount'], $members->intersect(array_keys($values))->values()->all()),
                'percent' => GoalService::divide((float) $data['amount'], $values),
                'amount' => $values,
            };
            $expense->fill(collect($data)->except('shares', 'items')->all())->save();
            $expense->shares()->delete();
            foreach ($parts as $id => $amount) {
                $expense->shares()->create(['split_member_id' => $id, 'amount' => $amount, 'percent' => $data['method'] === 'percent' ? $values[$id] : null]);
            }
            $expense->items()->delete();
            $expense->items()->createMany($items->map(fn ($item) => ! empty($item['is_cost']) ? ['qty' => null, 'unit' => null, 'rate' => null] + $item : $item)->all());
        });
    }

    /** @return array{event: array, with_me: bool, friends: array<int, array{id?: int|null, name: string}>} */
    private function validateEvent(Request $request): array
    {
        // The user can keep the account for others without taking part. It still needs two people.
        $withMe = $request->boolean('with_me', true);
        $few = $withMe ? 'Add at least one friend' : 'Add at least two people';
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'event_date' => 'required|date',
            'icon' => 'nullable|string|max:255',
            'color' => ['nullable', 'regex:/^#[0-9a-f]{6}$/i'],
            'note' => 'nullable|string|max:1000',
            'friends' => ['required', 'array', 'min:' . ($withMe ? 1 : 2), 'max:50'],
            'friends.*.id' => 'nullable|integer|distinct',
            'friends.*.name' => 'required|string|max:100',
        ], ['friends.required' => $few, 'friends.min' => $few]);

        // Two people with one name could not be told apart.
        $names = collect($data['friends'])->pluck('name')->when($withMe, fn ($names) => $names->push(auth()->user()->name));
        $double = $names->first(fn ($name, $index) => $names->take($index)->contains(fn ($other) => Str::lower($other) === Str::lower($name)));
        if ($double !== null) {
            throw ValidationException::withMessages(['friends' => "{$double} is in the list twice. Add a letter to tell them apart."]);
        }

        return ['event' => collect($data)->except('friends')->all(), 'with_me' => $withMe, 'friends' => $data['friends']];
    }

    /** One change at a time for an event, with what is in the database now. Call it in a transaction. */
    private function lock(SplitEvent $event): void
    {
        SplitEvent::whereKey($event->id)->lockForUpdate()->first();
        $event->refresh()->load(SplitService::RELATIONS);
    }

    /** Events are in taka. */
    private function accounts()
    {
        return Account::where('user_id', auth()->id())->where('status', 'active')->where('currency', 'BDT');
    }

    private function categories()
    {
        return WalletCat::where('user_id', auth()->id())->where('status', 'active')->where('type', 'expense');
    }

    private function authorizeOwner(SplitEvent $event): void
    {
        abort_unless($event->user_id === auth()->id(), 403);
    }
}
