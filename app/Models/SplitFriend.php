<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Someone the user shares costs with, the same one in every event. */
class SplitFriend extends Model
{
    protected $fillable = ['user_id', 'name', 'phone', 'email', 'note'];

    protected $casts = ['photo_made' => 'boolean'];

    /** Once for each event they take part in. */
    public function members(): HasMany
    {
        return $this->hasMany(SplitMember::class);
    }
}
