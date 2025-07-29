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
use Carbon\Carbon;

class AnalyticsController extends Controller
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

  /**
   * Display analytics dashboard
   */
  public function index(Request $request): Response
  {
    $period = $request->get('period', '30'); // days
    $startDate = now()->subDays($period);

    $analytics = [
      'overview' => $this->getOverviewStats($startDate),
      'bookings' => $this->getBookingAnalytics($startDate),
      'waste' => $this->getWasteAnalytics($startDate),
      'practices' => $this->getPracticeAnalytics($startDate),
      'trends' => $this->getTrendAnalytics($startDate),
      'performance' => $this->getPerformanceMetrics($startDate),
    ];

    $periodOptions = [
      '7' => 'Last 7 days',
      '30' => 'Last 30 days',
      '90' => 'Last 90 days',
      '365' => 'Last year'
    ];

    return Inertia::render('Admin/Analytics/Index', [
      'analytics' => $analytics,
      'period' => $period,
      'periodOptions' => $periodOptions,
    ]);
  }

  /**
   * Generate detailed reports
   */
  public function reports(Request $request): Response
  {
    $reportType = $request->get('type', 'bookings');
    $startDate = $request->get('start_date', now()->subDays(30)->format('Y-m-d'));
    $endDate = $request->get('end_date', now()->format('Y-m-d'));

    $reports = [];

    switch ($reportType) {
      case 'bookings':
        $reports = $this->getBookingReports($startDate, $endDate);
        break;
      case 'waste':
        $reports = $this->getWasteReports($startDate, $endDate);
        break;
      case 'practices':
        $reports = $this->getPracticeReports($startDate, $endDate);
        break;
      case 'financial':
        $reports = $this->getFinancialReports($startDate, $endDate);
        break;
    }

    $reportTypes = [
      'bookings' => 'Booking Reports',
      'waste' => 'Waste Management Reports',
      'practices' => 'Practice Reports',
      'financial' => 'Financial Reports'
    ];

    return Inertia::render('Admin/Analytics/Reports', [
      'reports' => $reports,
      'reportType' => $reportType,
      'reportTypes' => $reportTypes,
      'startDate' => $startDate,
      'endDate' => $endDate,
    ]);
  }

  /**
   * Export analytics data
   */
  public function export(Request $request)
  {
    $type = $request->get('type', 'overview');
    $format = $request->get('format', 'csv');
    $startDate = $request->get('start_date', now()->subDays(30)->format('Y-m-d'));
    $endDate = $request->get('end_date', now()->format('Y-m-d'));

    $data = $this->getExportData($type, $startDate, $endDate);

    if ($format === 'csv') {
      return $this->exportToCsv($data, $type);
    }

    // Add PDF export logic here if needed
    return response()->json(['error' => 'Format not supported'], 400);
  }

  /**
   * Get overview statistics
   */
  private function getOverviewStats(Carbon $startDate): array
  {
    $totalBookings = Booking::where('created_at', '>=', $startDate)->count();
    $previousPeriodBookings = Booking::where('created_at', '>=', $startDate->copy()->subDays($startDate->diffInDays(now())))->where('created_at', '<', $startDate)->count();

    return [
      'total_bookings' => $totalBookings,
      'booking_growth' => $this->calculateGrowthRate($totalBookings, $previousPeriodBookings),
      'total_weight' => Booking::where('created_at', '>=', $startDate)->sum('estimated_weight'),
      'average_weight' => Booking::where('created_at', '>=', $startDate)->avg('estimated_weight'),
      'completion_rate' => $this->getCompletionRate($startDate),
      'active_practices' => Practice::whereHas('bookings', function ($query) use ($startDate) {
        $query->where('created_at', '>=', $startDate);
      })->count(),
      'new_users' => User::where('created_at', '>=', $startDate)->where('role', 'user')->count(),
    ];
  }

  /**
   * Get booking analytics
   */
  private function getBookingAnalytics(Carbon $startDate): array
  {
    $bookingsByStatus = Booking::where('created_at', '>=', $startDate)
      ->selectRaw('status, COUNT(*) as count')
      ->groupBy('status')
      ->pluck('count', 'status')
      ->toArray();

    $dailyBookings = Booking::where('created_at', '>=', $startDate)
      ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
      ->groupBy('date')
      ->orderBy('date')
      ->get()
      ->mapWithKeys(function ($item) {
        return [$item->date => $item->count];
      });

    $averageProcessingTime = $this->getAverageProcessingTime($startDate);

    return [
      'by_status' => $bookingsByStatus,
      'daily_trend' => $dailyBookings,
      'average_processing_time' => $averageProcessingTime,
      'peak_booking_hours' => $this->getPeakBookingHours($startDate),
    ];
  }

  /**
   * Get waste analytics
   */
  private function getWasteAnalytics(Carbon $startDate): array
  {
    $wasteByType = Booking::where('created_at', '>=', $startDate)
      ->selectRaw('waste_type, COUNT(*) as count, SUM(estimated_weight) as total_weight')
      ->groupBy('waste_type')
      ->get()
      ->keyBy('waste_type');

    $monthlyWasteVolume = Booking::where('created_at', '>=', $startDate->copy()->subMonths(12))
      ->selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, SUM(estimated_weight) as total_weight')
      ->groupBy('month')
      ->orderBy('month')
      ->pluck('total_weight', 'month');

    return [
      'by_type' => $wasteByType,
      'monthly_volume' => $monthlyWasteVolume,
      'total_weight_processed' => Booking::where('status', 'completed')->where('created_at', '>=', $startDate)->sum('estimated_weight'),
      'average_container_quantity' => Booking::where('created_at', '>=', $startDate)->avg('container_quantity'),
    ];
  }

  /**
   * Get practice analytics
   */
  private function getPracticeAnalytics(Carbon $startDate): array
  {
    $topPractices = Practice::withCount(['bookings' => function ($query) use ($startDate) {
      $query->where('created_at', '>=', $startDate);
    }])
      ->having('bookings_count', '>', 0)
      ->orderBy('bookings_count', 'desc')
      ->limit(10)
      ->get();

    $practicesByType = Practice::selectRaw('type, COUNT(*) as count')
      ->groupBy('type')
      ->pluck('count', 'type');

    return [
      'top_practices' => $topPractices,
      'by_type' => $practicesByType,
      'average_bookings_per_practice' => $topPractices->avg('bookings_count'),
    ];
  }

  /**
   * Get trend analytics
   */
  private function getTrendAnalytics(Carbon $startDate): array
  {
    $weeklyTrend = Booking::where('created_at', '>=', $startDate->copy()->subWeeks(12))
      ->selectRaw('WEEK(created_at) as week, YEAR(created_at) as year, COUNT(*) as count')
      ->groupBy('week', 'year')
      ->orderBy('year')
      ->orderBy('week')
      ->get();

    return [
      'weekly_bookings' => $weeklyTrend,
      'seasonal_patterns' => $this->getSeasonalPatterns(),
      'day_of_week_distribution' => $this->getDayOfWeekDistribution($startDate),
    ];
  }

  /**
   * Get performance metrics
   */
  private function getPerformanceMetrics(Carbon $startDate): array
  {
    $totalBookings = Booking::where('created_at', '>=', $startDate)->count();
    $completedBookings = Booking::where('created_at', '>=', $startDate)->where('status', 'completed')->count();
    $cancelledBookings = Booking::where('created_at', '>=', $startDate)->where('status', 'cancelled')->count();

    return [
      'completion_rate' => $totalBookings > 0 ? round(($completedBookings / $totalBookings) * 100, 2) : 0,
      'cancellation_rate' => $totalBookings > 0 ? round(($cancelledBookings / $totalBookings) * 100, 2) : 0,
      'on_time_collection_rate' => $this->getOnTimeCollectionRate($startDate),
      'customer_satisfaction' => $this->getCustomerSatisfactionScore($startDate),
    ];
  }

  /**
   * Helper methods
   */
  private function calculateGrowthRate($current, $previous): float
  {
    if ($previous == 0) return $current > 0 ? 100 : 0;
    return round((($current - $previous) / $previous) * 100, 2);
  }

  private function getCompletionRate(Carbon $startDate): float
  {
    $total = Booking::where('created_at', '>=', $startDate)->count();
    $completed = Booking::where('created_at', '>=', $startDate)->where('status', 'completed')->count();

    return $total > 0 ? round(($completed / $total) * 100, 2) : 0;
  }

  private function getAverageProcessingTime(Carbon $startDate): float
  {
    $completedBookings = Booking::where('created_at', '>=', $startDate)
      ->where('status', 'completed')
      ->whereNotNull('collected_at')
      ->get();

    if ($completedBookings->isEmpty()) {
      return 0;
    }

    $totalHours = $completedBookings->sum(function ($booking) {
      return $booking->created_at->diffInHours($booking->collected_at);
    });

    return round($totalHours / $completedBookings->count(), 2);
  }

  private function getPeakBookingHours(Carbon $startDate): array
  {
    return Booking::where('created_at', '>=', $startDate)
      ->selectRaw('HOUR(created_at) as hour, COUNT(*) as count')
      ->groupBy('hour')
      ->orderBy('count', 'desc')
      ->limit(5)
      ->pluck('count', 'hour')
      ->toArray();
  }

  private function getSeasonalPatterns(): array
  {
    return Booking::selectRaw('MONTH(created_at) as month, COUNT(*) as count')
      ->where('created_at', '>=', now()->subYear())
      ->groupBy('month')
      ->orderBy('month')
      ->pluck('count', 'month')
      ->toArray();
  }

  private function getDayOfWeekDistribution(Carbon $startDate): array
  {
    return Booking::where('created_at', '>=', $startDate)
      ->selectRaw('DAYOFWEEK(created_at) as day, COUNT(*) as count')
      ->groupBy('day')
      ->orderBy('day')
      ->pluck('count', 'day')
      ->toArray();
  }

  private function getOnTimeCollectionRate(Carbon $startDate): float
  {
    $totalCollected = Booking::where('created_at', '>=', $startDate)
      ->where('status', 'collected')
      ->count();

    $onTimeCollected = Booking::where('created_at', '>=', $startDate)
      ->where('status', 'collected')
      ->whereColumn('collected_at', '<=', 'pickup_date')
      ->count();

    return $totalCollected > 0 ? round(($onTimeCollected / $totalCollected) * 100, 2) : 0;
  }

  private function getCustomerSatisfactionScore(Carbon $startDate): float
  {
    // Placeholder - implement based on your feedback system
    return 4.2; // Example score out of 5
  }

  /**
   * Report generation methods
   */
  private function getBookingReports(string $startDate, string $endDate): array
  {
    return [
      'summary' => Booking::whereBetween('created_at', [$startDate, $endDate])
        ->selectRaw('
                    COUNT(*) as total_bookings,
                    SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed,
                    SUM(CASE WHEN status = "cancelled" THEN 1 ELSE 0 END) as cancelled,
                    SUM(estimated_weight) as total_weight,
                    AVG(estimated_weight) as avg_weight
                ')
        ->first(),
      'daily_breakdown' => Booking::whereBetween('created_at', [$startDate, $endDate])
        ->selectRaw('DATE(created_at) as date, COUNT(*) as bookings, SUM(estimated_weight) as weight')
        ->groupBy('date')
        ->orderBy('date')
        ->get(),
    ];
  }

  private function getWasteReports(string $startDate, string $endDate): array
  {
    return [
      'by_type' => Booking::whereBetween('created_at', [$startDate, $endDate])
        ->selectRaw('waste_type, COUNT(*) as bookings, SUM(estimated_weight) as total_weight')
        ->groupBy('waste_type')
        ->get(),
      'environmental_impact' => $this->calculateEnvironmentalImpact($startDate, $endDate),
    ];
  }

  private function getPracticeReports(string $startDate, string $endDate): array
  {
    return [
      'top_generators' => Practice::withCount(['bookings' => function ($query) use ($startDate, $endDate) {
        $query->whereBetween('created_at', [$startDate, $endDate]);
      }])
        ->with(['bookings' => function ($query) use ($startDate, $endDate) {
          $query->whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('practice_id, SUM(estimated_weight) as total_weight')
            ->groupBy('practice_id');
        }])
        ->having('bookings_count', '>', 0)
        ->orderBy('bookings_count', 'desc')
        ->limit(20)
        ->get(),
    ];
  }

  private function getFinancialReports(string $startDate, string $endDate): array
  {
    // Placeholder for financial calculations
    return [
      'revenue_summary' => [
        'total_revenue' => 0, // Calculate based on your pricing model
        'avg_booking_value' => 0,
        'monthly_recurring' => 0,
      ]
    ];
  }

  private function calculateEnvironmentalImpact(string $startDate, string $endDate): array
  {
    $totalWeight = Booking::whereBetween('created_at', [$startDate, $endDate])
      ->where('status', 'completed')
      ->sum('estimated_weight');

    return [
      'waste_diverted' => $totalWeight,
      'co2_saved' => round($totalWeight * 0.5, 2), // Example calculation
      'landfill_avoided' => round($totalWeight * 0.8, 2), // Example calculation
    ];
  }

  private function getExportData(string $type, string $startDate, string $endDate): array
  {
    switch ($type) {
      case 'bookings':
        return Booking::with(['user:id,name,email', 'practice:id,name'])
          ->whereBetween('created_at', [$startDate, $endDate])
          ->get()
          ->map(function ($booking) {
            return [
              'ID' => $booking->id,
              'Reference' => $booking->booking_reference,
              'User' => $booking->user->name,
              'Practice' => $booking->practice->name,
              'Pickup Date' => $booking->pickup_date->format('Y-m-d'),
              'Waste Type' => $booking->waste_type,
              'Weight (kg)' => $booking->estimated_weight,
              'Status' => $booking->status,
              'Created At' => $booking->created_at->format('Y-m-d H:i:s'),
            ];
          })
          ->toArray();

      default:
        return [];
    }
  }

  private function exportToCsv(array $data, string $type)
  {
    if (empty($data)) {
      return response('No data available for export', 400);
    }

    $headers = array_keys($data[0]);
    $csvContent = implode(',', $headers) . "\n";

    foreach ($data as $row) {
      $csvContent .= implode(',', array_map(function ($value) {
        return '"' . str_replace('"', '""', $value) . '"';
      }, $row)) . "\n";
    }

    return response($csvContent, 200, [
      'Content-Type' => 'text/csv',
      'Content-Disposition' => "attachment; filename=\"{$type}_analytics_" . date('Y-m-d_H-i-s') . ".csv\"",
    ]);
  }
}
