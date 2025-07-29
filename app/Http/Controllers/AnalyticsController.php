<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Booking;
use App\Models\Practice;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnalyticsController extends Controller
{
  public function index(Request $request): Response
  {
    $request->validate([
      'period' => 'in:7,30,90,365',
    ]);

    $period = $request->get('period', '30');
    $startDate = now()->subDays($period);

    $analytics = [
      'overview' => $this->getOverviewStats($startDate),
      'bookings' => $this->getBookingAnalytics($startDate),
      'waste' => $this->getWasteAnalytics($startDate),
      'practices' => $this->getPracticeAnalytics($startDate),
      'trends' => $this->getTrendAnalytics($startDate),
      'performance' => $this->getPerformanceMetrics($startDate),
    ];

    Log::debug('Analytics data sent to frontend', ['analytics' => $analytics]);

    return Inertia::render('Admin/Analytics/Index', [
      'analytics' => $analytics,
      'period' => $period,
      'periodOptions' => [
        '7' => 'Last 7 days',
        '30' => 'Last 30 days',
        '90' => 'Last 90 days',
        '365' => 'Last year'
      ],
    ]);
  }

  /**
   * Display detailed reports
   */
  public function reports(Request $request): Response
  {
    $request->validate([
      'type' => 'in:bookings,waste,practices,financial',
      'start_date' => 'date|before_or_equal:end_date',
      'end_date' => 'date|after_or_equal:start_date',
    ]);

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
  public function export(Request $request): StreamedResponse|JsonResponse
  {
    $request->validate([
      'type' => 'required|in:bookings,waste,practices,financial,overview',
      'format' => 'required|in:csv',
      'start_date' => 'required|date|before_or_equal:end_date',
      'end_date' => 'required|date|after_or_equal:start_date',
    ]);

    $type = $request->get('type', 'overview');
    $format = $request->get('format', 'csv');
    $startDate = $request->get('start_date');
    $endDate = $request->get('end_date');

    try {
      $data = $this->getExportData($type, $startDate, $endDate);

      if ($format === 'csv') {
        return $this->exportToCsv($data, $type);
      }

      return response()->json(['error' => 'Format not supported'], 400);
    } catch (\Exception $e) {
      Log::error('Export failed', ['error' => $e->getMessage(), 'type' => $type]);
      return response()->json(['error' => 'Export failed'], 500);
    }
  }

  /**
   * Get overview statistics
   */
  private function getOverviewStats(Carbon $startDate): array
  {
    $totalBookings = Booking::where('created_at', '>=', $startDate)->count();
    $periodDays = $startDate->diffInDays(now());
    $previousStartDate = $startDate->copy()->subDays($periodDays);

    $previousPeriodBookings = Booking::whereBetween('created_at', [$previousStartDate, $startDate])
      ->count();

    return [
      'total_bookings' => (int) $totalBookings,
      'booking_growth' => $this->calculateGrowthRate($totalBookings, $previousPeriodBookings),
      'total_weight' => (float) Booking::where('created_at', '>=', $startDate)->sum('estimated_weight') ?: 0,
      'average_weight' => (float) Booking::where('created_at', '>=', $startDate)->avg('estimated_weight') ?: 0,
      'completion_rate' => $this->getCompletionRate($startDate),
      'active_practices' => (int) Practice::whereHas('bookings', function ($query) use ($startDate) {
        $query->where('created_at', '>=', $startDate);
      })->count(),
      'new_users' => (int) User::where('created_at', '>=', $startDate)->where('role', 'user')->count(),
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
      ->map(function ($value) {
        return (int) $value;
      })->toArray();

    $dailyBookings = Booking::where('created_at', '>=', $startDate)
      ->selectRaw('DATE(created_at) as date, COUNT(*) as count')
      ->groupBy('date')
      ->orderBy('date')
      ->get()
      ->mapWithKeys(function ($item) {
        return [$item->date => (int) $item->count];
      })->toArray();

    return [
      'by_status' => $bookingsByStatus,
      'daily_trend' => $dailyBookings,
      'average_processing_time' => $this->getAverageProcessingTime($startDate),
      'peak_booking_hours' => $this->getPeakBookingHours($startDate),
    ];
  }

  /**
   * Get waste analytics
   */
  private function getWasteAnalytics(Carbon $startDate): array
  {
    $wasteByType = Booking::where('created_at', '>=', $startDate)
      ->selectRaw('waste_type, COUNT(*) as count, COALESCE(SUM(estimated_weight), 0) as total_weight')
      ->groupBy('waste_type')
      ->get()
      ->map(function ($item) {
        return [
          'waste_type' => $item->waste_type ?? 'Unknown',
          'count' => (int) $item->count,
          'total_weight' => (float) $item->total_weight,
        ];
      })->toArray();

    $monthlyWasteVolume = Booking::where('created_at', '>=', $startDate->copy()->subMonths(12))
      ->selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, COALESCE(SUM(estimated_weight), 0) as total_weight')
      ->groupBy('month')
      ->orderBy('month')
      ->pluck('total_weight', 'month')
      ->map(function ($value) {
        return (float) $value;
      })->toArray();

    $wasteData = [
      'by_type' => $wasteByType,
      'monthly_volume' => $monthlyWasteVolume,
      'total_weight_processed' => (float) Booking::where('status', 'completed')
        ->where('created_at', '>=', $startDate)
        ->sum('estimated_weight') ?: 0,
      'average_container_quantity' => (float) Booking::where('created_at', '>=', $startDate)
        ->avg('container_quantity') ?: 0,
    ];

    Log::debug('Waste analytics data', ['waste' => $wasteData]);

    return $wasteData;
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
      ->pluck('count', 'type')
      ->map(function ($value) {
        return (int) $value;
      })->toArray();

    return [
      'top_practices' => $topPractices->map(function ($practice) {
        return [
          'id' => $practice->id,
          'name' => $practice->name,
          'bookings_count' => (int) $practice->bookings_count,
        ];
      })->toArray(),
      'by_type' => $practicesByType,
      'average_bookings_per_practice' => $topPractices->count() > 0 ? (float) $topPractices->avg('bookings_count') : 0,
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
      ->get()
      ->map(function ($item) {
        return [
          'week' => (int) $item->week,
          'year' => (int) $item->year,
          'count' => (int) $item->count,
        ];
      })->toArray();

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
      ->map(function ($value) {
        return (int) $value;
      })->toArray();
  }

  private function getSeasonalPatterns(): array
  {
    return Booking::selectRaw('MONTH(created_at) as month, COUNT(*) as count')
      ->where('created_at', '>=', now()->subYear())
      ->groupBy('month')
      ->orderBy('month')
      ->pluck('count', 'month')
      ->map(function ($value) {
        return (int) $value;
      })->toArray();
  }

  private function getDayOfWeekDistribution(Carbon $startDate): array
  {
    return Booking::where('created_at', '>=', $startDate)
      ->selectRaw('DAYOFWEEK(created_at) as day, COUNT(*) as count')
      ->groupBy('day')
      ->orderBy('day')
      ->pluck('count', 'day')
      ->map(function ($value) {
        return (int) $value;
      })->toArray();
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
    return 4.2; // Placeholder - implement actual satisfaction tracking
  }

  /**
   * Report generation methods
   */
  private function getBookingReports(string $startDate, string $endDate): array
  {
    $summary = Booking::whereBetween('created_at', [$startDate, $endDate])
      ->selectRaw('
                COUNT(*) as total_bookings,
                SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = "cancelled" THEN 1 ELSE 0 END) as cancelled,
                COALESCE(SUM(estimated_weight), 0) as total_weight,
                COALESCE(AVG(estimated_weight), 0) as avg_weight
            ')
      ->first();

    return [
      'summary' => [
        'total_bookings' => (int) $summary->total_bookings,
        'completed' => (int) $summary->completed,
        'cancelled' => (int) $summary->cancelled,
        'total_weight' => (float) $summary->total_weight,
        'avg_weight' => (float) $summary->avg_weight,
      ],
      'daily_breakdown' => Booking::whereBetween('created_at', [$startDate, $endDate])
        ->selectRaw('DATE(created_at) as date, COUNT(*) as bookings, COALESCE(SUM(estimated_weight), 0) as weight')
        ->groupBy('date')
        ->orderBy('date')
        ->get()
        ->map(function ($item) {
          return [
            'date' => $item->date,
            'bookings' => (int) $item->bookings,
            'weight' => (float) $item->weight,
          ];
        })->toArray(),
    ];
  }

  private function getWasteReports(string $startDate, string $endDate): array
  {
    return [
      'by_type' => Booking::whereBetween('created_at', [$startDate, $endDate])
        ->selectRaw('waste_type, COUNT(*) as bookings, COALESCE(SUM(estimated_weight), 0) as total_weight')
        ->groupBy('waste_type')
        ->get()
        ->map(function ($item) {
          return [
            'waste_type' => $item->waste_type,
            'bookings' => (int) $item->bookings,
            'total_weight' => (float) $item->total_weight,
          ];
        })->toArray(),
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
            ->selectRaw('practice_id, COALESCE(SUM(estimated_weight), 0) as total_weight')
            ->groupBy('practice_id');
        }])
        ->having('bookings_count', '>', 0)
        ->orderBy('bookings_count', 'desc')
        ->limit(20)
        ->get()
        ->map(function ($practice) {
          return [
            'id' => $practice->id,
            'name' => $practice->name,
            'bookings_count' => (int) $practice->bookings_count,
            'total_weight' => (float) ($practice->bookings->first()->total_weight ?? 0),
          ];
        })->toArray(),
    ];
  }

  private function getFinancialReports(string $startDate, string $endDate): array
  {
    return [
      'revenue_summary' => [
        'total_revenue' => 0, // Placeholder
        'avg_booking_value' => 0,
        'monthly_recurring' => 0,
      ]
    ];
  }

  private function calculateEnvironmentalImpact(string $startDate, string $endDate): array
  {
    $totalWeight = (float) Booking::whereBetween('created_at', [$startDate, $endDate])
      ->where('status', 'completed')
      ->sum('estimated_weight') ?: 0;

    return [
      'waste_diverted' => $totalWeight,
      'co2_saved' => round($totalWeight * 0.5, 2),
      'landfill_avoided' => round($totalWeight * 0.8, 2),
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
              'User' => $booking->user->name ?? 'N/A',
              'Practice' => $booking->practice->name ?? 'N/A',
              'Pickup Date' => $booking->pickup_date ? Carbon::parse($booking->pickup_date)->format('Y-m-d') : 'N/A',
              'Waste Type' => $booking->waste_type,
              'Weight (kg)' => (float) ($booking->estimated_weight ?? 0),
              'Status' => $booking->status,
              'Created At' => $booking->created_at->format('Y-m-d H:i:s'),
            ];
          })->toArray();
      case 'waste':
        return Booking::whereBetween('created_at', [$startDate, $endDate])
          ->selectRaw('waste_type, COUNT(*) as bookings, COALESCE(SUM(estimated_weight), 0) as total_weight')
          ->groupBy('waste_type')
          ->get()
          ->map(function ($item) {
            return [
              'Waste Type' => $item->waste_type,
              'Bookings' => (int) $item->bookings,
              'Total Weight (kg)' => (float) $item->total_weight,
            ];
          })->toArray();
      case 'practices':
        return Practice::withCount(['bookings' => function ($query) use ($startDate, $endDate) {
          $query->whereBetween('created_at', [$startDate, $endDate]);
        }])
          ->having('bookings_count', '>', 0)
          ->orderBy('bookings_count', 'desc')
          ->get()
          ->map(function ($practice) {
            return [
              'ID' => $practice->id,
              'Name' => $practice->name,
              'Type' => $practice->type,
              'Bookings Count' => (int) $practice->bookings_count,
              'Is Active' => $practice->is_active ? 'Yes' : 'No',
            ];
          })->toArray();
      case 'financial':
        return []; // Placeholder
      default:
        return [];
    }
  }

  private function exportToCsv(array $data, string $type): StreamedResponse
  {
    if (empty($data)) {
      return response()->stream(function () {
        echo "No data available for export";
      }, 200, [
        'Content-Type' => 'text/plain',
        'Content-Disposition' => "attachment; filename=\"no_data_" . date('Y-m-d_H-i-s') . ".txt\"",
      ]);
    }

    return response()->stream(function () use ($data) {
      $output = fopen('php://output', 'w');

      // Add BOM for UTF-8
      fprintf($output, chr(0xEF) . chr(0xBB) . chr(0xBF));

      // Write headers
      fputcsv($output, array_keys($data[0]));

      // Write data
      foreach ($data as $row) {
        fputcsv($output, $row);
      }

      fclose($output);
    }, 200, [
      'Content-Type' => 'text/csv',
      'Content-Disposition' => "attachment; filename=\"{$type}_analytics_" . date('Y-m-d_H-i-s') . ".csv\"",
    ]);
  }
}
