<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** One imported file, kept so that it can be undone. */
class RecordImport extends Model
{
    protected $fillable = ['user_id', 'file_name', 'record_count', 'balance_shift'];

    protected $casts = ['balance_shift' => 'array'];

    public function records(): HasMany
    {
        return $this->hasMany(Record::class, 'import_id');
    }
}
