<?php

namespace App\Http\Controllers;

use App\Models\Practice;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PracticeController extends Controller
{
    public function index()
    {
        $practices = auth()->user()->practices()
            ->withCount('bookings')
            ->paginate(10);

        return Inertia::render('Users/Practices/Index', [
            'practices' => $practices,
        ]);
    }

    public function create()
    {
        return Inertia::render('Users/Practices/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'registration_number' => 'required|string|unique:practices',
            'address' => 'required|string',
            'phone' => 'required|string',
            'email' => 'required|email',
            'type' => 'required|in:hospital,clinic,dental,laboratory,pharmacy,other',
        ]);

        $validated['user_id'] = auth()->id();

        Practice::create($validated);

        return redirect()->route('practices.index')
            ->with('success', 'Practice created successfully.');
    }

    public function show(Practice $practice)
    {
        //$this->authorize('view', $practice);

        $practice->load(['bookings' => function ($query) {
            $query->orderBy('created_at', 'desc');
        }]);

        return Inertia::render('Users/Practices/Show', [
            'practice' => $practice,
        ]);
    }

    public function edit(Practice $practice)
    {
        //$this->authorize('update', $practice);

        return Inertia::render('Users/Practices/Edit', [
            'practice' => $practice,
        ]);
    }

    public function update(Request $request, Practice $practice)
    {
        //$this->authorize('update', $practice);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'registration_number' => 'required|string|unique:practices,registration_number,' . $practice->id,
            'address' => 'required|string',
            'phone' => 'required|string',
            'email' => 'required|email',
            'type' => 'required|in:hospital,clinic,dental,laboratory,pharmacy,other',
            'is_active' => 'boolean',
        ]);

        $practice->update($validated);

        return redirect()->route('practices.index')
            ->with('success', 'Practice updated successfully.');
    }

    public function destroy(Practice $practice)
    {
        $this->authorize('delete', $practice);

        $practice->delete();

        return redirect()->route('practices.index')
            ->with('success', 'Practice deleted successfully.');
    }
}
