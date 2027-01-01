<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SplitShare extends Model
{
    public $timestamps = false;

    protected $fillable = ['split_expense_id', 'split_member_id', 'amount', 'percent'];

    protected $casts = ['amount' => 'decimal:2', 'percent' => 'decimal:2'];
}
