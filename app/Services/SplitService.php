<?php

namespace App\Services;

use App\Models\SplitEvent;
use App\Models\TransactionHistory;
use Illuminate\Validation\ValidationException;

/** Who paid, who owes. Everything is counted in paisa, so that nothing is lost by rounding. */
class SplitService
{
    public const RELATIONS = ['members', 'expenses.shares', 'payments', 'record'];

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
