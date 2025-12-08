<?php
// app/Models/Record.php - UPDATED VERSION

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Record extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'account_id',
        'to_account_id',
        'category_id',
        'subcategory_id',
        'type',
        'amount',
        'transaction_date',
        'transaction_time',
        'note',
        'payment_method',
        'reference_number',
        'transfer_fee',
        'is_recurring',
        'recurring_frequency',
        'status',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transfer_fee' => 'decimal:2',
        'is_recurring' => 'boolean',
        'transaction_date' => 'date',
        'transaction_time' => 'string',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'account_id');
    }

    public function toAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'to_account_id');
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
        return $this->belongsToMany(Tag::class, 'record_tag', 'record_id', 'tag_id')
            ->withTimestamps();
    }

    // Scopes
    public function scopeForUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeByDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('transaction_date', [$startDate, $endDate]);
    }

    // Get formatted datetime
    public function getFormattedDatetimeAttribute(): string
    {
        $date = $this->transaction_date->format('M d, Y');
        $time = $this->transaction_time ?? '00:00:00';
        return "{$date} at {$time}";
    }

    /**
     * ✅ Get unique notes for autocomplete
     */
    public static function getUniqueNotes(int $userId, int $limit = 50): array
    {
        return self::where('user_id', $userId)
            ->whereNotNull('note')
            ->where('note', '!=', '')
            ->select('note')
            ->groupBy('note')
            ->orderByRaw('COUNT(*) DESC')
            ->limit($limit)
            ->pluck('note')
            ->toArray();
    }
}
