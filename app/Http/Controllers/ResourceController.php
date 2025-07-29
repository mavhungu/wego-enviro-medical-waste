<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Practice;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class ResourceController extends Controller
{
  /**
   * Display the main resources page with overview data
   */
  public function index() {
    $user = auth()->user();

    // Get recent bookings (last 5)
    $recentBookings = $user->bookings()
      ->with('practice:id,name')
      ->orderBy('created_at', 'desc')
      ->limit(5)
      ->get()
      ->map(function ($booking) {
        return [
          'id' => $booking->id,
          'practice' => [
            'name' => $booking->practice->name
          ],
          'pickup_date' => $booking->pickup_date,
          'pickup_time' => $booking->pickup_time,
          'waste_type' => $booking->waste_type,
          'estimated_weight' => $booking->estimated_weight,
          'status' => $booking->status,
          'created_at' => $booking->created_at->toISOString(),
        ];
      });

    // Get booking statistics
    $bookingStats = [
      'total' => $user->bookings()->count(),
      'pending' => $user->bookings()->where('status', 'pending')->count(),
      'confirmed' => $user->bookings()->where('status', 'confirmed')->count(),
      'completed' => $user->bookings()->where('status', 'collected')->count(),
    ];

    return Inertia::render('Users/Resources/Index', [
      'recentBookings' => $recentBookings,
      'bookingStats' => $bookingStats,
    ]);
  }

  /**
   * Display booking history with filters and pagination
   */
  public function bookingHistory(Request $request) {
    $user = auth()->user();

    $query = $user->bookings()->with('practice:id,name,address');

    // Apply filters
    if ($request->has('status') && $request->status !== 'all') {
      $query->where('status', $request->status);
    }

    if ($request->has('waste_type') && $request->waste_type !== 'all') {
      $query->where('waste_type', $request->waste_type);
    }

    if ($request->has('date_from') && $request->date_from) {
      $query->whereDate('pickup_date', '>=', $request->date_from);
    }

    if ($request->has('date_to') && $request->date_to) {
      $query->whereDate('pickup_date', '<=', $request->date_to);
    }

    // Search by practice name
    if ($request->has('search') && $request->search) {
      $query->whereHas('practice', function ($q) use ($request) {
        $q->where('name', 'like', '%' . $request->search . '%');
      });
    }

    // Sort
    $sortBy = $request->get('sort_by', 'created_at');
    $sortOrder = $request->get('sort_order', 'desc');
    $query->orderBy($sortBy, $sortOrder);

    $bookings = $query->paginate(15)->withQueryString();

    // Get filter options
    $filterOptions = [
      'statuses' => $user->bookings()->distinct()->pluck('status')->toArray(),
      'wasteTypes' => $user->bookings()->distinct()->pluck('waste_type')->toArray(),
      'practices' => $user->practices()->select('id', 'name')->get()->toArray(),
    ];

    // Calculate summary stats for the filtered results
    $filteredQuery = $user->bookings();
    if ($request->has('status') && $request->status !== 'all') {
      $filteredQuery->where('status', $request->status);
    }
    if ($request->has('waste_type') && $request->waste_type !== 'all') {
      $filteredQuery->where('waste_type', $request->waste_type);
    }
    if ($request->has('date_from') && $request->date_from) {
      $filteredQuery->whereDate('pickup_date', '>=', $request->date_from);
    }
    if ($request->has('date_to') && $request->date_to) {
      $filteredQuery->whereDate('pickup_date', '<=', $request->date_to);
    }

    $summaryStats = [
      'totalBookings' => $filteredQuery->count(),
      'totalWeight' => $filteredQuery->sum('estimated_weight'),
      'averageWeight' => $filteredQuery->avg('estimated_weight'),
      'statusBreakdown' => $filteredQuery->selectRaw('status, COUNT(*) as count')
        ->groupBy('status')
        ->pluck('count', 'status')
        ->toArray(),
    ];

    return Inertia::render('Users/Resources/BookingHistory', [
      'bookings' => $bookings,
      'filters' => $request->only(['status', 'waste_type', 'date_from', 'date_to', 'search', 'sort_by', 'sort_order']),
      'filterOptions' => $filterOptions,
      'summaryStats' => $summaryStats,
    ]);
  }

  /**
   * Display documentation page
   */
  public function documentation() {
    // You can fetch documentation content from database or config
    $documentationSections = [
      [
        'title' => 'Getting Started',
        'description' => 'Learn the basics of waste management booking',
        'articles' => [
          [
            'title' => 'How to Create Your First Booking',
            'slug' => 'first-booking',
            'description' => 'Step-by-step guide to booking waste collection',
            'updated_at' => now()->subDays(2)->toISOString(),
          ],
          [
            'title' => 'Managing Your Practices',
            'slug' => 'managing-practices',
            'description' => 'Add and manage your healthcare practices',
            'updated_at' => now()->subDays(5)->toISOString(),
          ],
        ]
      ],
      [
        'title' => 'Waste Types & Guidelines',
        'description' => 'Understanding different waste categories',
        'articles' => [
          [
            'title' => 'Infectious Waste Guidelines',
            'slug' => 'infectious-waste',
            'description' => 'Proper handling and disposal of infectious materials',
            'updated_at' => now()->subDays(1)->toISOString(),
          ],
          [
            'title' => 'Pharmaceutical Waste Management',
            'slug' => 'pharmaceutical-waste',
            'description' => 'Guidelines for disposing pharmaceutical waste',
            'updated_at' => now()->subDays(3)->toISOString(),
          ],
          [
            'title' => 'Sharps Disposal Best Practices',
            'slug' => 'sharps-disposal',
            'description' => 'Safe handling and disposal of sharp objects',
            'updated_at' => now()->subDays(4)->toISOString(),
          ],
        ]
      ],
      [
        'title' => 'Compliance & Regulations',
        'description' => 'Legal requirements and compliance information',
        'articles' => [
          [
            'title' => 'South African Waste Management Regulations',
            'slug' => 'sa-regulations',
            'description' => 'Overview of local waste management laws',
            'updated_at' => now()->subDays(7)->toISOString(),
          ],
          [
            'title' => 'Documentation Requirements',
            'slug' => 'documentation-requirements',
            'description' => 'Required documentation for waste disposal',
            'updated_at' => now()->subDays(6)->toISOString(),
          ],
        ]
      ],
    ];

    return Inertia::render('Users/Resources/Documentation', [
      'documentationSections' => $documentationSections,
    ]);
  }

  /**
   * Display specific documentation article
   */
  public function documentationArticle($slug) {
    // In a real app, you'd fetch this from a database
    // For now, return a placeholder structure
    $article = [
      'title' => $this->getArticleTitleBySlug($slug),
      'slug' => $slug,
      'content' => $this->getArticleContentBySlug($slug),
      'updated_at' => now()->subDays(rand(1, 30))->toISOString(),
      'reading_time' => rand(3, 15) . ' min read',
    ];

    return Inertia::render('Users/Resources/DocumentationArticle', [
      'article' => $article,
    ]);
  }

  /**
   * Display support page with contact options and FAQ
   */
  public function support() {
    $supportOptions = [
      [
        'title' => 'Live Chat',
        'description' => 'Chat with our support team in real-time',
        'availability' => 'Available 24/7',
        'action' => 'start-chat',
        'icon' => 'message-circle',
      ],
      [
        'title' => 'Email Support',
        'description' => 'Send us an email and we\'ll respond within 24 hours',
        'availability' => 'Response within 24 hours',
        'action' => 'mailto:info@wegoenviro.com',
        'icon' => 'mail',
      ],
      [
        'title' => 'Phone Support',
        'description' => 'Call our support hotline for immediate assistance',
        'availability' => 'Mon-Fri, 8AM-6PM',
        'action' => 'tel:+27123456789',
        'icon' => 'phone',
      ],
    ];

    $faqItems = [
      [
        'question' => 'How far in advance should I book a collection?',
        'answer' => 'We recommend booking at least 24-48 hours in advance to ensure availability. For urgent collections, please contact our support team.',
        'category' => 'Booking',
      ],
      [
        'question' => 'What happens if I need to cancel a booking?',
        'answer' => 'You can cancel bookings that are in pending or confirmed status. Cancelled bookings can be rescheduled at no additional cost.',
        'category' => 'Booking',
      ],
      [
        'question' => 'How do you ensure secure waste disposal?',
        'answer' => 'All waste is handled according to South African regulations with full chain of custody documentation and certified disposal facilities.',
        'category' => 'Safety',
      ],
      [
        'question' => 'Can I track my waste disposal certificate?',
        'answer' => 'Yes, you will receive a disposal certificate within 48 hours of collection completion. You can download it from your booking history.',
        'category' => 'Documentation',
      ],
    ];

    return Inertia::render('Users/Resources/Support', [
      'supportOptions' => $supportOptions,
      'faqItems' => $faqItems,
    ]);
  }

  /**
   * Generate analytics report for user's bookings
   */
  public function analytics(Request $request) {
    $user = auth()->user();

    // Date range (default to last 12 months)
    $endDate = $request->get('end_date', now());
    $startDate = $request->get('start_date', now()->subMonths(12));

    // Monthly booking trends
    $monthlyData = $user->bookings()
      ->whereBetween('pickup_date', [$startDate, $endDate])
      ->selectRaw('DATE_FORMAT(pickup_date, "%Y-%m") as month, COUNT(*) as bookings, SUM(estimated_weight) as total_weight')
      ->groupBy('month')
      ->orderBy('month')
      ->get();

    // Waste type breakdown
    $wasteTypeData = $user->bookings()
      ->whereBetween('pickup_date', [$startDate, $endDate])
      ->selectRaw('waste_type, COUNT(*) as count, SUM(estimated_weight) as total_weight')
      ->groupBy('waste_type')
      ->get();

    // Practice performance
    $practiceData = $user->bookings()
      ->with('practice:id,name')
      ->whereBetween('pickup_date', [$startDate, $endDate])
      ->selectRaw('practice_id, COUNT(*) as bookings, SUM(estimated_weight) as total_weight')
      ->groupBy('practice_id')
      ->orderByDesc('bookings')
      ->limit(10)
      ->get()
      ->map(function ($item) {
        return [
          'practice_name' => $item->practice->name,
          'bookings' => $item->bookings,
          'total_weight' => $item->total_weight,
        ];
      });

    return Inertia::render('Users/Resources/Analytics', [
      'monthlyData' => $monthlyData,
      'wasteTypeData' => $wasteTypeData,
      'practiceData' => $practiceData,
      'dateRange' => [
        'start_date' => $startDate,
        'end_date' => $endDate,
      ],
    ]);
  }

  /**
   * Helper method to get article title by slug
   */
  private function getArticleTitleBySlug($slug) {
    $titles = [
      'first-booking' => 'How to Create Your First Booking',
      'managing-practices' => 'Managing Your Practices',
      'infectious-waste' => 'Infectious Waste Guidelines',
      'pharmaceutical-waste' => 'Pharmaceutical Waste Management',
      'sharps-disposal' => 'Sharps Disposal Best Practices',
      'sa-regulations' => 'South African Waste Management Regulations',
      'documentation-requirements' => 'Documentation Requirements',
    ];

    return $titles[$slug] ?? 'Documentation Article';
  }

  /**
   * Helper method to get article content by slug
   */
  private function getArticleContentBySlug($slug) {
    // In a real application, you would fetch this from a database
    // or markdown files. For now, return a placeholder.
    return "This is the content for the {$slug} article. In a production application, this would be fetched from your content management system or database.";
  }
}
