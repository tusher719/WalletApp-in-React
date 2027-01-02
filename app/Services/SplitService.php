<?php

namespace App\Services;

use App\Models\SplitEvent;
use App\Models\SplitExpense;
use App\Models\SplitSuggestion;
use App\Models\TransactionHistory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/** Who paid, who owes. Everything is counted in paisa, so that nothing is lost by rounding. */
class SplitService
{
    public const RELATIONS = ['members.friend', 'expenses.shares', 'payments', 'record'];

    /** Load RELATIONS first. */
    public function format(SplitEvent $event): array
    {
        $balances = $this->balances($event);
        $paid = $event->expenses->groupBy('paid_by')->map(fn ($expenses) => $expenses->sum(fn ($expense) => self::paisa($expense->amount)));
        $shares = $event->expenses->flatMap->shares->groupBy('split_member_id')->map(fn ($shares) => $shares->sum(fn ($share) => self::paisa($share->amount)));
        // Null when the user only keeps the account for others.
        $me = $event->members->firstWhere('is_me', true);
        $transfers = $this->transfers($balances);
        $waived = fn (string $side) => $me ? $event->payments->where($side, $me->id)->sum(fn ($payment) => self::paisa($payment->waived)) : 0;

        return [
            'id' => $event->id,
            'name' => $event->name,
            'date' => $event->event_date->toDateString(),
            'icon' => $event->icon,
            'color' => $event->color,
            'note' => $event->note,
            'total' => $paid->sum() / 100,
            'members' => $event->members->map(fn ($member) => [
                'id' => $member->id,
                'name' => $member->name,
                'is_me' => $member->is_me,
                'friend' => $member->split_friend_id,
                'photo' => $member->friend?->photo_path ? route('split.friends.photo', [$member->friend->id, 'v' => substr(md5($member->friend->photo_path), 0, 8)], false) : null,
                'paid' => $paid->get($member->id, 0) / 100,
                'share' => $shares->get($member->id, 0) / 100,
                // Above zero: still gets this much. Below zero: still owes it.
                'balance' => $balances[$member->id] / 100,
            ])->values(),
            'my_share' => $shares->get($me?->id, 0) / 100,
            // What really left the user's pocket: with what they forgave, without what they were forgiven.
            'my_cost' => ($shares->get($me?->id, 0) + $waived('to_id') - $waived('from_id')) / 100,
            'my_balance' => ($me ? $balances[$me->id] : 0) / 100,
            'transfers' => array_map(fn ($transfer) => [...$transfer, 'amount' => $transfer['amount'] / 100], $transfers),
            'settled' => $event->expenses->isNotEmpty() && ! $transfers,
            // What was moved to Loans instead of paid.
            'in_loans' => $event->payments->whereNotNull('loan_entry_id')->sum(fn ($payment) => self::paisa($payment->amount)) / 100,
            'record' => $event->record ? ['id' => $event->record->id, 'amount' => (float) $event->record->amount] : null,
        ];
    }

    public function formatExpense(SplitExpense $expense): array
    {
        return [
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
            'items' => $expense->items->map(fn ($item) => [
                'name' => $item->name,
                'qty' => $item->qty === null ? null : (float) $item->qty,
                'unit' => $item->unit,
                'rate' => $item->rate === null ? null : (float) $item->rate,
                'amount' => (float) $item->amount,
                'is_cost' => $item->is_cost,
            ]),
        ];
    }

    /** Looks like an expense, with who sent it. */
    public function formatSuggestion(SplitSuggestion $suggestion): array
    {
        $data = $suggestion->data;

        return [
            'id' => $suggestion->id,
            'sent_by' => $suggestion->sent_by,
            'sent_on' => $suggestion->created_at->toDateString(),
            'title' => $data['title'],
            'amount' => (float) $data['amount'],
            'date' => Carbon::parse($data['spent_on'])->toDateString(),
            'paid_by' => (int) $data['paid_by'],
            'method' => $data['method'],
            'shares' => $data['parts'],
            'items' => array_map(fn ($item) => [
                'name' => $item['name'],
                'qty' => isset($item['qty']) ? (float) $item['qty'] : null,
                'unit' => $item['unit'] ?? null,
                'rate' => isset($item['rate']) ? (float) $item['rate'] : null,
                'amount' => (float) $item['amount'],
                'is_cost' => (bool) ($item['is_cost'] ?? false),
            ], $data['items'] ?? []),
        ];
    }

    /** One change at a time for an event, with what is in the database now. Call it in a transaction. */
    public function lock(SplitEvent $event): void
    {
        SplitEvent::whereKey($event->id)->lockForUpdate()->first();
        $event->refresh()->load(SplitService::RELATIONS);
    }

    public function validateExpense(array $input): array
    {
        $data = Validator::make($input, [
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
            // What others gave the one who paid, for this. Left out, it stays as it is.
            'advances' => 'nullable|array|max:100',
            'advances.*.member_id' => 'required|integer|distinct',
            'advances.*.amount' => 'required|numeric|min:0.01|max:9999999999',
        ], ['items.max' => 'A list can have 200 lines at most', 'items.*.name.required' => 'Give every line a name', 'items.*.amount.*' => 'Every line needs an amount above zero', 'shares.required' => 'Choose who it was for', 'shares.*.value.*' => 'Enter a number above zero for everyone who takes part'])->validate();

        $items = collect($data['items'] ?? []);
        if ($items->isNotEmpty() && $items->sum(fn ($item) => SplitService::paisa($item['amount'])) !== SplitService::paisa($data['amount'])) {
            throw ValidationException::withMessages(['items' => 'The list and the amount are not the same']);
        }

        return $data;
    }

