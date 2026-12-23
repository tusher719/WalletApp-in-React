<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Carbon;

class Budget extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'amount',
        'period',
        'start_date',
        'end_date',
        'overspent_alert',
        'risk_alert',
        'alert_threshold',
        'status',
        'spent',
        'last_calculated_at',
        'closed_at',
        'closed_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'spent' => 'decimal:2',
        'overspent_alert' => 'boolean',
        'risk_alert' => 'boolean',
        'alert_threshold' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
        'closed_at' => 'datetime',
        'last_calculated_at' => 'datetime',
    ];

    // ========================================
    // RELATIONSHIPS
    // ========================================

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    // Categories (Many-to-Many)
    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(
            WalletCat::class,
            'budget_categories',
            'budget_id',
            'category_id'
        )->withTimestamps();
    }

    // Subcategories (Many-to-Many)
    public function subcategories(): BelongsToMany
    {
        return $this->belongsToMany(
            WalletSubCat::class,
            'budget_subcategories',
            'budget_id',
            'subcategory_id'
        )->withTimestamps();
    }

    // Tags (Many-to-Many)
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(
            Tag::class,
            'budget_tags',
            'budget_id',
            'tag_id'
        )->withTimestamps();
    }

    // Accounts (Many-to-Many) - FIXED: Account not WalletAccount
    public function accounts(): BelongsToMany
    {
        return $this->belongsToMany(
            Account::class, // ✅ FIXED: Changed from WalletAccount to Account
            'budget_accounts',
            'budget_id',
            'account_id'
        )->withTimestamps();
    }

    // ========================================
    // HELPER METHODS
    // ========================================

    /**
     * Get current period dates based on budget period type
     */
    public function getCurrentPeriod(?Carbon $now = null): array
    {
        $now = $now ?? Carbon::now();

        switch ($this->period) {
            case 'daily':
                return [
                    'start' => $now->copy()->startOfDay(),
                    'end' => $now->copy()->endOfDay(),
                ];

            case 'weekly':
                // Saturday to Friday
                return [
                    'start' => $now->copy()->startOfWeek(Carbon::SATURDAY),
                    'end' => $now->copy()->endOfWeek(Carbon::FRIDAY),
                ];

            case 'monthly':
                return [
                    'start' => $now->copy()->startOfMonth(),
                    'end' => $now->copy()->endOfMonth(),
                ];

            case 'yearly':
                return [
                    'start' => $now->copy()->startOfYear(),
                    'end' => $now->copy()->endOfYear(),
                ];

            case 'one-time':
                return [
                    'start' => $this->start_date ? Carbon::parse($this->start_date) : $now,
                    'end' => $this->end_date ? Carbon::parse($this->end_date) : $now,
                ];

            default:
                return [
                    'start' => $now->copy()->startOfMonth(),
                    'end' => $now->copy()->endOfMonth(),
                ];
        }
    }

    /**
     * The expenses this budget counts between two dates.
     * A chosen category counts as a whole, unless some of its subcategories are chosen too: then only those count.
     */
    public function spending(Carbon $start, Carbon $end): Builder
    {
        $subcategoryIds = $this->subcategories->pluck('id');
        $categoryIds = $this->categories->pluck('id')->diff($this->subcategories->pluck('category_id'));
        $accountIds = $this->accounts->pluck('id');
        $tagIds = $this->tags->pluck('id');

        return Record::where('user_id', $this->user_id)
            ->where('type', 'expense')
            ->where('status', 'completed')
            ->whereBetween('transaction_date', [$start->toDateString(), $end->toDateString()])
            ->when($categoryIds->isNotEmpty() || $subcategoryIds->isNotEmpty(), fn ($query) => $query->where(
                fn ($query) => $query->whereIn('category_id', $categoryIds)->orWhereIn('subcategory_id', $subcategoryIds)
            ))
            ->when($accountIds->isNotEmpty(), fn ($query) => $query->whereIn('account_id', $accountIds))
            ->when($tagIds->isNotEmpty(), fn ($query) => $query->whereHas('tags', fn ($query) => $query->whereIn('tags.id', $tagIds)));
    }

    public function calculateSpent(?Carbon $startDate = null, ?Carbon $endDate = null): float
    {
        $period = $this->getCurrentPeriod();

        return (float) $this->spending($startDate ?? $period['start'], $endDate ?? $period['end'])->sum('amount');
    }

    /**
     * Close budget
     */
    public function close(int $userId): void
    {
        $this->update([
            'status' => 'closed',
            'closed_at' => now(),
            'closed_by' => $userId,
            'spent' => $this->calculateSpent(), // Cache final spent amount
        ]);
    }

    /**
     * Check if budget tracks all categories
     */
    public function tracksAllCategories(): bool
    {
        return $this->categories->isEmpty();
    }

    /**
     * Check if budget tracks all accounts
     */
    public function tracksAllAccounts(): bool
    {
        return $this->accounts->isEmpty();
    }

    // ========================================
    // SCOPES
    // ========================================

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeClosed($query)
    {
        return $query->where('status', 'closed');
    }

    public function scopeForUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeByPeriod($query, string $period)
    {
        return $query->where('period', $period);
    }
}
