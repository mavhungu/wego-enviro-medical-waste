<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    /**
     * Create a new policy instance.
     */
    public function view(User $user, Booking $booking)
    {
        return $user->isAdmin() || $user->id === $booking->user_id;
    }

    public function update(User $user, Booking $booking)
    {
        return $user->isAdmin() || $user->id === $booking->user_id;
    }

    public function delete(User $user, Booking $booking)
    {
        return $user->isAdmin() || $user->id === $booking->user_id;
    }
}
