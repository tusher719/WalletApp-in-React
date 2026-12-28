<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Something to save for. What is saved is counted here only, it does not change the balance of an account. */
class Goal extends Model
{
    protected $fillable = ['user_id', 'name', 'target', 'target_date', 'icon', 'color', 'note', 'status'];

    protected $casts = [
        'target' => 'decimal:2',
        'target_date' => 'date',
    ];

    public function entries(): HasMany
    {
        return $this->hasMany(GoalEntry::class);
    }
}
