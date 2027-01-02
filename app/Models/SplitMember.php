<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Someone who takes part in an event: a friend, or the user when `is_me`. */
class SplitMember extends Model
{
    protected $fillable = ['split_event_id', 'name', 'is_me', 'split_friend_id'];

    protected $casts = ['is_me' => 'boolean'];

    public function friend(): BelongsTo
    {
        return $this->belongsTo(SplitFriend::class, 'split_friend_id');
    }
}
