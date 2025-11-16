<?php
// app/Models/Account.php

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
        'amount' => 'decimal:2',  // ✅ Important!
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

    // ✅ Calculate total balance (including transfers)
    public function getTotalBalanceAttribute(): float
    {
        $income = $this->records()
            ->where('type', 'income')
            ->sum('amount');

        $expense = $this->records()
            ->where('type', 'expense')
            ->sum('amount');

        $transfersOut = $this->transfersFrom()->sum('amount');
        $transfersIn = $this->transfersTo()->sum('amount');

        return $this->amount + $income - $expense - $transfersOut + $transfersIn;
    }
}
