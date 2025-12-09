<?php
// app/Models/RecordTemplate.php
// VERSION: 2.0 - VERIFIED: All relationships present

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class RecordTemplate extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'icon',
        'color',
        'type',
        'default_amount',
        'account_id',
        'to_account_id',
        'category_id',
        'subcategory_id',
        'default_note',
        'payment_method',
        'status',
        'usage_count',
        'last_used_at',
        'is_favorite',
        'display_order',
    ];

    protected $casts = [
        'default_amount' => 'decimal:2',
        'usage_count' => 'integer',
        'is_favorite' => 'boolean',
        'display_order' => 'integer',
        'last_used_at' => 'datetime',
    ];

    // =============================================
    // RELATIONSHIPS
    // =============================================

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    public function toAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'to_account_id');
    }

    /**
     * ✅ ALIAS: For backward compatibility
     */
    public function to_account(): BelongsTo
    {
        return $this->toAccount();
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(WalletCat::class, 'category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(WalletSubCat::class, 'subcategory_id');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'record_template_tags', 'template_id', 'tag_id')
            ->withTimestamps();
    }

    // =============================================
    // SCOPES
    // =============================================

    public function scopeForUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeFavorites($query)
    {
        return $query->where('is_favorite', true);
    }

    public function scopeOrderedByUsage($query)
    {
        return $query->orderBy('usage_count', 'desc');
    }

    public function scopeOrderedByDisplay($query)
    {
        return $query->orderBy('display_order', 'asc');
    }

    // =============================================
    // METHODS
    // =============================================

    public function incrementUsage(): void
    {
        $this->increment('usage_count');
        $this->update(['last_used_at' => now()]);
    }

    public function toRecordData(): array
    {
        return [
            'type' => $this->type,
            'amount' => $this->default_amount,
            'account_id' => $this->account_id,
            'to_account_id' => $this->to_account_id,
            'category_id' => $this->category_id,
            'subcategory_id' => $this->subcategory_id,
            'note' => $this->default_note,
            'payment_method' => $this->payment_method,
            'status' => $this->status,
            'tags' => $this->tags->pluck('id')->toArray(),
        ];
    }
}
