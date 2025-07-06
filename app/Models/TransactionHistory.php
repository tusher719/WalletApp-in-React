<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TransactionHistory extends Model
{
    protected $fillable = [
        'transaction_id',
        'amount',
        'payment_method',
        'date',
        'attachment',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'date' => 'date',
        'payment_method' => 'string',
    ];

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }
}
