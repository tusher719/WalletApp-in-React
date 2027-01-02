<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\SplitEvent;
use App\Models\SplitExpense;
use App\Models\SplitPayment;
use App\Models\SplitSuggestion;
use App\Models\Transaction;
use App\Models\WalletCat;
use App\Services\ReceiptService;
use App\Services\RecordService;
use App\Services\SplitFriendService;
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
    public function __construct(private SplitService $splits, private ReceiptService $receipts, private SplitFriendService $friends) {}

    public function index()
    {
        return Inertia::render('wallets/Split/Index', [
            'events' => SplitEvent::where('user_id', auth()->id())->with(SplitService::RELATIONS)->orderByDesc('event_date')->orderByDesc('id')->get()
                ->map(fn (SplitEvent $event) => $this->splits->format($event)),
            'known' => $this->friends->known(auth()->id()),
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
                $event->members()->create(['name' => $friend['name'], 'split_friend_id' => $this->friends->named($event->user_id, $friend['name'])->id]);
            }

            return $event;
        });

        return redirect()->route('split.show', $event);
    }

    public function show(SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $event->load([...SplitService::RELATIONS, 'expenses.items', 'payments.loanEntry.transaction', 'suggestions']);

        return Inertia::render('wallets/Split/Show', [
            'event' => $this->splits->format($event),
            'expenses' => $event->expenses->map(fn (SplitExpense $expense) => [...$this->splits->formatExpense($expense), 'receipt' => $this->receipts->url('split.expenses.receipt', [$event->id, $expense->id], $expense->receipt_path)]),
            // Sent by guests, and waiting to be approved.
            'suggestions' => $event->suggestions->map(fn (SplitSuggestion $suggestion) => [...$this->splits->formatSuggestion($suggestion), 'receipt' => $this->receipts->url('split.suggestions.receipt', [$event->id, $suggestion->id], $suggestion->receipt_path)]),
            'guests' => ['url' => $event->guest_token ? route('split.guest', $event->guest_token) : null, 'can_add' => $event->guests_can_add],
            'payments' => $event->payments->map(fn (SplitPayment $payment) => [
                'id' => $payment->id,
                'from' => $payment->from_id,
                'to' => $payment->to_id,
                'amount' => (float) $payment->amount,
                'waived' => (float) $payment->waived,
                'date' => $payment->paid_on->toDateString(),
                // The name in Loans, when it was moved there.
                'loan' => $payment->loanEntry?->transaction->name,
                'via' => $payment->via_id,
                'expense' => $payment->split_expense_id,
            ]),
            'people' => $this->people()->orderBy('name')->get(['id', 'name']),
            // To choose from when the event is edited, the ones seen last first.
            'known' => $this->friends->known(auth()->id()),
            'accounts' => $this->accounts()->orderBy('name')->get(['id', 'name', 'icon', 'color']),
            'categories' => $this->categories()->orderBy('name')->get(['id', 'name', 'category_icon as icon', 'color']),
        ]);
    }

    public function update(Request $request, SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $data = $this->validateEvent($request);

        DB::transaction(function () use ($event, $data) {
            $this->splits->lock($event);
            $event->update($data['event']);
            $friends = $event->members->where('is_me', false)->keyBy('id');
            $kept = collect($data['friends'])->pluck('id')->filter();

            $me = $event->members->firstWhere('is_me', true);
            $gone = $friends->except($kept->all())->values()->when($me && ! $data['with_me'], fn ($gone) => $gone->push($me));
            foreach ($gone as $friend) {
                $used = $event->expenses->contains(fn ($expense) => $expense->paid_by === $friend->id || $expense->shares->contains('split_member_id', $friend->id))
                    || $event->payments->contains(fn ($payment) => in_array($friend->id, [$payment->from_id, $payment->to_id, $payment->via_id], true));
                // Someone who leaves would take an expense that waits away with them, or make it impossible to approve.
                $waits = $event->suggestions->contains(fn ($suggestion) => in_array($friend->id, [$suggestion->sent_by, (int) $suggestion->data['paid_by'], ...array_map(intval(...), array_column($suggestion->data['shares'], 'member_id'))], true));
                if ($waits) {
                    throw ValidationException::withMessages(['friends' => ($friend->is_me ? 'You are' : "{$friend->name} is") . ' part of an expense that waits for approval. Approve or reject that first.']);
                }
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
                    $event->members()->create(['name' => $friend['name'], 'split_friend_id' => $this->friends->named($event->user_id, $friend['name'])->id]);
                } else {
                    $member = $friends->get($friend['id']) ?? throw ValidationException::withMessages(['friends' => 'One of these friends is gone. Reload the page and try again.']);
                    $this->friends->rename($member, $friend['name'], $event->user_id);
                }
            }
        });

        return back();
    }

    public function destroy(SplitEvent $event)
    {
        $this->authorizeOwner($event);
        // The database deletes these with the event, without telling us.
        $photos = [...$event->expenses()->pluck('receipt_path'), ...$event->suggestions()->pluck('receipt_path')];
        $event->delete();
        $this->receipts->delete($photos);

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

    /** The photo of the bill. */
    public function expenseReceipt(SplitEvent $event, SplitExpense $expense)
    {
        $this->authorizeOwner($event);
        abort_unless($expense->split_event_id === $event->id, 404);

        return $this->receipts->response($expense->receipt_path);
    }

    public function suggestionReceipt(SplitEvent $event, SplitSuggestion $suggestion)
    {
        $this->authorizeOwner($event);
        abort_unless($suggestion->split_event_id === $event->id, 404);

        return $this->receipts->response($suggestion->receipt_path);
    }

    /** Turns the guest page on or off. A new link each time it is turned on, so that an old one can be taken out of use. */
    public function updateGuests(Request $request, SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $data = $request->validate(['on' => 'required|boolean', 'can_add' => 'required|boolean']);
        $event->update(['guest_token' => $data['on'] ? $event->guest_token ?? Str::random(40) : null, 'guests_can_add' => $data['on'] && $data['can_add']]);

        return back();
    }

    /** Makes an expense of what a guest sent, as it is or with the changes of the user. */
    public function approveSuggestion(Request $request, SplitEvent $event, SplitSuggestion $suggestion)
    {
        $this->authorizeOwner($event);
        abort_unless($suggestion->split_event_id === $event->id, 404);
        $request->validate(ReceiptService::RULES);
        $data = $this->splits->validateExpense($request->has('title') ? $request->all() : $suggestion->data);

        DB::transaction(function () use ($request, $event, $suggestion, $data) {
            $this->splits->lock($event);
            // A second click must not add it twice.
            if (! $event->suggestions()->whereKey($suggestion->id)->delete()) {
                throw ValidationException::withMessages(['title' => 'This one is answered already']);
            }
            // Its photo moves along, unless the user changed that too.
            $expense = (new SplitExpense(['split_event_id' => $event->id]))->forceFill(['receipt_path' => $suggestion->receipt_path]);
            $this->splits->saveExpense($event, $expense, $data);
            $this->receipts->change($expense, $request, $event->user_id);
        });

        return back();
    }

    public function destroySuggestion(SplitEvent $event, SplitSuggestion $suggestion)
    {
        $this->authorizeOwner($event);
        abort_unless($suggestion->split_event_id === $event->id, 404);
        $suggestion->delete();

        return back();
    }

    public function storePayment(Request $request, SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $data = $request->validate([
            'from_id' => 'required|integer',
            'to_id' => 'required|integer|different:from_id',
            // Nothing at all can be given, when all of it is forgiven.
            'amount' => 'required|numeric|min:0|max:9999999999',
            'waived' => 'nullable|numeric|min:0|max:9999999999',
            'paid_on' => 'required|date|before_or_equal:today',
            // Who only passed it on.
            'via_id' => 'nullable|integer|different:from_id|different:to_id',
            // Any amount between any two, not only what is open between them.
            'free' => 'boolean',
        ]);
        $free = $request->boolean('free');
        unset($data['free']);
        $data['waived'] ??= 0;
        if (SplitService::paisa($data['amount']) + SplitService::paisa($data['waived']) === 0) {
            throw ValidationException::withMessages(['amount' => 'Enter an amount above zero']);
        }

        DB::transaction(function () use ($event, $data, $free) {
            $this->splits->lock($event);
            if (collect([$data['from_id'], $data['to_id'], $data['via_id'] ?? null])->filter()->diff($event->members->pluck('id'))->isNotEmpty()) {
                throw ValidationException::withMessages(['from_id' => 'One of these friends is gone. Reload the page and try again.']);
            }
            // A second click finds the debt paid already. Only what is open can be forgiven.
            if (! $free || $data['waived'] > 0) {
                $this->checkOpen($event, $data);
            }
            $event->payments()->create($data);
        });

        return back();
    }

    /** Moves what is open between the user and friends to Loans. In Split it counts as settled then. */
    public function storeLoans(Request $request, SplitEvent $event)
    {
        $this->authorizeOwner($event);
        $data = $request->validate([
            'moves' => 'required|array|min:1|max:50',
            'moves.*.from_id' => 'required|integer',
            'moves.*.to_id' => 'required|integer',
            'moves.*.amount' => 'required|numeric|min:0.01|max:9999999999',
            // Without one, a new person is added to Loans.
            'moves.*.person_id' => ['nullable', 'integer', Rule::in($this->people()->pluck('id'))],
            'due_date' => 'nullable|date|after_or_equal:today',
        ], ['moves.required' => 'Enter at least one amount', 'moves.*.person_id.*' => 'This person is gone from Loans. Reload the page and try again.']);

        DB::transaction(function () use ($event, $data) {
            foreach ($data['moves'] as $move) {
                // Each one changes what is open for the next.
                $this->splits->lock($event);
                $me = $event->members->firstWhere('is_me', true)?->id;
                [$from, $to] = [(int) $move['from_id'], (int) $move['to_id']];
                $friend = $event->members->firstWhere('id', $from === $me ? $to : $from);
                if (! $me || ! in_array($me, [$from, $to], true) || ! $friend || $friend->id === $me) {
                    throw ValidationException::withMessages(['moves' => 'Only what is open between you and a friend can go to Loans']);
                }
                $this->checkOpen($event, $move);

                $person = empty($move['person_id']) ? Transaction::create(['user_id' => $event->user_id, 'name' => $friend->name]) : $this->people()->findOrFail($move['person_id']);
                // An inactive person would not count in the totals.
                $person->update(['status' => 'active'] + (empty($data['due_date']) ? [] : ['target_date' => $data['due_date']]));
                $entry = $person->histories()->create(['type' => $to === $me ? 'expense' : 'income', 'amount' => $move['amount'], 'date' => today()->toDateString(),
                    'payment_method' => 'other', 'status' => 'completed', 'note' => $event->name]);
                $event->payments()->create(['from_id' => $from, 'to_id' => $to, 'amount' => $move['amount'], 'paid_on' => today()->toDateString(), 'loan_entry_id' => $entry->id]);
            }
        });

        return back();
    }

    public function destroyPayment(SplitEvent $event, SplitPayment $payment)
    {
        $this->authorizeOwner($event);
        abort_unless($payment->split_event_id === $event->id, 404);
        DB::transaction(function () use ($payment) {
            if ($payment->loanEntry) {
                $this->splits->takeBack($payment->loanEntry);
            }
            $payment->delete();
        });

        return back();
    }

    /**
     * Adds the user's own share to Records as one expense, with what they forgave. Only when everyone is even: then it is exactly what left their pocket.
     * Once it is there, this brings its amount up to date.
     */
    public function storeRecord(Request $request, SplitEvent $event, RecordService $records)
    {
        $this->authorizeOwner($event);

        DB::transaction(function () use ($request, $event, $records) {
            $this->splits->lock($event);
            $now = $this->splits->format($event);
            if (! $now['settled'] || $now['my_cost'] <= 0) {
                throw ValidationException::withMessages(['record' => $now['settled'] ? 'This cost you nothing' : 'Settle up first, then add your share']);
            }

            if ($event->record) {
                $records->updateRecord($event->record, [...$event->record->getAttributes(), 'amount' => $now['my_cost']]);

                return;
            }

            $data = $request->validate([
                'account_id' => ['required', 'integer', Rule::in($this->accounts()->pluck('id'))],
                'category_id' => ['required', 'integer', Rule::in($this->categories()->pluck('id'))],
                'transaction_date' => 'required|date|before_or_equal:today',
            ]);
            $record = $records->createRecord([...$data, 'user_id' => $event->user_id, 'type' => 'expense', 'amount' => $now['my_cost'],
                'transaction_time' => now()->format('H:i:s'), 'note' => "{$event->name} (my share)", 'status' => 'completed']);
            $event->update(['record_id' => $record->id]);
        });

        return back();
    }

    private function saveExpense(Request $request, SplitEvent $event, SplitExpense $expense): void
    {
        $request->validate(ReceiptService::RULES);
        $data = $this->splits->validateExpense($request->all());
        DB::transaction(function () use ($request, $event, $expense, $data) {
            $this->splits->lock($event);
            $this->splits->saveExpense($event, $expense, $data);
            $this->receipts->change($expense, $request, $event->user_id);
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

    /** Nobody can give more than is open. */
    private function checkOpen(SplitEvent $event, array $payment): void
    {
        $open = $this->splits->open($event, (int) $payment['from_id'], (int) $payment['to_id']);
        if (SplitService::paisa($payment['amount']) + SplitService::paisa($payment['waived'] ?? 0) > $open) {
            throw ValidationException::withMessages(['amount' => $open ? 'Only ৳' . number_format($open / 100, 2) . ' is open between them' : 'Nothing is open between them any more']);
        }
    }

    /** The people in Loans. */
    private function people()
    {
        return Transaction::where('user_id', auth()->id());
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
