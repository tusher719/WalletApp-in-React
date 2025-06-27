<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WalletSubCat extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'subcat_slug',
        'nature',
        'subcat_icon',
        'color',
        'status',
        'user_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(WalletCat::class, 'category_id');
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class, 'wallet_sub_cat_id');
    }
}
