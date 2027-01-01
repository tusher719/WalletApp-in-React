<?php
// app/Models/Record.php
// VERSION: 2.1 - FIXED: Date accessor to prevent timezone issues

namespace App\Models;

use App\Models\Concerns\HasReceipt;
use App\Services\ReceiptService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Record extends Model
{
    use HasReceipt, SoftDeletes;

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

    /** The pages get the address in `receipt` instead. */
    protected $hidden = ['receipt_path'];

    protected $appends = ['receipt'];

    protected $casts = [
        'amount' => 'decimal:2',
        'transfer_fee' => 'decimal:2',
        'is_recurring' => 'boolean',
        // ❌ REMOVED: 'transaction_date' => 'date',
        'transaction_time' => 'string',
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
        return $this->belongsTo(Account::class, 'account_id');
    }

    public function toAccount(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'to_account_id');
    }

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
        return $this->belongsToMany(Tag::class, 'record_tag', 'record_id', 'tag_id')
            ->withTimestamps();
    }

    // =============================================
    // ACCESSORS & MUTATORS
    // =============================================

    /** Where the photo of the bill is opened. Null when there is none, or when that column was not asked for. */
    public function getReceiptAttribute(): ?string
    {
        return app(ReceiptService::class)->url('record.receipt', ['record' => $this->id], $this->attributes['receipt_path'] ?? null);
    }

    /**
     * ✅ CRITICAL FIX: Get transaction_date as Y-m-d string (no timezone conversion)
     * This prevents the date from shifting due to timezone differences
     */
    public function getTransactionDateAttribute($value)
    {
        if (!$value) return null;

        // Return plain Y-m-d string, NOT Carbon object
        return \Carbon\Carbon::parse($value)->format('Y-m-d');
    }

    /**
     * ✅ Ensure transaction_date is stored in Y-m-d format
     */
    public function setTransactionDateAttribute($value)
    {
        if (!$value) {
            $this->attributes['transaction_date'] = null;
            return;
        }

        // Store as Y-m-d string
        $this->attributes['transaction_date'] = \Carbon\Carbon::parse($value)->format('Y-m-d');
    }

    /**
     * Get formatted datetime for display
     */
    public function getFormattedDatetimeAttribute(): string
    {
        $date = \Carbon\Carbon::parse($this->transaction_date)->format('M d, Y');
        $time = $this->transaction_time ?? '00:00:00';
        return "{$date} at {$time}";
    }

    // =============================================
    // SCOPES
    // =============================================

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

    // =============================================
    // STATIC METHODS
    // =============================================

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
