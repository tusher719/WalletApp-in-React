<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Someone who takes part in an event. Friends are only a name; `is_me` is the user. */
class SplitMember extends Model
{
    protected $fillable = ['split_event_id', 'name', 'is_me'];

    protected $casts = ['is_me' => 'boolean'];
}
