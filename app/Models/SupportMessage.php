<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** A message from the Help window. Only the owner of the app reads them, see User::isOwner(). */
class SupportMessage extends Model
{
    protected $fillable = ['user_id', 'message'];

    protected $casts = ['read_at' => 'datetime'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
