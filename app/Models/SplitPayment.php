<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Money one member gave another, or what was moved to Loans instead. */
class SplitPayment extends Model
{
    protected $fillable = ['split_event_id', 'from_id', 'to_id', 'amount', 'waived', 'paid_on', 'loan_entry_id', 'via_id', 'split_expense_id'];

    protected $casts = ['amount' => 'decimal:2', 'waived' => 'decimal:2', 'paid_on' => 'date'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(SplitEvent::class, 'split_event_id');
    }

    /** Only when it was moved to Loans. */
    public function loanEntry(): BelongsTo
    {
        return $this->belongsTo(TransactionHistory::class, 'loan_entry_id');
    }
}
