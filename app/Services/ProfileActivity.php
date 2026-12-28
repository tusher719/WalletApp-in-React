<?php

namespace App\Services;

use App\Models\Record;
use Illuminate\Support\Carbon;

/** How many records someone added on each day of the last year, by the day they were typed in and not by their own date. */
class ProfileActivity
{
    public static function forUser(int $userId): array
    {
        $today = Carbon::today();
        $days = Record::where('user_id', $userId)
            ->where('created_at', '>=', $today->copy()->subDays(371))
            ->toBase()
            ->selectRaw('DATE(created_at) as day, COUNT(*) as total')
            ->groupBy('day')
            ->orderBy('day')
            ->pluck('total', 'day')
            ->map(fn ($total) => (int) $total);

        $longest = $run = 0;
        $previous = null;
        foreach ($days->keys() as $day) {
            $run = $previous && Carbon::parse($previous)->addDay()->toDateString() === $day ? $run + 1 : 1;
            $longest = max($longest, $run);
            $previous = $day;
        }

        // Today may still be coming, so a streak that ended yesterday is not broken yet.
        $current = in_array($previous, [$today->toDateString(), $today->copy()->subDay()->toDateString()], true) ? $run : 0;

        return [
            'days' => (object) $days->all(),
            'total' => $days->sum(),
            'active_days' => $days->count(),
            'current_streak' => $current,
            'longest_streak' => $longest,
        ];
    }
}
