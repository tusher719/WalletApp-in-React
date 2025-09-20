<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Account extends Model
{
    //
    protected $fillable = ['name', 'color', 'account_type', 'amount', 'currency', 'icon', 'slug'];
}
