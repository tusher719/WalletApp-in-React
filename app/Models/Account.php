<?php
// app/Models/Account.php
// VERSION: 2.1 - Clean & organized with proper scopes

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Account extends Model
{
    use HasFactory;

    // =============================================
    // FILLABLE ATTRIBUTES
    // =============================================

    protected $fillable = [
        'user_id',
        'name',
        'slug',
        'color',
        'account_type',
        'amount',
        'currency',
        'icon',
        'status',
    ];

    // =============================================
    // CASTS
    // =============================================

    protected $casts = [
        'amount' => 'decimal:2',
    ];

    // =============================================
    // RELATIONSHIPS
    // =============================================

    /**
     * User who owns this account
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Records (transactions) from this account
     */
    public function records(): HasMany
    {
        return $this->hasMany(Record::class, 'account_id');
    }

    /**
     * Transfer records where this account is destination
     */
    public function transfersIn(): HasMany
    {
        return $this->hasMany(Record::class, 'to_account_id');
    }

    // =============================================
    // QUERY SCOPES
    // =============================================

    /**
     * Scope: Get only non-archived accounts (active/inactive)
     */
    public function scopeNotArchived($query)
    {
        return $query->where('status', '!=', 'archive');
    }

    /**
     * Scope: Get only archived accounts
     */
    public function scopeArchived($query)
    {
        return $query->where('status', 'archive');
    }

    /**
     * Scope: Get only active accounts
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope: Get accounts for specific user
     */
    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    // =============================================
    // ACCESSORS & MUTATORS
    // =============================================

    /**
     * Get formatted amount with currency
     */
    public function getFormattedAmountAttribute(): string
    {
        return $this->currency . ' ' . number_format($this->amount, 2);
    }

    /**
     * Get transaction count (for display)
     */
    public function getTransactionCountAttribute(): int
    {
        return $this->records()->count();
    }

    // =============================================
    // HELPER METHODS
    // =============================================

    /**
     * Check if account is archived
     */
    public function isArchived(): bool
    {
        return $this->status === 'archive';
    }

    /**
     * Check if account is active
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Check if account has transactions
     */
    public function hasTransactions(): bool
    {
        return $this->records()->exists();
    }
}
