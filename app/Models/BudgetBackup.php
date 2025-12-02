<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Budget extends Model
{
    use HasFactory;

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
        'alert_enabled' => 'boolean',
        'alert_threshold' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    /**
     * Get the user that owns the budget
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the category for the budget
     */
    public function category()
    {
        return $this->belongsTo(WalletCat::class, 'category_id');
    }

    /**
     * Get the subcategory for the budget
     */
    public function subcategory()
    {
        return $this->belongsTo(WalletSubCat::class, 'subcategory_id');
    }

    /**
     * Scope for active budgets
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Check if budget is over the limit
     */
    public function isOverBudget()
    {
        return $this->spent > $this->amount;
    }

    /**
     * Check if budget is near the alert threshold
     */
    public function isNearLimit()
    {
        if (!$this->alert_enabled || $this->amount <= 0) {
            return false;
        }

        $percentage = ($this->spent / $this->amount) * 100;
        return $percentage >= $this->alert_threshold && !$this->isOverBudget();
    }

    /**
     * Get remaining budget amount
     */
    public function getRemainingAttribute()
    {
        return max($this->amount - $this->spent, 0);
    }

    /**
     * Get budget progress percentage
     */
    public function getProgressAttribute()
    {
        if ($this->amount <= 0) {
            return 0;
        }

        return min(($this->spent / $this->amount) * 100, 100);
    }
}
