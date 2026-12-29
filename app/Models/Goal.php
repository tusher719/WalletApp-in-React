<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Something to save for. What is saved stays in the balance of its account, but is not free there any more. */
class Goal extends Model
{
    protected $fillable = ['user_id', 'name', 'target', 'share', 'target_date', 'icon', 'color', 'note', 'status'];

    protected $casts = [
        'target' => 'decimal:2',
        'share' => 'decimal:2',
        'target_date' => 'date',
    ];

    public function entries(): HasMany
    {
        return $this->hasMany(GoalEntry::class);
    }
}
