<?php

namespace App\Policies;

use App\Models\Practice;
use App\Models\User;

class PracticePolicy
{
    /**
     * Create a new policy instance.
     */
    public function view(User $user, Practice $practice)
    {
        return $user->isAdmin() || $user->id === $practice->user_id;
    }

    public function update(User $user, Practice $practice)
    {
        return $user->isAdmin() || $user->id === $practice->user_id;
    }

    public function delete(User $user, Practice $practice)
    {
        return $user->isAdmin() || $user->id === $practice->user_id;
    }
}
