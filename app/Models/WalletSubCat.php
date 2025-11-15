<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WalletSubCat extends Model
{
    protected $fillable = [
        'category_id',
        'user_id',
        'name',
        'subcat_slug',
        'nature',
        'subcat_icon',
        'color',
        'status',
    ];

    protected $casts = [
        'nature' => 'string',
        'status' => 'string',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(WalletCat::class, 'category_id');
    }

    // ✅ FIX: Changed from transactions() to records()
    public function records(): HasMany
    {
        return $this->hasMany(Record::class, 'subcategory_id');
    }

    // ✅ Scope: Only active subcategories
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    // ✅ Scope: Filter by category
    public function scopeByCategory($query, $categoryId)
    {
        return $query->where('category_id', $categoryId);
    }
}
