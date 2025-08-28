<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Booking;
use App\Models\Practice;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{

public function index(Request $request)
    {
    $query = Booking::with(['user:id,name,email', 'practice:id,name,type'])
        ->orderBy('created_at', 'desc');

    if ($request->filled('search')) {
        $search = $request->search;
        $query->where(function ($q) use ($search) {
            $q->where('booking_reference', 'like', "%{$search}%")
              ->orWhere('tracking_number', 'like', "%{$search}%")
              ->orWhereHas('user', function ($userQuery) use ($search) {
                  $userQuery->where('name', 'like', "%{$search}%")
                           ->orWhere('email', 'like', "%{$search}%");
              })
              ->orWhereHas('practice', function ($practiceQuery) use ($search) {
                  $practiceQuery->where('name', 'like', "%{$search}%");
              });
        });
    }

    if ($request->filled('status')) {
        $query->where('status', $request->status);
    }

    if ($request->filled('waste_type')) {
        $query->where('waste_type', $request->waste_type);
    }

    // Unified date filtering (removed duplicate logic)
    if ($request->filled('pickup_date_from') || $request->filled('date_from')) {
        $dateFrom = $request->pickup_date_from ?: $request->date_from;
        $query->whereDate('pickup_date', '>=', $dateFrom);
    }

    if ($request->filled('pickup_date_to')) {
        $query->whereDate('pickup_date', '<=', $request->pickup_date_to);
    }

    if ($request->filled('practice_id')) {
        $query->where('practice_id', $request->practice_id);
    }

    if ($request->filled('sort_by')) {
        $direction = $request->sort_direction === 'desc' ? 'desc' : 'asc';
        $query->orderBy($request->sort_by, $direction);
    }

    $bookings = $query->paginate(15)
        ->withQueryString()
        ->through(function ($booking) {
            return [
                'id' => $booking->id,
                'booking_reference' => $booking->booking_reference,
                'tracking_number' => $booking->tracking_number,
                'pickup_date' => $booking->pickup_date->format('Y-m-d'),
                'pickup_time' => $booking->pickup_time->format('H:i'),
                'waste_type' => $booking->waste_type,
                'estimated_weight' => $booking->estimated_weight,
                'container_quantity' => $booking->container_quantity,
                'status' => $booking->status,
                'created_at' => $booking->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $booking->updated_at->format('Y-m-d H:i:s'),
                'user' => $booking->user,
                'practice' => $booking->practice,
            ];
        });

    $stats = [
        'total' => Booking::count(),
        'pending' => Booking::where('status', 'pending')->count(),
        'confirmed' => Booking::where('status', 'confirmed')->count(),
        'collected' => Booking::where('status', 'collected')->count(),
        'completed' => Booking::where('status', 'completed')->count(),
        'cancelled' => Booking::where('status', 'cancelled')->count(),
    ];

    $practices = Practice::select('id', 'name')->orderBy('name')->get();
    $wasteTypes = ['infectious', 'pathological', 'sharps', 'pharmaceutical', 'mixed'];
    $statuses = ['pending', 'confirmed', 'collected', 'completed', 'cancelled'];

    return Inertia::render('Admin/Bookings/Index', [
        'bookings' => $bookings,
        'stats' => $stats,
        'practices' => $practices,
        'wasteTypes' => $wasteTypes,
        'statuses' => $statuses,
        'filters' => $request->only(['search', 'status', 'waste_type', 'pickup_date_from', 'pickup_date_to', 'practice_id', 'date_from']),
        'sorting' => $request->only(['sort_by', 'sort_direction']),
    ]);
    }

    public function show(Booking $booking): Response
    {
        $booking->load(['user', 'practice']);
        
        return Inertia::render('Admin/Bookings/Show', [
            'booking' => [
                'id' => $booking->id,
                'user_id' => $booking->user_id,
                'practice_id' => $booking->practice_id,
                'booking_reference' => $booking->booking_reference,
                'tracking_number' => $booking->tracking_number,
                'pickup_date' => $booking->pickup_date->format('Y-m-d'),
                'pickup_time' => $booking->pickup_time->format('H:i'),
                'waste_type' => $booking->waste_type,
                'estimated_weight' => $booking->estimated_weight,
                'container_quantity' => $booking->container_quantity,
                'special_instructions' => $booking->special_instructions,
                'status' => $booking->status,
                'notes' => $booking->notes,
                'confirmed_at' => $booking->confirmed_at?->format('Y-m-d H:i:s'),
                'collected_at' => $booking->collected_at?->format('Y-m-d H:i:s'),
                'created_at' => $booking->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $booking->updated_at->format('Y-m-d H:i:s'),
                'user' => $booking->user,
                'practice' => $booking->practice,
            ]
        ]);
    }

    public function create(): Response
    {
        $users = User::select('id', 'name', 'email')->orderBy('name')->get();
        $practices = Practice::with('user:id,name')->select('id', 'name', 'user_id')->orderBy('name')->get();
        $wasteTypes = ['infectious', 'pathological', 'sharps', 'pharmaceutical', 'mixed'];

        return Inertia::render('Admin/Bookings/Create', [
            'users' => $users,
            'practices' => $practices,
            'wasteTypes' => $wasteTypes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'practice_id' => ['required', 'exists:practices,id'],
            'pickup_date' => ['required', 'date', 'after_or_equal:today'],
            'pickup_time' => ['required', 'date_format:H:i'],
            'waste_type' => ['required', Rule::in(['infectious', 'pathological', 'sharps', 'pharmaceutical', 'mixed'])],
            'estimated_weight' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'container_quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'special_instructions' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', Rule::in(['pending', 'confirmed', 'collected', 'completed', 'cancelled'])],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $validated['tracking_number'] = 'TRK-' . strtoupper(substr(md5(uniqid()), 0, 8));

        if ($validated['status'] === 'confirmed') {
            $validated['confirmed_at'] = now();
        } elseif ($validated['status'] === 'collected') {
            $validated['confirmed_at'] = now();
            $validated['collected_at'] = now();
        }

        $booking = Booking::create($validated);

        return redirect()->route('admin.bookings.show', $booking)
            ->with('success', 'Booking created successfully.');
    }

    public function edit(Booking $booking): Response
    {
        $booking->load(['user:id,name,email', 'practice:id,name,user_id']);
        
        $wasteTypes = ['infectious', 'pathological', 'sharps', 'pharmaceutical', 'mixed'];
        $statuses = ['pending', 'confirmed', 'collected', 'completed', 'cancelled'];

        return Inertia::render('Admin/Bookings/Edit', [
            'booking' => [
                'id' => $booking->id,
                'user_id' => $booking->user_id,
                'practice_id' => $booking->practice_id,
                'booking_reference' => $booking->booking_reference,
                'tracking_number' => $booking->tracking_number,
                'pickup_date' => $booking->pickup_date->format('Y-m-d'),
                'pickup_time' => $booking->pickup_time->format('H:i'),
                'waste_type' => $booking->waste_type,
                'estimated_weight' => $booking->estimated_weight,
                'container_quantity' => $booking->container_quantity,
                'special_instructions' => $booking->special_instructions,
                'status' => $booking->status,
                'notes' => $booking->notes,
                'created_at' => $booking->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $booking->updated_at->format('Y-m-d H:i:s'),
                'user' => $booking->user,
                'practice' => $booking->practice,
            ],
            // Only send the specific user and practice for this booking
            'user' => $booking->user,
            'practice' => $booking->practice,
            'wasteTypes' => $wasteTypes,
            'statuses' => $statuses,
        ]);
    }

    public function update(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'practice_id' => ['required', 'exists:practices,id'],
            'pickup_date' => ['required', 'date'],
            'pickup_time' => ['required', 'date_format:H:i'],
            'waste_type' => ['required', Rule::in(['infectious', 'pathological', 'sharps', 'pharmaceutical', 'mixed'])],
            'estimated_weight' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'container_quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'special_instructions' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', Rule::in(['pending', 'confirmed', 'collected', 'completed', 'cancelled'])],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($validated['status'] === 'confirmed' && $booking->status !== 'confirmed' && !$booking->confirmed_at) {
            $validated['confirmed_at'] = now();
        } elseif ($validated['status'] === 'collected' && $booking->status !== 'collected' && !$booking->collected_at) {
            $validated['confirmed_at'] = $booking->confirmed_at ?? now();
            $validated['collected_at'] = now();
        }

        $booking->update($validated);

        return redirect()->route('admin.bookings.show', $booking)
            ->with('success', 'Booking updated successfully.');
    }

    public function destroy(Booking $booking): RedirectResponse
    {
        if (in_array($booking->status, ['confirmed', 'collected'])) {
            return redirect()->back()
                ->with('error', 'Cannot delete bookings that are confirmed or collected.');
        }

        $booking->delete();

        return redirect()->route('admin.bookings.index')
            ->with('success', 'Booking deleted successfully.');
    }

    // MISSING FUNCTIONS ADDED BELOW

    /**
     * Confirm a booking
     */
    public function confirm(Booking $booking): RedirectResponse
    {
        if ($booking->status !== 'pending') {
            return redirect()->back()
                ->with('error', 'Only pending bookings can be confirmed.');
        }

        $booking->update([
            'status' => 'confirmed',
            'confirmed_at' => now(),
        ]);

        return redirect()->back()
            ->with('success', 'Booking confirmed successfully.');
    }

    /**
     * Mark booking as collected
     */
    public function markCollected(Booking $booking): RedirectResponse
    {
        if (!in_array($booking->status, ['confirmed', 'pending'])) {
            return redirect()->back()
                ->with('error', 'Only confirmed or pending bookings can be marked as collected.');
        }

        $booking->update([
            'status' => 'collected',
            'confirmed_at' => $booking->confirmed_at ?? now(),
            'collected_at' => now(),
        ]);

        return redirect()->back()
            ->with('success', 'Booking marked as collected successfully.');
    }

    /**
     * Alternative method name for mark-collected route (if using kebab-case routing)
     */
    public function mark_collected(Booking $booking): RedirectResponse
    {
        return $this->markCollected($booking);
    }

    public function markAsCollected(Booking $booking) : RedirectResponse
    {
        return $this->markCollected($booking);
    }

    /**
     * Cancel a booking
     */
    public function cancel(Booking $booking): RedirectResponse
    {
        if (in_array($booking->status, ['completed', 'cancelled'])) {
            return redirect()->back()
                ->with('error', 'Cannot cancel completed or already cancelled bookings.');
        }

        $booking->update([
            'status' => 'cancelled',
        ]);

        return redirect()->back()
            ->with('success', 'Booking cancelled successfully.');
    }

    /**
     * Bulk status update (keeping original method name for compatibility)
     */
    public function bulkStatusUpdate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'booking_ids' => ['required', 'array'],
            'booking_ids.*' => ['exists:bookings,id'],
            'status' => ['required', Rule::in(['pending', 'confirmed', 'collected', 'completed', 'cancelled'])],
        ]);

        $updateData = [
            'status' => $validated['status'],
            'updated_at' => now(),
        ];

        // Add timestamps for status changes
        if ($validated['status'] === 'confirmed') {
            $updateData['confirmed_at'] = now();
        } elseif ($validated['status'] === 'collected') {
            $updateData['collected_at'] = now();
            // If not already confirmed, confirm it too
            $updateData['confirmed_at'] = DB::raw('COALESCE(confirmed_at, NOW())');
        }

        $updated = Booking::whereIn('id', $validated['booking_ids'])->update($updateData);

        return redirect()->back()
            ->with('success', "{$updated} bookings updated successfully.");
    }

    /**
     * Bulk update method (alternative name used in frontend)
     */
    public function bulkUpdate(Request $request): RedirectResponse
    {
        return $this->bulkStatusUpdate($request);
    }

    public function bulkUpdateStatus(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'booking_ids' => ['required', 'array'],
            'booking_ids.*' => ['exists:bookings,id'],
            'status' => ['required', Rule::in(['pending', 'confirmed', 'collected', 'completed', 'cancelled'])],
        ]);

        $updated = Booking::whereIn('id', $validated['booking_ids'])->update([
            'status' => $validated['status'],
            'updated_at' => now(),
        ]);

        return redirect()->back()
            ->with('success', "{$updated} bookings updated successfully.");
    }

    public function bulkDelete(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'booking_ids' => ['required', 'array'],
            'booking_ids.*' => ['exists:bookings,id'],
        ]);

        $deleted = Booking::whereIn('id', $validated['booking_ids'])
            ->whereNotIn('status', ['confirmed', 'collected'])
            ->delete();

        return redirect()->back()
            ->with('success', "{$deleted} bookings deleted successfully.");
    }

    public function export(Request $request)
    {
        $query = Booking::with(['user', 'practice']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('booking_reference', 'like', "%{$search}%")
                  ->orWhere('tracking_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($userQuery) use ($search) {
                      $userQuery->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('waste_type')) {
            $query->where('waste_type', $request->waste_type);
        }

        $bookings = $query->get();

        $csvData = "ID,Booking Reference,Tracking Number,User,Practice,Pickup Date,Pickup Time,Waste Type,Estimated Weight,Container Quantity,Status,Created At\n";
        
        foreach ($bookings as $booking) {
            $csvData .= implode(',', [
                $booking->id,
                $booking->booking_reference,
                $booking->tracking_number,
                $booking->user->name,
                $booking->practice->name,
                $booking->pickup_date->format('Y-m-d'),
                $booking->pickup_time->format('H:i'),
                $booking->waste_type,
                $booking->estimated_weight,
                $booking->container_quantity,
                $booking->status,
                $booking->created_at->format('Y-m-d H:i:s'),
            ]) . "\n";
        }

        return response($csvData, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="bookings-' . date('Y-m-d-H-i-s') . '.csv"',
        ]);
    }

        /**
     * Show only pending bookings
     */
    public function pending(Request $request): Response
    {
        return $this->getBookingsByStatus('pending', $request);
    }

    /**
     * Show only confirmed bookings
     */
    public function confirmed(Request $request): Response
    {
        return $this->getBookingsByStatus('confirmed', $request);
    }

    /**
     * Show only cancelled bookings
     */
    public function cancelled(Request $request): Response
    {
        return $this->getBookingsByStatus('cancelled', $request);
    }

    /**
     * Show only collected bookings
     */
    public function collected(Request $request): Response
    {
        return $this->getBookingsByStatus('collected', $request);
    }

    /**
     * Show only completed bookings
     */
    public function completed(Request $request): Response
    {
        return $this->getBookingsByStatus('completed', $request);
    }

    /**
     * Private method to get bookings by specific status
     */
    private function getBookingsByStatus(string $status, Request $request): Response
    {
        $query = Booking::with(['user:id,name,email,phone', 'practice:id,name,type,address,phone'])
            ->where('status', $status)
            ->orderBy('created_at', 'desc');

        // Apply search filters
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('booking_reference', 'like', "%{$search}%")
                  ->orWhere('tracking_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($userQuery) use ($search) {
                      $userQuery->where('name', 'like', "%{$search}%")
                               ->orWhere('email', 'like', "%{$search}%");
                  })
                  ->orWhereHas('practice', function ($practiceQuery) use ($search) {
                      $practiceQuery->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // Apply waste type filter
        if ($request->filled('waste_type')) {
            $query->where('waste_type', $request->waste_type);
        }

        // Apply date filters
        if ($request->filled('pickup_date_from') || $request->filled('date_from')) {
            $dateFrom = $request->pickup_date_from ?: $request->date_from;
            $query->whereDate('pickup_date', '>=', $dateFrom);
        }

        if ($request->filled('pickup_date_to')) {
            $query->whereDate('pickup_date', '<=', $request->pickup_date_to);
        }

        // Apply practice filter
        if ($request->filled('practice_id')) {
            $query->where('practice_id', $request->practice_id);
        }

        // Apply sorting
        if ($request->filled('sort_by')) {
            $direction = $request->sort_direction === 'desc' ? 'desc' : 'asc';
            $query->orderBy($request->sort_by, $direction);
        }

        $bookings = $query->paginate(15)
            ->withQueryString()
            ->through(function ($booking) {
                return [
                    'id' => $booking->id,
                    'booking_reference' => $booking->booking_reference,
                    'tracking_number' => $booking->tracking_number,
                    'pickup_date' => $booking->pickup_date->format('Y-m-d'),
                    'pickup_time' => $booking->pickup_time->format('H:i'),
                    'waste_type' => $booking->waste_type,
                    'estimated_weight' => $booking->estimated_weight,
                    'container_quantity' => $booking->container_quantity,
                    'status' => $booking->status,
                    'special_instructions' => $booking->special_instructions,
                    'notes' => $booking->notes,
                    'confirmed_at' => $booking->confirmed_at?->format('Y-m-d H:i:s'),
                    'collected_at' => $booking->collected_at?->format('Y-m-d H:i:s'),
                    'created_at' => $booking->created_at->format('Y-m-d H:i:s'),
                    'updated_at' => $booking->updated_at->format('Y-m-d H:i:s'),
                    'user' => $booking->user,
                    'practice' => $booking->practice,
                ];
            });

        // Get status-specific stats
        $stats = $this->getStatusSpecificStats($status);

        // Get filter options
        $practices = Practice::select('id', 'name')->orderBy('name')->get();
        $wasteTypes = ['infectious', 'pathological', 'sharps', 'pharmaceutical', 'mixed'];

        // Determine the view component and page title based on status
        $statusInfo = $this->getStatusInfo($status);

        return Inertia::render('Admin/Bookings/StatusView', [
            'bookings' => $bookings,
            'status' => $status,
            'statusInfo' => $statusInfo,
            'stats' => $stats,
            'practices' => $practices,
            'wasteTypes' => $wasteTypes,
            'filters' => $request->only(['search', 'waste_type', 'pickup_date_from', 'pickup_date_to', 'practice_id', 'date_from']),
            'sorting' => $request->only(['sort_by', 'sort_direction']),
        ]);
    }

    /**
     * Get status-specific statistics
     */
    private function getStatusSpecificStats(string $status): array
    {
        $baseQuery = Booking::where('status', $status);
        
        $stats = [
            'total' => $baseQuery->count(),
            'today' => (clone $baseQuery)->whereDate('created_at', today())->count(),
            'this_week' => (clone $baseQuery)->whereBetween('created_at', [
                now()->startOfWeek(), 
                now()->endOfWeek()
            ])->count(),
            'this_month' => (clone $baseQuery)->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)->count(),
        ];

        // Add status-specific metrics
        switch ($status) {
            case 'pending':
                $stats['overdue'] = (clone $baseQuery)
                    ->whereDate('pickup_date', '<', today())->count();
                $stats['upcoming'] = (clone $baseQuery)
                    ->whereDate('pickup_date', '>=', today())
                    ->whereDate('pickup_date', '<=', today()->addDays(7))->count();
                break;

            case 'confirmed':
                $stats['today_pickups'] = (clone $baseQuery)
                    ->whereDate('pickup_date', today())->count();
                $stats['upcoming_pickups'] = (clone $baseQuery)
                    ->whereDate('pickup_date', '>', today())
                    ->whereDate('pickup_date', '<=', today()->addDays(7))->count();
                break;

            case 'cancelled':
                $stats['cancelled_today'] = (clone $baseQuery)
                    ->whereDate('updated_at', today())->count();
                $stats['cancelled_this_week'] = (clone $baseQuery)
                    ->whereBetween('updated_at', [
                        now()->startOfWeek(), 
                        now()->endOfWeek()
                    ])->count();
                break;

            case 'collected':
                $stats['collected_today'] = (clone $baseQuery)
                    ->whereDate('collected_at', today())->count();
                $stats['total_weight'] = (clone $baseQuery)
                    ->sum('estimated_weight');
                break;

            case 'completed':
                $stats['completed_today'] = (clone $baseQuery)
                    ->whereDate('updated_at', today())->count();
                $stats['total_weight'] = (clone $baseQuery)
                    ->sum('estimated_weight');
                break;
        }

        return $stats;
    }

    /**
     * Get status information for display
     */
    private function getStatusInfo(string $status): array
    {
        $statusConfig = [
            'pending' => [
                'title' => 'Pending Bookings',
                'description' => 'Bookings awaiting confirmation',
                'color' => 'yellow',
                'icon' => 'clock',
                'actions' => ['confirm', 'cancel', 'edit']
            ],
            'confirmed' => [
                'title' => 'Confirmed Bookings',
                'description' => 'Bookings confirmed and scheduled for pickup',
                'color' => 'blue',
                'icon' => 'check-circle',
                'actions' => ['mark_collected', 'cancel', 'edit']
            ],
            'cancelled' => [
                'title' => 'Cancelled Bookings',
                'description' => 'Bookings that have been cancelled',
                'color' => 'red',
                'icon' => 'x-circle',
                'actions' => ['view', 'delete']
            ],
            'collected' => [
                'title' => 'Collected Bookings',
                'description' => 'Bookings where waste has been collected',
                'color' => 'green',
                'icon' => 'package',
                'actions' => ['view', 'complete']
            ],
            'completed' => [
                'title' => 'Completed Bookings',
                'description' => 'Fully processed bookings',
                'color' => 'green',
                'icon' => 'check-circle-2',
                'actions' => ['view']
            ]
        ];

        return $statusConfig[$status] ?? [
            'title' => ucfirst($status) . ' Bookings',
            'description' => 'Bookings with ' . $status . ' status',
            'color' => 'gray',
            'icon' => 'file',
            'actions' => ['view']
        ];
    }

    /**
     * Get bookings summary for dashboard
     */
    public function summary(): Response
    {
        $stats = [
            'pending' => [
                'count' => Booking::where('status', 'pending')->count(),
                'overdue' => Booking::where('status', 'pending')
                    ->whereDate('pickup_date', '<', today())->count(),
            ],
            'confirmed' => [
                'count' => Booking::where('status', 'confirmed')->count(),
                'today' => Booking::where('status', 'confirmed')
                    ->whereDate('pickup_date', today())->count(),
            ],
            'collected' => [
                'count' => Booking::where('status', 'collected')->count(),
                'today' => Booking::where('status', 'collected')
                    ->whereDate('collected_at', today())->count(),
            ],
            'cancelled' => [
                'count' => Booking::where('status', 'cancelled')->count(),
                'this_week' => Booking::where('status', 'cancelled')
                    ->whereBetween('updated_at', [
                        now()->startOfWeek(), 
                        now()->endOfWeek()
                    ])->count(),
            ],
            'completed' => [
                'count' => Booking::where('status', 'completed')->count(),
                'this_month' => Booking::where('status', 'completed')
                    ->whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year)->count(),
            ]
        ];

        return Inertia::render('Admin/Bookings/Summary', [
            'stats' => $stats
        ]);
    }
}