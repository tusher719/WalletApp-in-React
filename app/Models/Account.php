<?php
// app/Models/Account.php
// VERSION: 2.0 - FIXED: Removed conflicting getTotalBalanceAttribute()

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Account extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'color',
        'account_type',
        'amount',
        'currency',
        'icon',
        'status',
        'user_id',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'status' => 'string',
    ];

    // ✅ Relationship: Account belongs to User
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // ✅ Relationship: Account has many Records
    public function records(): HasMany
    {
        return $this->hasMany(Record::class, 'account_id');
    }

    // ✅ Relationship: Transfers FROM this account
    public function transfersFrom(): HasMany
    {
        return $this->hasMany(Record::class, 'account_id')
            ->where('type', 'transfer');
    }

    // ✅ Relationship: Transfers TO this account
    public function transfersTo(): HasMany
    {
        return $this->hasMany(Record::class, 'to_account_id')
            ->where('type', 'transfer');
    }

    // ✅ Scope: Only active accounts
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    // ✅ Scope: Only user's accounts
    public function scopeForUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    // ✅ Scope: Exclude archived accounts
    public function scopeNotArchived($query)
    {
        return $query->where('status', '!=', 'archive');
    }

    // ✅ Check if account belongs to user
    public function belongsToUser($userId): bool
    {
        return $this->user_id == $userId;
    }

    // ❌ REMOVED: This was conflicting with RecordService balance updates
    // The 'amount' field is now the single source of truth
    // public function getTotalBalanceAttribute(): float { ... }

    /**
     * ✅ NEW: Get current balance (alias for amount)
     * This is just for clarity - amount IS the current balance
     */
    public function getCurrentBalanceAttribute(): float
    {
        return (float) $this->amount;
    }

    /**
     * ✅ NEW: Recalculate balance from records (for repair/sync purposes only)
     * Use this only if balance gets out of sync
     */
    public function recalculateBalance(): float
    {
        $completedRecords = $this->records()->where('status', 'completed');

        $income = (clone $completedRecords)->where('type', 'income')->sum('amount');
        $expense = (clone $completedRecords)->where('type', 'expense')->sum('amount');

        // For transfers FROM this account
        $transfersOut = $this->transfersFrom()
            ->where('status', 'completed')
            ->selectRaw('SUM(amount + COALESCE(transfer_fee, 0)) as total')
            ->value('total') ?? 0;

        // For transfers TO this account
        $transfersIn = $this->transfersTo()
            ->where('status', 'completed')
            ->sum('amount');

        return $income - $expense - $transfersOut + $transfersIn;
    }

    /**
     * ✅ NEW: Sync balance (repair tool)
     */
    public function syncBalance(): void
    {
        $this->update(['amount' => $this->recalculateBalance()]);
    }
}
