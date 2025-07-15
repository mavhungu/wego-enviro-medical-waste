<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    /*public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (!auth()->user()->isAdmin()) {
                abort(403, 'Access denied.');
            }
            return $next($request);
        });
    }*/

    public function index(Request $request)
    {
        $query = User::query()->where('role', 'user');

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Filter by status
        if ($request->filled('status')) {
            if ($request->status === 'verified') {
                $query->whereNotNull('email_verified_at');
            } elseif ($request->status === 'unverified') {
                $query->whereNull('email_verified_at');
            }
        }

        // Sort options
        $sortBy = $request->get('sort', 'created_at');
        $sortDirection = $request->get('direction', 'desc');

        $allowedSorts = ['name', 'email', 'created_at', 'updated_at'];
        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDirection);
        }

        $users = $query->withCount(['practices', 'bookings'])
                      ->paginate(15)
                      ->withQueryString();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
             'filters' => $request->only(['search', 'status', 'sort', 'direction']),
            'stats' => [
                'total' => User::where('role', 'user')->count(),
                'verified' => User::where('role', 'user')->whereNotNull('email_verified_at')->count(),
                'unverified' => User::where('role', 'user')->whereNull('email_verified_at')->count(),
            ]
        ]);
    }

    public function show(User $user)
    {
        $user->load(['practices', 'bookings.practice']);

        return Inertia::render('Admin/Users/Show', [
            'user' => $user,
            'stats' => [
                'total_practices' => $user->practices()->count(),
                'total_bookings' => $user->bookings()->count(),
                'pending_bookings' => $user->bookings()->where('status', 'pending')->count(),
                'completed_bookings' => $user->bookings()->where('status', 'completed')->count(),
            ]
        ]);
    }

    public function edit(User $user)
    {
        return Inertia::render('Admin/Users/Edit', [
            'user' => $user->only(['id', 'name', 'email', 'phone', 'address', 'role', 'is_active', 'created_at', 'updated_at']),
        ]);
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'role' => 'required|in:user,admin',
            'is_active' => 'boolean',
        ]);

        /*if ($validated['password']) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }*/

        $user->update($request->only(['name', 'email','phone', 'address', 'role', 'is_active']));

        return redirect()->route('admin.users.show', $user->id)
            ->with('success', 'User updated successfully.');
    }

    public function destroy(User $user)
    {
        /*if ($user->isAdmin()) {
            return redirect()->route('admin.users.index')
                ->with('error', 'Cannot delete admin users.');
        }*/
        if ($user->id === auth()->id()) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return redirect()->route('admin.users.index')
            ->with('success', 'User deleted successfully.');
    }
}
