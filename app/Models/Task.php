<?php
// app/Models/Task.php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
// use Illuminate\Database\Eloquent\Relations\BelongsToMany; // ✅ Commented out

class Task extends Model
{
    protected $fillable = [
        'title',
        'description',
        'due_date',
        'is_completed',
        'task_list_id',
        'priority',
        'is_starred',
        'reminder_at',
    ];

    protected $casts = [
        'is_completed' => 'boolean',
        'is_starred' => 'boolean',
        'due_date' => 'date',
        'reminder_at' => 'datetime',
    ];

    public function taskList(): BelongsTo
    {
        return $this->belongsTo(TaskList::class, 'task_list_id');
    }

    public function scopeOverdue(Builder $query): void
    {
        $query->where('is_completed', false)->whereDate('due_date', '<', today());
    }

    /** What to do first: open tasks, then starred, then by priority and by due date. */
    public function scopeInOrder(Builder $query): void
    {
        $query->orderBy('is_completed')
            ->orderByDesc('is_starred')
            ->orderByRaw("CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END")
            ->orderByRaw('due_date IS NULL')
            ->orderBy('due_date')
            ->orderByDesc('id');
    }

    // ✅ TAGS RELATIONSHIP - TEMPORARILY DISABLED
    // TODO: Enable this when task_tag table is created
    /*
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(
            Tag::class,
            'task_tag',
            'task_id',
            'tag_id'
        )->withTimestamps();
    }
    */
}
