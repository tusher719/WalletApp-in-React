<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    //
    protected $fillable = [
        'title',
        'description',
        'due_date',
        'is_completed',
        'task_list_id',
    ];

    public function tasklist(): BelongsTo
    {
        return $this->belongsTo(TaskList::class, 'task_list_id');
    }
    
}
