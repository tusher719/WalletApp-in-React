<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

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

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function transactions()
    {
        return $this->belongsToMany(Transaction::class, 'transaction_tag', 'tag_id', 'transaction_id');
    }

    public function tasks()
    {
        return $this->belongsToMany(Task::class, 'task_tag')->withTimestamps();
    }
}
