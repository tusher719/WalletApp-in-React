<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecurringTransaction extends Model
{
    protected $fillable = [
        'user_id',
        'account_id',
        'category_id',
        'subcategory_id',
        'name',
        'type',
        'amount',
        'frequency',
        'frequency_interval',
        'start_date',
        'end_date',
        'next_occurrence',
        'last_occurrence',
        'note',
        'auto_create',
        'status',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'frequency_interval' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
        'next_occurrence' => 'date',
        'last_occurrence' => 'date',
        'auto_create' => 'boolean',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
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

    public function scopeDueToday($query)
    {
        return $query->whereDate('next_occurrence', now()->toDateString())
                    ->where('status', 'active');
    }

    public function scopeOverdue($query)
    {
        return $query->where('next_occurrence', '<', now()->toDateString())
                    ->where('status', 'active');
    }

    // Helper Methods
    public function calculateNextOccurrence(): string
    {
        $date = $this->last_occurrence ?? $this->start_date;

        switch ($this->frequency) {
            case 'daily':
                return $date->addDays($this->frequency_interval)->toDateString();
            case 'weekly':
                return $date->addWeeks($this->frequency_interval)->toDateString();
            case 'monthly':
                return $date->addMonths($this->frequency_interval)->toDateString();
            case 'yearly':
                return $date->addYears($this->frequency_interval)->toDateString();
            default:
                return $date->toDateString();
        }
    }

    public function isActive(): bool
    {
        return $this->status === 'active' &&
                (!$this->end_date || $this->end_date->isFuture());
    }
}
