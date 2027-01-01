<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class TransactionHistory extends Model
{
    protected $fillable = [
        'transaction_id',
        'type',
        'amount',
        'payment_method',
        'charge',
        'status',
        'transaction_ref',
        'date',
        'time',
        'attachment',
        'note',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'date' => 'date',
        'time' => 'datetime:H:i:s',
        'payment_method' => 'string',
        'type' => 'string',
        'status' => 'string',
    ];

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }

    /** Only when it came from Split. */
    public function splitPayment(): HasOne
    {
        return $this->hasOne(SplitPayment::class, 'loan_entry_id');
    }
}
