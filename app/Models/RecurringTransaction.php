<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * An income or expense that comes back, such as rent.
 *
 * `start_date` is the day the others are counted from, `next_occurrence` the first one that is not added yet.
 * `auto_create`: the app adds it on the day. Otherwise it waits until the user adds or skips it.
 */
class RecurringTransaction extends Model
{
    protected $fillable = [
        'user_id', 'account_id', 'category_id', 'subcategory_id', 'name', 'type', 'amount', 'frequency', 'frequency_interval',
        'start_date', 'end_date', 'next_occurrence', 'last_occurrence', 'note', 'auto_create', 'status',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'frequency_interval' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
        'next_occurrence' => 'date',
        'last_occurrence' => 'date',
        'auto_create' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(WalletCat::class, 'category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(WalletSubCat::class, 'subcategory_id');
    }

    /**
     * The first day after `$date`. Always counted from the first day, so that
     * a payment on the 31st is on the 28th in February and on the 31st again in March.
     */
    public function occurrenceAfter(CarbonInterface $date): Carbon
    {
        $first = Carbon::parse($this->start_date->toDateString());
        $date = Carbon::parse($date->toDateString());
        $every = max(1, $this->frequency_interval);
        $on = fn (int $times) => match ($this->frequency) {
            'daily' => $first->copy()->addDays($times * $every),
            'weekly' => $first->copy()->addWeeks($times * $every),
            'yearly' => $first->copy()->addYearsNoOverflow($times * $every),
            default => $first->copy()->addMonthsNoOverflow($times * $every),
        };

        $days = ['daily' => 1, 'weekly' => 7, 'yearly' => 366][$this->frequency] ?? 31;
        $times = max(0, (int) floor($first->diffInDays($date) / ($days * $every)));
        while ($on($times)->lte($date)) {
            $times++;
        }

        return $on($times);
    }
}
