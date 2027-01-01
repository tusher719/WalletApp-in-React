<?php

namespace App\Models;

use App\Models\Concerns\HasReceipt;
use Illuminate\Database\Eloquent\Model;

/** An expense sent by a guest, as it was typed in. It becomes a SplitExpense when the user approves it. */
class SplitSuggestion extends Model
{
    use HasReceipt;

    protected $fillable = ['split_event_id', 'sent_by', 'data'];

    protected $casts = ['data' => 'array'];
}
