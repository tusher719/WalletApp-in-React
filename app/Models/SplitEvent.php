<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Something done with friends, whose costs are divided. */
class SplitEvent extends Model
{
    protected $fillable = ['user_id', 'name', 'event_date', 'icon', 'color', 'note', 'record_id', 'guest_token', 'guests_can_add'];

    protected $casts = ['event_date' => 'date', 'guests_can_add' => 'boolean'];

    public function members(): HasMany
    {
        return $this->hasMany(SplitMember::class)->orderByDesc('is_me')->orderBy('id');
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(SplitExpense::class)->orderByDesc('spent_on')->orderByDesc('id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(SplitPayment::class)->orderByDesc('paid_on')->orderByDesc('id');
    }

    /** Sent by guests and waiting to be approved, the oldest first. */
    public function suggestions(): HasMany
    {
        return $this->hasMany(SplitSuggestion::class)->orderBy('id');
    }

    /** Null again when the record is deleted, so that it can be added once more. */
    public function record(): BelongsTo
    {
        return $this->belongsTo(Record::class);
    }
}
