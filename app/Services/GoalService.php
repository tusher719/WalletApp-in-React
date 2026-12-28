<?php

namespace App\Services;

use App\Models\Goal;
use Illuminate\Support\Carbon;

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
        $target = (float) $goal->target;
        $saved = round((float) $goal->entries->sum('amount'), 2);
        $remaining = round(max(0, $target - $saved), 2);
        $reached = $goal->status === 'reached' || $remaining <= 0;

        // Today still counts as a day to save on.
        $daysLeft = $goal->target_date ? (int) $today->diffInDays($goal->target_date, false) + 1 : null;
        $perDay = $this->pace($goal, $today);
        $days = $perDay > 0 ? (int) ceil($remaining / $perDay) : null;
        $forecast = ! $reached && $days !== null && $days <= self::FORECAST_MAX_DAYS ? $today->copy()->addDays($days) : null;

        return [
            'id' => $goal->id,
            'name' => $goal->name,
            'icon' => $goal->icon,
            'color' => $goal->color,
            'note' => $goal->note,
            'status' => $goal->status,
            'target' => $target,
            'saved' => $saved,
            'remaining' => $remaining,
            'percentage' => $target > 0 ? round($saved / $target * 100, 1) : 0,
            'target_date' => $goal->target_date?->toDateString(),
            'days_left' => $daysLeft,
            // What to put aside from now on to be there in time.
            'per_day' => ! $reached && $daysLeft > 0 ? round($remaining / $daysLeft, 2) : null,
            // Saved in 30 days lately; null while there is too little to go by.
            'pace' => $perDay === null ? null : round($perDay * 30, 2),
            'forecast' => $forecast?->toDateString(),
            'state' => match (true) {
                $reached => 'reached',
                $goal->status === 'paused' => 'paused',
                $daysLeft !== null && $daysLeft <= 0 => 'late',
                $goal->target_date && $perDay !== null && (! $forecast || $forecast->gt($goal->target_date)) => 'behind',
                default => 'ok',
            },
        ];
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
