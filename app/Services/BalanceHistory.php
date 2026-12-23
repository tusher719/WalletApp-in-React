<?php

namespace App\Services;

use App\Models\Record;

/**
 * What accounts held at the end of past days.
 *
 * Balances are not stored per day, so they are worked out backwards from today's total
 * using the same rules as RecordService::updateAccountBalances(). Records dated in the
 * future have already changed the account balance, so they count as today.
 */
class BalanceHistory
{
    /**
     * @param  array<int>  $accountIds
     * @param  float  $total  what these accounts hold now
     * @param  array<string>  $dates  Y-m-d, in any order
     * @return array<string, float> the closing balance of each date
     */
    public static function closing(int $userId, array $accountIds, float $total, array $dates): array
    {
        if (! $dates) {
            return [];
        }

        $today = now()->toDateString();
        $counted = array_flip($accountIds);
        $changes = [];
        $records = Record::where('user_id', $userId)
            ->where('status', 'completed')
            ->where('transaction_date', '>=', min(min($dates), $today))
            ->toBase()
            ->get(['type', 'amount', 'transfer_fee', 'account_id', 'to_account_id', 'transaction_date']);

        foreach ($records as $record) {
            $amount = (float) $record->amount;
            $change = 0.0;
            if (isset($counted[$record->account_id])) {
                $change += $record->type === 'income' ? $amount : -($amount + (float) $record->transfer_fee);
            }
            if ($record->type === 'transfer' && isset($counted[$record->to_account_id])) {
                $change += $amount;
            }
            $date = min(substr($record->transaction_date, 0, 10), $today);
            $changes[$date] = ($changes[$date] ?? 0) + $change;
        }
        krsort($changes);

        // Walk from the newest date to the oldest, undoing every change made after it.
        $closing = [];
        rsort($dates);
        foreach ($dates as $date) {
            while ($changes && array_key_first($changes) > $date) {
                $total -= array_shift($changes);
            }
            $closing[$date] = round($total, 2);
        }

        return $closing;
    }
}
