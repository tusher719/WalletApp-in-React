<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One line of what was bought for an expense. */
class SplitItem extends Model
{
    public $timestamps = false;

    protected $fillable = ['split_expense_id', 'is_cost', 'name', 'qty', 'unit', 'rate', 'amount'];

    protected $casts = ['is_cost' => 'boolean', 'qty' => 'decimal:3', 'rate' => 'decimal:2', 'amount' => 'decimal:2'];
}
