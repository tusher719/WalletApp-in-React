<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Budget extends Model
{
    protected $fillable = [
        'user_id',
        'category_id',
        'subcategory_id',
        'name',
        'amount',
        'period',
        'start_date',
        'end_date',
        'spent',
        'alert_enabled',
        'alert_threshold',
        'status',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'spent' => 'decimal:2',
        'start_date' => 'date',
        'end_date' => 'date',
        'alert_enabled' => 'boolean',
        'alert_threshold' => 'integer',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(WalletCat::class, 'category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(WalletSubCat::class, 'subcategory_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeCurrentPeriod($query)
    {
        return $query->whereDate('start_date', '<=', now())
                    ->where(function($q) {
                        $q->whereNull('end_date')
                            ->orWhereDate('end_date', '>=', now());
                    });
    }

    // Helper Methods
    public function getRemainingAttribute(): float
    {
        return max(0, $this->amount - $this->spent);
    }

    public function getPercentageUsedAttribute(): float
    {
        return $this->amount > 0 ? ($this->spent / $this->amount) * 100 : 0;
    }

    public function isOverBudget(): bool
    {
        return $this->spent > $this->amount;
    }

    public function shouldAlert(): bool
    {
        return $this->alert_enabled &&
            $this->getPercentageUsedAttribute() >= $this->alert_threshold;
    }
}
