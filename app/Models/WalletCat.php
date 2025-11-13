<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WalletCat extends Model
{
    use HasFactory;
// ✅ Table name
protected $table = 'wallet_cats';

// ✅ CRITICAL: Add all fields to fillable
protected $fillable = [
    'name',
    'category_slug',
    'category_icon',
    'color',
    'category_nature',
    'status',
    'user_id',
];

// ✅ Remove $guarded if it exists
// protected $guarded = [];

// ✅ Casts
protected $casts = [
    'user_id' => 'integer',
];

/**
 * Relationships
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class);
}

public function subcategories(): HasMany
{
    return $this->hasMany(WalletSubCat::class, 'category_id');
}
}
