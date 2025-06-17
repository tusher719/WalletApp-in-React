<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    //
    protected $fillable = [
        'user_id',
        'name',
        'target_amount',
        'saved_amount',
        'target_date',
        'current_date',
        'note',
        'slug',
        'icon',
        'color',
        'status',
        'colors_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function colors()
    {
        // return $this->belongsToMany(Color::class);
        return $this->belongsTo(Color::class, 'colors_id');
    }
}
