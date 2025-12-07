<?php

namespace App\Policies;

use App\Models\Record;
use App\Models\User;

class RecordPolicy
{
    /**
     * Determine if the user can view the record
     */
    public function view(User $user, Record $record): bool
    {
        return $user->id === $record->user_id;
    }

    /**
     * Determine if the user can update the record
     */
    public function update(User $user, Record $record): bool
    {
        return $user->id === $record->user_id;
    }

    /**
     * Determine if the user can delete the record
     */
    public function delete(User $user, Record $record): bool
    {
        return $user->id === $record->user_id;
    }
}
