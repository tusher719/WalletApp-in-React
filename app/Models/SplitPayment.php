<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Money one member gave another to settle up. */
class SplitPayment extends Model
{
    protected $fillable = ['split_event_id', 'from_id', 'to_id', 'amount', 'paid_on'];

    protected $casts = ['amount' => 'decimal:2', 'paid_on' => 'date'];
}
