<?php

namespace App\Services;

use App\Models\Account;
use App\Models\Goal;
use App\Models\GoalEntry;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class GoalService
{
    /** A pace needs some time behind it, and old months say little about now. */
    private const PACE_MIN_DAYS = 14;

    private const PACE_MAX_DAYS = 90;

    /** Dates further away than this are not a useful answer. */
    private const FORECAST_MAX_DAYS = 365 * 50;

    /** Load the `entries` of the goal first. */
    public function format(Goal $goal, ?Carbon $now = null): array
    {
        $today = ($now ?? now())->copy()->startOfDay();
        $target = $goal->target === null ? null : (float) $goal->target;
        $saved = round((float) $goal->entries->sum('amount'), 2);
        $remaining = $target === null ? null : round(max(0, $target - $saved), 2);
        $reached = $goal->status === 'reached' || ($target !== null && $remaining <= 0);

        // Today still counts as a day to save on.
        $daysLeft = $goal->target_date ? (int) $today->diffInDays($goal->target_date, false) + 1 : null;
        $perDay = $this->pace($goal, $today);
        $days = $target !== null && $perDay > 0 ? (int) ceil($remaining / $perDay) : null;
        $forecast = ! $reached && $days !== null && $days <= self::FORECAST_MAX_DAYS ? $today->copy()->addDays($days) : null;

        return [
            'id' => $goal->id,
            'name' => $goal->name,
            'icon' => $goal->icon,
            'color' => $goal->color,
            'note' => $goal->note,
            'status' => $goal->status,
            'target' => $target,
            'share' => (float) $goal->share,
            'saved' => $saved,
            // Where it lies. No account for money from before savings had one, or whose account is deleted.
            'held' => $goal->entries->groupBy(fn ($entry) => (int) $entry->account_id)
                ->map(fn ($entries, $id) => ['account_id' => $id ?: null, 'amount' => round((float) $entries->sum('amount'), 2)])
                ->filter(fn ($held) => $held['amount'] > 0)->values(),
            'remaining' => $remaining,
            'percentage' => $target > 0 ? round($saved / $target * 100, 1) : 0,
            'target_date' => $goal->target_date?->toDateString(),
            'days_left' => $daysLeft,
            // What to put aside from now on to be there in time.
            'per_day' => $target !== null && ! $reached && $daysLeft > 0 ? round($remaining / $daysLeft, 2) : null,
            // Saved in 30 days lately; null while there is too little to go by.
            'pace' => $perDay === null ? null : round($perDay * 30, 2),
            'forecast' => $forecast?->toDateString(),
            'state' => match (true) {
                $reached => 'reached',
                $goal->status === 'paused' => 'paused',
                // Nothing to be late for.
                $target === null => 'open',
                $daysLeft !== null && $daysLeft <= 0 => 'late',
                $goal->target_date && $perDay !== null && (! $forecast || $forecast->gt($goal->target_date)) => 'behind',
                default => 'ok',
            },
        ];
    }

    /** What all goals hold in each account, by account id. */
    public static function held(int $userId): Collection
    {
        return GoalEntry::whereNotNull('account_id')->whereRelation('goal', 'user_id', $userId)
            ->groupBy('account_id')->selectRaw('account_id, SUM(amount) as held')->pluck('held', 'account_id')
            ->map(fn ($held) => round((float) $held, 2));
    }

    /** The accounts that savings can lie in, with what is free there. Goals are in taka. */
    public static function accounts(int $userId): Collection
    {
        $held = self::held($userId);

        return Account::where('user_id', $userId)->where('currency', 'BDT')->orderBy('name')->get()->map(fn (Account $account) => [
            ...$account->only(['id', 'name', 'icon', 'color']),
            'active' => $account->status === 'active',
            'free' => round((float) $account->amount - $held->get($account->id, 0), 2),
        ]);
    }

    /**
     * Divides an amount by percent, to the paisa. What rounding leaves over goes to the largest shares, one paisa each.
     *
     * @param  array<int, float>  $shares  percent by goal id, together 100
     * @return array<int, float>
     */
    public static function divide(float $amount, array $shares): array
    {
        $total = (int) round($amount * 100);
        $parts = array_map(fn ($share) => intdiv($total * (int) round($share * 100), 10000), $shares);
        $left = $total - array_sum($parts);

        arsort($shares);
        foreach (array_slice(array_keys($shares), 0, $left) as $id) {
            $parts[$id]++;
        }

        return array_map(fn (int $part) => $part / 100, $parts);
    }

    /** Saved per day over the last months. What was already there on the first day is not saved at a pace, so it is left out. */
    private function pace(Goal $goal, Carbon $today): ?float
    {
        $first = $goal->entries->min('entry_date');
        if (! $first || $first->diffInDays($today) < self::PACE_MIN_DAYS) {
            return null;
        }
        $from = $first->copy()->max($today->copy()->subDays(self::PACE_MAX_DAYS));
        $saved = $goal->entries->filter(fn ($entry) => $entry->entry_date->gt($from))->sum('amount');

        return (float) $saved / $from->diffInDays($today);
    }
}
