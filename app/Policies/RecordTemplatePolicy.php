<?php
// app/Policies/RecordTemplatePolicy.php
// VERSION: 1.0 - Template Authorization Policy

namespace App\Policies;

use App\Models\RecordTemplate;
use App\Models\User;

class RecordTemplatePolicy
{
    /**
     * Determine if the user can view the template
     */
    public function view(User $user, RecordTemplate $template): bool
    {
        return $user->id === $template->user_id;
    }

    /**
     * Determine if the user can update the template
     */
    public function update(User $user, RecordTemplate $template): bool
    {
        return $user->id === $template->user_id;
    }

    /**
     * Determine if the user can delete the template
     */
    public function delete(User $user, RecordTemplate $template): bool
    {
        return $user->id === $template->user_id;
    }
}
