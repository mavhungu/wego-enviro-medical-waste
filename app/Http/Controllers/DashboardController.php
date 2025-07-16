<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Booking;
use App\Models\Practice;
use App\Models\User;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        if ($user->isAdmin()) {
            return $this->adminDashboard();
        }

        return $this->userDashboard();
    }

    private function userDashboard()
    {
        $user = auth()->user();

        $stats = [
            'total_practices' => $user->practices()->count(),
            'active_bookings' => $user->bookings()->whereIn('status', ['pending', 'confirmed'])->count(),
            'completed_bookings' => $user->bookings()->where('status', 'completed')->count(),
        ];

        $recentBookings = $user->bookings()
            ->with('practice')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        return Inertia::render('Users/Dashboard/dashboard', [
            'stats' => $stats,
            'recentBookings' => $recentBookings,
            'user' => $user,
        ]);
    }

    private function adminDashboard()
    {
        $stats = [
            'total_users' => User::where('role', 'user')->count(),
            'total_practices' => Practice::count(),
            'total_bookings' => Booking::count(),
            'pending_bookings' => Booking::where('status', 'pending')->count(),
        ];

        $recent_users = User::where('role', 'user')
            ->latest()
            ->take(5)
            ->get();

        $recentBookings = Booking::with(['user', 'practice'])
            ->latest()
            ->take(10)
            ->get();

        return Inertia::render('Admin/Dashboard/Admin', [
            'stats' => $stats,
            'recentBookings' => $recentBookings,
            'recent_users' => $recent_users,
        ]);
    }
}
