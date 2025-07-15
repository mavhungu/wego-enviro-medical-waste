<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Booking;
use Inertia\Inertia;

class BookingController extends Controller
{
  /*public function __construct()
  {
      $this->middleware('admin');
  }*/

  public function index()
  {
    $bookings = Booking::with(['user', 'practice'])
        ->orderBy('created_at', 'desc')
        ->paginate(15);

    return Inertia::render('Admin/Bookings/Index', [
      'bookings' => $bookings,
    ]);
  }

  public function show(Booking $booking)
  {
    $booking->load(['user', 'practice']);

    return Inertia::render('Admin/Bookings/Show', [
        'booking' => $booking,
    ]);
  }

  public function updateStatus(Request $request, Booking $booking)
  {
    $validated = $request->validate([
        'status' => 'required|in:pending,confirmed,collected,completed,cancelled',
        'notes' => 'nullable|string',
    ]);

    $updateData = $validated;

    if ($validated['status'] === 'confirmed' && $booking->status === 'pending') {
        $updateData['confirmed_at'] = now();
    }

    if ($validated['status'] === 'collected' && $booking->status === 'confirmed') {
        $updateData['collected_at'] = now();
    }

    $booking->update($updateData);

    return redirect()->route('admin.bookings.show', $booking)
        ->with('success', 'Booking status updated successfully.');
  }
}
