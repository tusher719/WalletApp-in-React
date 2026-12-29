<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Money added to a goal, or taken out of it when the amount is below zero. */
class GoalEntry extends Model
{
    protected $fillable = ['goal_id', 'account_id', 'split_id', 'amount', 'entry_date', 'note'];

    protected $casts = [
        'amount' => 'decimal:2',
        'entry_date' => 'date',
    ];

    public function goal(): BelongsTo
    {
        return $this->belongsTo(Goal::class);
    }
}
