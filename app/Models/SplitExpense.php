<?php

namespace App\Models;

use App\Models\Concerns\HasReceipt;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** What one member paid for, and the shares of everyone it was for. */
class SplitExpense extends Model
{
    use HasReceipt;

    protected $fillable = ['split_event_id', 'paid_by', 'title', 'amount', 'spent_on', 'method'];

    protected $casts = ['amount' => 'decimal:2', 'spent_on' => 'date'];

    public function shares(): HasMany
    {
        return $this->hasMany(SplitShare::class);
    }

    /** What others gave the one who paid, as their part of it. */
    public function advances(): HasMany
    {
        return $this->hasMany(SplitPayment::class);
    }

    /** What was bought, in the order it was written down. Empty when only the total is known. */
    public function items(): HasMany
    {
        return $this->hasMany(SplitItem::class)->orderBy('id');
    }
}
