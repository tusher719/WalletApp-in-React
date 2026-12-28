<?php
// app/Models/WalletCat.php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WalletCat extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'category_slug',
        'type',
        'category_nature',
        'category_icon',
        'color',
        'status',
    ];

    protected $casts = [
        'type' => 'string',
        'category_nature' => 'string',
        'status' => 'string',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function subcategories(): HasMany
    {
        return $this->hasMany(WalletSubCat::class, 'category_id');
    }

    public function records(): HasMany
    {
        return $this->hasMany(Record::class, 'category_id');
    }

    public function templates(): HasMany
    {
        return $this->hasMany(RecordTemplate::class, 'category_id');
    }
}
