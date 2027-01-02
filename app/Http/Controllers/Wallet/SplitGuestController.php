<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\SplitEvent;
use App\Services\ReceiptService;
use App\Services\SplitService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/** The page of an event for friends without an account. Who has the link can see it, so nothing private of the user may be sent here. */
class SplitGuestController extends Controller
{
    /** More can't wait for an answer at once. */
    private const MOST_WAITING = 50;

    public function __construct(private SplitService $splits, private ReceiptService $receipts) {}

    public function show(Request $request, string $token)
    {
        $event = $this->find($token);
        $event->load([...SplitService::RELATIONS, 'expenses.items', 'suggestions']);
        $shown = $this->splits->format($event);

        $response = Inertia::render('wallets/Split/Guest', [
            'token' => $event->guest_token,
            'canAdd' => $event->guests_can_add,
            'event' => [
                ...collect($shown)->only(['id', 'name', 'date', 'icon', 'color', 'total', 'transfers', 'settled'])->all(),
                // Nobody is "You" until the guest says who they are. The note, Loans and Records are the user's own.
                // A photo of a friend is private too, but a drawn picture is not.
                'members' => $shown['members']->map(fn ($member) => ['is_me' => false, 'friend' => null, 'photo' => $this->drawn($event, $member['id'])] + $member),
                'note' => null, 'my_share' => 0, 'my_cost' => 0, 'my_balance' => 0, 'in_loans' => 0, 'record' => null,
            ],
            'expenses' => $event->expenses->map(fn ($expense) => [...$this->splits->formatExpense($expense), 'receipt' => $this->receipts->url('split.guest.receipt', [$event->guest_token, 'expense', $expense->id], $expense->receipt_path)]),
            // What was forgiven is between those two: here it is only settled.
            'payments' => $event->payments->map(fn ($payment) => [
                'id' => $payment->id, 'from' => $payment->from_id, 'to' => $payment->to_id, 'date' => $payment->paid_on->toDateString(),
                'amount' => (SplitService::paisa($payment->amount) + SplitService::paisa($payment->waived)) / 100, 'waived' => 0,
                'loan' => $payment->loan_entry_id ? '' : null,
                'via' => $payment->via_id,
                'expense' => $payment->split_expense_id,
            ]),
            'suggestions' => $event->suggestions->map(fn ($suggestion) => [...$this->splits->formatSuggestion($suggestion), 'receipt' => $this->receipts->url('split.guest.receipt', [$event->guest_token, 'suggestion', $suggestion->id], $suggestion->receipt_path)]),
        ])->toResponse($request);
        // A link that is shared somewhere public must not end up in a search engine.
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow');

        return $response;
    }

    /** The drawn picture of someone in this event. */
    public function picture(string $token, int $id)
    {
        $friend = $this->find($token)->members()->findOrFail($id)->friend;
        abort_unless($friend?->photo_made, 404);

        return $this->receipts->response($friend->photo_path);
    }

    private function drawn(SplitEvent $event, int $id): ?string
    {
        $friend = $event->members->firstWhere('id', $id)->friend;

        return $friend?->photo_made ? $this->receipts->url('split.guest.picture', [$event->guest_token, $id], $friend->photo_path) : null;
    }

    /** The photo of a bill of this event. */
    public function receipt(string $token, string $kind, int $id)
    {
        $event = $this->find($token);
        $item = ($kind === 'expense' ? $event->expenses() : $event->suggestions())->findOrFail($id);

        return $this->receipts->response($item->receipt_path);
    }

    /** Sends an expense to the user, who has to approve it. */
    public function store(Request $request, string $token)
    {
        $event = $this->find($token);
        abort_unless($event->guests_can_add, 403);
        $request->validate(ReceiptService::RULES);
        // Only the user says who gave money to whom.
        $data = $this->splits->validateExpense($request->except('advances'));

        DB::transaction(function () use ($request, $event, $data) {
            $this->splits->lock($event);
            $sender = $event->members->firstWhere('id', $request->integer('sent_by')) ?? throw ValidationException::withMessages(['sent_by' => 'Choose who you are first']);
            if ($event->suggestions()->count() >= self::MOST_WAITING) {
                throw ValidationException::withMessages(['title' => 'Too many expenses are waiting already. Try again when some are approved.']);
            }
            $suggestion = $event->suggestions()->create(['sent_by' => $sender->id, 'data' => [...$data, 'parts' => $this->splits->divideExpense($event, $data)]]);
            $this->receipts->change($suggestion, $request, $event->user_id);
        });

        return redirect()->route('split.guest', $token);
    }

    private function find(string $token): SplitEvent
    {
        $event = SplitEvent::where('guest_token', $token)->firstOrFail();
        // The database does not tell capitals from small letters.
        abort_unless(hash_equals($event->guest_token, $token), 404);

        return $event;
    }
}
