<?php
// app/Policies/RecordPolicy.php
// VERSION: 2.0 - FIXED: Added create() method

namespace App\Policies;

use App\Models\Record;
use App\Models\User;

class RecordPolicy
{
    /**
     * ✅ NEW: Determine if the user can create records
     */
    public function create(User $user): bool
    {
        // Any authenticated user can create their own records
        return true;
    }

    /**
     * Determine if the user can view any records
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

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

    /**
     * Determine if the user can restore the record
     */
    public function restore(User $user, Record $record): bool
    {
        return $user->id === $record->user_id;
    }

    /**
     * Determine if the user can permanently delete the record
     */
    public function forceDelete(User $user, Record $record): bool
    {
        return $user->id === $record->user_id;
    }
}