    /**
     * What each one's part comes to. Fails when it doesn't add up. Lock the event first.
     *
     * @return array<int, array{member_id: int, amount: float, percent: float|null}>
     */
    public function divideExpense(SplitEvent $event, array $data): array
    {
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

        return array_map(fn ($id, $amount) => ['member_id' => $id, 'amount' => $amount, 'percent' => $data['method'] === 'percent' ? $values[$id] : null], array_keys($parts), $parts);
    }

    /** Lock the event first. */
    public function saveExpense(SplitEvent $event, SplitExpense $expense, array $data): void
    {
        $parts = $this->divideExpense($event, $data);
        $items = collect($data['items'] ?? []);
        $advances = collect(array_key_exists('advances', $data) ? $data['advances']
            : $expense->advances()->get()->map(fn ($payment) => ['member_id' => $payment->from_id, 'amount' => $payment->amount]))
            // Who paid it all can't have given a part to themselves.
            ->reject(fn ($advance) => (int) $advance['member_id'] === (int) $data['paid_by']);
        if ($advances->pluck('member_id')->diff($event->members->pluck('id'))->isNotEmpty()) {
            throw ValidationException::withMessages(['advances' => 'One of these friends is gone. Reload the page and try again.']);
        }
        if ($advances->sum(fn ($advance) => self::paisa($advance['amount'])) > self::paisa($data['amount'])) {
            throw ValidationException::withMessages(['advances' => 'Others gave more for it than it cost']);
        }

        $expense->fill(collect($data)->except('shares', 'items', 'advances')->all())->save();
        $expense->advances()->delete();
        $expense->advances()->createMany($advances->map(fn ($advance) => ['split_event_id' => $event->id, 'from_id' => $advance['member_id'], 'to_id' => $data['paid_by'], 'amount' => $advance['amount'], 'paid_on' => $data['spent_on']])->all());
        $expense->shares()->delete();
        $expense->shares()->createMany(array_map(fn ($part) => ['split_member_id' => $part['member_id']] + $part, $parts));
        $expense->items()->delete();
        $expense->items()->createMany($items->map(fn ($item) => ! empty($item['is_cost']) ? ['qty' => null, 'unit' => null, 'rate' => null] + $item : $item)->all());
    }

    /** What each member still gets, or owes when it is below zero, in paisa by member id. */
    public function balances(SplitEvent $event): array
    {
        $balances = $event->members->mapWithKeys(fn ($member) => [$member->id => 0])->all();
        foreach ($event->expenses as $expense) {
            $balances[$expense->paid_by] += self::paisa($expense->amount);
            foreach ($expense->shares as $share) {
                $balances[$share->split_member_id] -= self::paisa($share->amount);
            }
        }
        foreach ($event->payments as $payment) {
            $settled = self::paisa($payment->amount) + self::paisa($payment->waived);
            $balances[$payment->from_id] += $settled;
            $balances[$payment->to_id] -= $settled;
        }

        return $balances;
    }

    /** The most one member can still give another, in paisa. */
    public function open(SplitEvent $event, int $from, int $to): int
    {
        $balances = $this->balances($event);

        return max(0, min(-($balances[$from] ?? 0), $balances[$to] ?? 0));
    }

    /** Takes a debt back from Loans. Its payment goes with it, so it is open in Split again. Not once it is paid back there. */
    public function takeBack(TransactionHistory $entry): void
    {
        $lent = $entry->type === 'expense';
        $entries = $entry->transaction->histories()->where('status', 'completed')->with('splitPayment')->get();
        $balance = $entries->sum(fn ($other) => self::paisa($other->amount) * ($other->type === 'expense' ? 1 : -1)) * ($lent ? 1 : -1);
        $paidBack = $entries->contains(fn ($other) => $other->id > $entry->id && ($other->type === 'expense') !== $lent && ! $other->splitPayment);
        if ($paidBack && $balance < self::paisa($entry->amount)) {
            throw ValidationException::withMessages(['loan' => "Some of this is paid back already. Delete that entry of {$entry->transaction->name} in Loans first."]);
        }
        $entry->delete();
    }

    /**
     * Who gives whom how much to be even. The one who owes most pays the one who gets most,
     * so there is always at least one payment less than there are people.
     *
     * @param  array<int, int>  $balances
     * @return array<int, array{from: int, to: int, amount: int}>
     */
    public function transfers(array $balances): array
    {
        $transfers = [];
        while (array_filter($balances)) {
            $to = array_search(max($balances), $balances, true);
            $from = array_search(min($balances), $balances, true);
            $amount = min($balances[$to], -$balances[$from]);
            if ($amount <= 0) {
                break;
            }
            $transfers[] = ['from' => $from, 'to' => $to, 'amount' => $amount];
            $balances[$to] -= $amount;
            $balances[$from] += $amount;
        }

        return $transfers;
    }

    /**
     * The same amount for everyone. What can't be divided goes to the first ones, one paisa each.
     * The same rounding as divideEqually() in split.tsx.
     *
     * @param  int[]  $ids
     * @return array<int, float>
     */
    public static function divideEqually(float $amount, array $ids): array
    {
        $total = self::paisa($amount);
        $each = intdiv($total, count($ids));
        $left = $total - $each * count($ids);
        $parts = [];
        foreach (array_values($ids) as $index => $id) {
            $parts[$id] = ($each + ($index < $left ? 1 : 0)) / 100;
        }

        return $parts;
    }

    public static function paisa(float|string $amount): int
    {
        return (int) round((float) $amount * 100);
    }
}
