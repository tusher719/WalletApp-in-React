<?php
// app/Models/Tag.php
// VERSION: 2.0 - ADDED: templates() relationship

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Tag extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'icon',
        'color',
        'status',
        'user_id',
    ];

    protected $casts = [
        'status' => 'string',
    ];

    // ✅ Relationship: Tag belongs to User
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ✅ Relationship: Tag belongs to many Transactions
    public function transactions(): BelongsToMany
    {
        return $this->belongsToMany(
            Transaction::class,
            'transaction_tag',
            'tag_id',
            'transaction_id'
        )->withTimestamps();
    }

    // ✅ Relationship: Tag belongs to many Tasks
    public function tasks(): BelongsToMany
    {
        return $this->belongsToMany(
            Task::class,
            'task_tag',
            'tag_id',
            'task_id'
        )->withTimestamps();
    }

    // ✅ Relationship: Tag belongs to many Records
    public function records(): BelongsToMany
    {
        return $this->belongsToMany(
            Record::class,
            'record_tag',
            'tag_id',
            'record_id'
        )->withTimestamps();
    }

    // ✅ NEW: Relationship: Tag belongs to many Record Templates
    public function templates(): BelongsToMany
    {
        return $this->belongsToMany(
            RecordTemplate::class,
            'record_template_tags',
            'tag_id',
            'template_id'
        )->withTimestamps();
    }

    // ✅ Scope: Only active tags
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    // ✅ Scope: Only user's tags
    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    // ✅ Check if tag belongs to user
    public function belongsToUser($userId): bool
    {
        return $this->user_id == $userId;
    }
}
