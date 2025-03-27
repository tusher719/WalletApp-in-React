<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WalletCat extends Model
{
    protected $fillable = [
        'name',
        'category_slug',
        'category_nature',
        'category_icon',
        'color',
        'status',
        'user_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
