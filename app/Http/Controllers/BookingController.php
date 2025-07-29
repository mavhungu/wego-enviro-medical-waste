<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Practice;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BookingController extends Controller
{
  public function index()
  {
    $bookings = auth()->user()->bookings()
      ->with('practice')
      ->orderBy('created_at', 'desc')
      ->paginate(10);

    return Inertia::render('Users/Bookings/Index', [
      'bookings' => $bookings,
    ]);
  }

  public function pending(){
    $bookings = auth()->user()->bookings()
    ->with('practice')
    ->where('status', 'pending')
    ->latest()
    ->paginate(10);

    return Inertia::render('Users/Bookings/Pending',[
      'bookings' => $bookings
    ]);
  }

  public function confirmed(){
    $bookings = auth()->user()->bookings()
    ->with('practice')
    ->where('status', 'confirmed')
    ->latest()
    ->paginate(10);

    return Inertia::render('Users/Bookings/Confirmed',[
      'bookings' => $bookings
    ]);
  }

  public function create()
  {
    $practices = auth()->user()->practices()
      ->where('is_active', true)
      ->get(['id', 'name', 'address']);

    return Inertia::render('Users/Bookings/Create', [
      'practices' => $practices,
    ]);
  }

  public function store(Request $request)
  {
    $validated = $request->validate([
      'practice_id' => 'required|exists:practices,id',
      'pickup_date' => 'required|date|after:today',
      'pickup_time' => 'required|date_format:H:i',
      'waste_type' => 'required|in:infectious,pathological,sharps,pharmaceutical,mixed',
      'estimated_weight' => 'required|numeric|min:0.1',
      'special_instructions' => 'nullable|string',
    ]);

    // Verify practice belongs to user
    $practice = Practice::where('id', $validated['practice_id'])
      ->where('user_id', auth()->id())
      ->firstOrFail();

    $validated['user_id'] = auth()->id();

    Booking::create($validated);

    return redirect()->route('bookings.index')
      ->with('success', 'Booking created successfully.');
  }

  public function show(Booking $booking)
  {
    //$this->authorize('view', $booking);

    $booking->load('practice');

    return Inertia::render('Users/Bookings/Show', [
      'booking' => $booking,
    ]);
  }

  public function edit(Booking $booking)
  {
    //$this->authorize('update', $booking);

    if (!in_array($booking->status, ['pending', 'confirmed'])) {
      return redirect()->route('bookings.index')
        ->with('error', 'Cannot edit booking in current status.');
    }

    $practices = auth()->user()->practices()
      ->where('is_active', true)
      ->get(['id', 'name', 'address']);

    return Inertia::render('Users/Bookings/Edit', [
      'booking' => $booking,
      'practices' => $practices,
    ]);
  }

  public function update(Request $request, Booking $booking)
  {
    //$this->authorize('update', $booking);

    if (!in_array($booking->status, ['pending', 'confirmed'])) {
      return redirect()->route('bookings.index')
        ->with('error', 'Cannot update booking in current status.');
    }

    $validated = $request->validate([
      'practice_id' => 'required|exists:practices,id',
      'pickup_date' => 'required|date|after:today',
      'pickup_time' => 'required|date_format:H:i',
      'waste_type' => 'required|in:infectious,pathological,sharps,pharmaceutical,mixed',
      'estimated_weight' => 'required|numeric|min:0.1',
      'special_instructions' => 'nullable|string',
    ]);

    // Verify practice belongs to user
    Practice::where('id', $validated['practice_id'])
      ->where('user_id', auth()->id())
      ->firstOrFail();

    $booking->update($validated);

    return redirect()->route('bookings.index')
      ->with('success', 'Booking updated successfully.');
  }

  public function destroy(Booking $booking)
  {
    //$this->authorize('delete', $booking);

    if (!in_array($booking->status, ['pending', 'confirmed'])) {
      return redirect()->route('bookings.index')
        ->with('error', 'Cannot cancel booking in current status.');
    }

    $booking->update(['status' => 'cancelled']);

    return redirect()->route('bookings.index')
      ->with('success', 'Booking cancelled successfully.');
  }

}
