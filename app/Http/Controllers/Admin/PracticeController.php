<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Practice;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;


class PracticeController extends Controller {

  public function index(Request $request){
    $query = Practice::with('user');

    // Search functionality
    if ($request->has('search') && $request->search) {
      $search = $request->search;
      $query->where(function ($q) use ($search) {
        $q->where('name', 'like', "%{$search}%")
          ->orWhere('registration_number', 'like', "%{$search}%")
          ->orWhere('email', 'like', "%{$search}%")
          ->orWhere('phone', 'like', "%{$search}%");
      });
    }

    // Filter by type
    if ($request->has('type') && $request->type) {
      $query->where('type', $request->type);
    }

    // Filter by status
    if ($request->has('status') && $request->status !== '') {
      $query->where('is_active', $request->status);
    }

    // Sort
    $sortBy = $request->get('sort_by', 'created_at');
    $sortDir = $request->get('sort_dir', 'desc');
    $query->orderBy($sortBy, $sortDir);

    $practices = $query->paginate(15);

    return Inertia::render('Admin/Practices/Index',[
      'practices' => $practices,
      'filters' => $request->only(['search', 'status', 'sort', 'direction']),
    ]);
  }
  public function create(){
    $users = Practice::select('id', 'name', 'email')->get();
    return Inertia::render('Admin/Practices/Create',['users'=>$users]);
  }

  public function store(Request $request)
  {
    $validator = Validator::make($request->all(), [
      'user_id' => 'required|exists:users,id',
      'name' => 'required|string|max:255',
      'registration_number' => 'required|string|max:100|unique:practices,registration_number',
      'address' => 'required|string|max:500',
      'phone' => 'required|string|max:20',
      'email' => 'required|email|max:255|unique:practices,email',
      'type' => 'required|string|max:100',
      'is_active' => 'boolean'
    ]);

    if ($validator->fails()) {
      return redirect()->back()
          ->withErrors($validator)
          ->withInput();
    }

    $practice = Practice::create($request->all());

    return redirect()->route('admin.practices.index')
        ->with('success', 'Practice created successfully.');
  }

  public function show(Practice $practice){
    $practice->load(['user', 'bookings' => function ($query) {
      $query->latest()->take(10);
    }]);
  }

  public function edit(Practice $practice){
    $users = Practice::select('id', 'name', 'email')->get();
    return Inertia::render('Admin/Practices/Edit', [
      'practice', 'users'
    ]);
  }

  public function update(Request $request, Practice $practice) {
    $validator = Validator::make($request->all(), [
      'user_id' => 'required|exists:users,id',
      'name' => 'required|string|max:255',
      'registration_number' => 'required|string|max:100|unique:practices,registration_number,' . $practice->id,
      'address' => 'required|string|max:500',
      'phone' => 'required|string|max:20',
      'email' => 'required|email|max:255|unique:practices,email,' . $practice->id,
      'type' => 'required|string|max:100',
      'is_active' => 'boolean'
    ]);

    if ($validator->fails()) {
      return redirect()->back()
          ->withErrors($validator)
          ->withInput();
    }

    $practice->update($request->all());

    return redirect()->route('admin.practices.index')
        ->with('success', 'Practice updated successfully.');
  }

  public function destroy(Practice $practice)
  {
    if ($practice->bookings()->count() > 0) {
      return redirect()->route('admin.practices.index')
          ->with('error', 'Cannot delete practice with existing bookings.');
    }

    $practice->delete();

    return redirect()->route('admin.practices.index')
        ->with('success', 'Practice deleted successfully.');
  }

  /**
   * Toggle the active status of the practice.
   */
  public function toggleStatus(Practice $practice)
  {
    $practice->update(['is_active' => !$practice->is_active]);

    $status = $practice->is_active ? 'activated' : 'deactivated';

    return redirect()->back()
        ->with('success', "Practice {$status} successfully.");
  }

  /**
   * Get practices for AJAX requests (e.g., for select dropdowns).
   */
  public function getPractices(Request $request)
  {
    $query = Practice::query();

    if ($request->has('search') && $request->search) {
        $query->where('name', 'like', "%{$request->search}%");
    }

    if ($request->has('active_only') && $request->active_only) {
        $query->where('is_active', true);
    }

    $practices = $query->select('id', 'name', 'registration_number')
        ->limit(10)
        ->get();

    return response()->json($practices);
  }

  /**
   * Bulk update practices status.
   */
  public function bulkUpdateStatus(Request $request)
  {
    $validator = Validator::make($request->all(), [
      'practice_ids' => 'required|array',
      'practice_ids.*' => 'exists:practices,id',
      'status' => 'required|boolean'
    ]);

    if ($validator->fails()) {
      return response()->json([
        'success' => false,
        'message' => 'Invalid data provided.'
      ], 422);
    }

    $updated = Practice::whereIn('id', $request->practice_ids)
        ->update(['is_active' => $request->status]);

    $status = $request->status ? 'activated' : 'deactivated';

    return response()->json([
      'success' => true,
      'message' => "{$updated} practices {$status} successfully."
    ]);
  }
}
