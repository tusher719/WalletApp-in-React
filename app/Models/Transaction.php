<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Transaction extends Model
{
    protected $fillable = [
        'name',
        'icon',
        'color_id',
        'status',
        'target_amount',
        'saved_amount',
        'target_date',
        'current_date',
        'note',
        'user_id',
    ];
    // grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function color(): BelongsTo
    {
        return $this->belongsTo(Color::class, 'color_id');
    }

    public function histories(): HasMany
{
    return $this->hasMany(TransactionHistory::class);
}
}
