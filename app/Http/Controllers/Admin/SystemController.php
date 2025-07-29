<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;
use App\Models\User;
use App\Models\Booking;
use App\Models\Practice;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;

class SystemController extends Controller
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
   * Display system settings
   */
  public function settings(Request $request): Response
  {
    $settings = $this->getSystemSettings();
    $systemInfo = $this->getSystemInfo();

    return Inertia::render('Admin/Systems/Settings/Index', [
      'settings' => $settings,
      'systemInfo' => $systemInfo,
    ]);
  }

  /**
   * Update system settings
   */
  public function updateSettings(Request $request): RedirectResponse
  {
    $validated = $request->validate([
      'app_name' => ['required', 'string', 'max:255'],
      'app_description' => ['nullable', 'string', 'max:500'],
      'admin_email' => ['required', 'email'],
      'booking_auto_confirm' => ['boolean'],
      'booking_lead_time_hours' => ['required', 'integer', 'min:1', 'max:168'],
      'max_booking_weight' => ['required', 'numeric', 'min:1', 'max:10000'],
      'max_container_quantity' => ['required', 'integer', 'min:1', 'max:100'],
      'notification_email' => ['boolean'],
      'notification_sms' => ['boolean'],
      'maintenance_mode' => ['boolean'],
      'timezone' => ['required', 'string'],
    ]);

    foreach ($validated as $key => $value) {
      $this->updateSetting($key, $value);
    }

    Cache::forget('system_settings');

    return redirect()->back()
      ->with('success', 'System settings updated successfully.');
  }

  /**
   * Display audit logs
   */
  public function auditLogs(Request $request): Response
  {
    $query = DB::table('audit_logs')
      ->orderBy('created_at', 'desc');

    if ($request->filled('search')) {
      $search = $request->search;
      $query->where(function ($q) use ($search) {
        $q->where('action', 'like', "%{$search}%")
          ->orWhere('table_name', 'like', "%{$search}%")
          ->orWhere('user_email', 'like', "%{$search}%");
      });
    }

    if ($request->filled('action')) {
      $query->where('action', $request->action);
    }

    if ($request->filled('table_name')) {
      $query->where('table_name', $request->table_name);
    }

    if ($request->filled('date_from')) {
      $query->whereDate('created_at', '>=', $request->date_from);
    }

    if ($request->filled('date_to')) {
      $query->whereDate('created_at', '<=', $request->date_to);
    }

    $logs = $query->paginate(50)->withQueryString();

    $actions = DB::table('audit_logs')->distinct()->pluck('action');
    $tables = DB::table('audit_logs')->distinct()->pluck('table_name');

    return Inertia::render('Admin/Systems/AuditLogs/Index', [
      'logs' => $logs,
      'actions' => $actions,
      'tables' => $tables,
      'filters' => $request->only(['search', 'action', 'table_name', 'date_from', 'date_to']),
    ]);
  }

  /**
   * Display support tickets and system health
   */
  public function support(Request $request): Response
  {
    $systemHealth = $this->getSystemHealth();
    $supportTickets = $this->getSupportTickets($request);
    $systemMetrics = $this->getSystemMetrics();

    return Inertia::render('Admin/Systems/Support/Index', [
      'systemHealth' => $systemHealth,
      'supportTickets' => $supportTickets,
      'systemMetrics' => $systemMetrics,
    ]);
  }

  /**
   * System maintenance operations
   */
  public function maintenance(Request $request): Response
  {
    $maintenanceTasks = [
      'cache_clear' => [
        'name' => 'Clear Cache',
        'description' => 'Clear all application cache',
        'last_run' => Cache::get('maintenance.cache_clear'),
      ],
      'optimize_db' => [
        'name' => 'Optimize Database',
        'description' => 'Optimize database tables',
        'last_run' => Cache::get('maintenance.optimize_db'),
      ],
      'cleanup_logs' => [
        'name' => 'Cleanup Logs',
        'description' => 'Remove old log files',
        'last_run' => Cache::get('maintenance.cleanup_logs'),
      ],
      'backup_db' => [
        'name' => 'Backup Database',
        'description' => 'Create database backup',
        'last_run' => Cache::get('maintenance.backup_db'),
      ],
    ];

    $diskUsage = $this->getDiskUsage();

    return Inertia::render('Admin/System/Maintenance', [
      'maintenanceTasks' => $maintenanceTasks,
      'diskUsage' => $diskUsage,
    ]);
  }

  /**
   * Execute maintenance task
   */
  public function executeMaintenance(Request $request): RedirectResponse
  {
    $task = $request->input('task');

    try {
      switch ($task) {
        case 'cache_clear':
          $this->clearCache();
          break;
        case 'optimize_db':
          $this->optimizeDatabase();
          break;
        case 'cleanup_logs':
          $this->cleanupLogs();
          break;
        case 'backup_db':
          $this->backupDatabase();
          break;
        default:
          throw new \Exception('Unknown maintenance task');
      }

      Cache::put("maintenance.{$task}", now(), 3600);

      return redirect()->back()
        ->with('success', "Maintenance task '{$task}' executed successfully.");
    } catch (\Exception $e) {
      Log::error("Maintenance task failed: {$task}", ['error' => $e->getMessage()]);

      return redirect()->back()
        ->with('error', "Maintenance task '{$task}' failed: " . $e->getMessage());
    }
  }

  /**
   * Create support ticket
   */
  public function createTicket(Request $request): RedirectResponse
  {
    $validated = $request->validate([
      'title' => ['required', 'string', 'max:255'],
      'description' => ['required', 'string'],
      'priority' => ['required', Rule::in(['low', 'medium', 'high', 'urgent'])],
      'category' => ['required', Rule::in(['bug', 'feature', 'support', 'maintenance'])],
    ]);

    DB::table('support_tickets')->insert([
      'title' => $validated['title'],
      'description' => $validated['description'],
      'priority' => $validated['priority'],
      'category' => $validated['category'],
      'status' => 'open',
      'created_by' => auth()->id(),
      'created_at' => now(),
      'updated_at' => now(),
    ]);

    return redirect()->back()
      ->with('success', 'Support ticket created successfully.');
  }

  /**
   * Export audit logs
   */
  public function exportAuditLogs(Request $request)
  {
    $query = DB::table('audit_logs')->orderBy('created_at', 'desc');

    // Apply same filters as audit logs index
    if ($request->filled('search')) {
      $search = $request->search;
      $query->where(function ($q) use ($search) {
        $q->where('action', 'like', "%{$search}%")
          ->orWhere('table_name', 'like', "%{$search}%")
          ->orWhere('user_email', 'like', "%{$search}%");
      });
    }

    if ($request->filled('date_from')) {
      $query->whereDate('created_at', '>=', $request->date_from);
    }

    if ($request->filled('date_to')) {
      $query->whereDate('created_at', '<=', $request->date_to);
    }

    $logs = $query->get();

    $csvContent = "ID,Action,Table,Record ID,User Email,Old Values,New Values,IP Address,User Agent,Created At\n";

    foreach ($logs as $log) {
      $csvContent .= implode(',', [
        $log->id,
        $log->action,
        $log->table_name,
        $log->record_id ?? '',
        $log->user_email ?? '',
        '"' . str_replace('"', '""', $log->old_values ?? '') . '"',
        '"' . str_replace('"', '""', $log->new_values ?? '') . '"',
        $log->ip_address ?? '',
        '"' . str_replace('"', '""', $log->user_agent ?? '') . '"',
        $log->created_at,
      ]) . "\n";
    }

    return response($csvContent, 200, [
      'Content-Type' => 'text/csv',
      'Content-Disposition' => 'attachment; filename="audit_logs_' . date('Y-m-d_H-i-s') . '.csv"',
    ]);
  }

  /**
   * Private helper methods
   */
  private function getSystemSettings(): array
  {
    return Cache::remember('system_settings', 3600, function () {
      return [
        'app_name' => config('app.name', 'Waste Management'),
        'app_description' => $this->getSetting('app_description', ''),
        'admin_email' => $this->getSetting('admin_email', config('mail.from.address')),
        'booking_auto_confirm' => $this->getSetting('booking_auto_confirm', false),
        'booking_lead_time_hours' => $this->getSetting('booking_lead_time_hours', 24),
        'max_booking_weight' => $this->getSetting('max_booking_weight', 1000),
        'max_container_quantity' => $this->getSetting('max_container_quantity', 10),
        'notification_email' => $this->getSetting('notification_email', true),
        'notification_sms' => $this->getSetting('notification_sms', false),
        'maintenance_mode' => $this->getSetting('maintenance_mode', false),
        'timezone' => $this->getSetting('timezone', config('app.timezone')),
      ];
    });
  }

  private function getSystemInfo(): array
  {
    return [
      'php_version' => PHP_VERSION,
      'laravel_version' => app()->version(),
      'server_software' => $_SERVER['SERVER_SOFTWARE'] ?? 'Unknown',
      'database_version' => DB::select('SELECT VERSION() as version')[0]->version ?? 'Unknown',
      'cache_driver' => config('cache.default'),
      'queue_driver' => config('queue.default'),
      'mail_driver' => config('mail.default'),
      'environment' => app()->environment(),
      'debug_mode' => config('app.debug'),
      'app_url' => config('app.url'),
      'timezone' => config('app.timezone'),
      'locale' => config('app.locale'),
      'total_users' => User::count(),
      'total_bookings' => Booking::count(),
      'total_practices' => Practice::count(),
      'uptime' => $this->getServerUptime(),
    ];
  }

  private function getSetting(string $key, $default = null)
  {
    try {
      $setting = DB::table('system_settings')
        ->where('key', $key)
        ->first();

      if (!$setting) {
        return $default;
      }

      // Handle boolean values
      if (in_array($key, ['booking_auto_confirm', 'notification_email', 'notification_sms', 'maintenance_mode'])) {
        return (bool) $setting->value;
      }

      // Handle numeric values
      if (in_array($key, ['booking_lead_time_hours', 'max_container_quantity'])) {
        return (int) $setting->value;
      }

      if ($key === 'max_booking_weight') {
        return (float) $setting->value;
      }

      return $setting->value;
    } catch (\Exception $e) {
      Log::error("Failed to get setting: {$key}", ['error' => $e->getMessage()]);
      return $default;
    }
  }

  private function updateSetting(string $key, $value): void
  {
    try {
      DB::table('system_settings')->updateOrInsert(
        ['key' => $key],
        [
          'value' => $value,
          'updated_at' => now(),
        ]
      );
    } catch (\Exception $e) {
      Log::error("Failed to update setting: {$key}", ['error' => $e->getMessage()]);
      throw $e;
    }
  }

  private function getSystemHealth(): array
  {
    $health = [
      'database' => $this->checkDatabaseHealth(),
      'cache' => $this->checkCacheHealth(),
      'storage' => $this->checkStorageHealth(),
      'queue' => $this->checkQueueHealth(),
      'mail' => $this->checkMailHealth(),
    ];

    $overallStatus = collect($health)->every(fn($status) => $status['status'] === 'healthy')
      ? 'healthy'
      : 'warning';

    return [
      'overall_status' => $overallStatus,
      'checks' => $health,
      'last_checked' => now()->toISOString(),
    ];
  }

  private function getSupportTickets(Request $request)
  {
    $query = DB::table('support_tickets')
      ->orderBy('created_at', 'desc');

    if ($request->filled('status')) {
      $query->where('status', $request->status);
    }

    if ($request->filled('priority')) {
      $query->where('priority', $request->priority);
    }

    if ($request->filled('category')) {
      $query->where('category', $request->category);
    }

    return $query->paginate(20)->withQueryString();
  }

  private function getSystemMetrics(): array
  {
    return [
      'active_users_today' => User::whereDate('last_seen_at', today())->count(),
      'bookings_today' => Booking::whereDate('created_at', today())->count(),
      'bookings_this_month' => Booking::whereMonth('created_at', now()->month)->count(),
      'pending_bookings' => Booking::where('status', 'pending')->count(),
      'completed_bookings_today' => Booking::where('status', 'completed')
        ->whereDate('updated_at', today())
        ->count(),
      'system_errors_today' => DB::table('failed_jobs')
        ->whereDate('failed_at', today())
        ->count(),
      'average_response_time' => $this->getAverageResponseTime(),
      'memory_usage' => [
        'current' => memory_get_usage(true),
        'peak' => memory_get_peak_usage(true),
        'limit' => $this->getMemoryLimit(),
      ],
    ];
  }

  private function getDiskUsage(): array
  {
    $diskPath = storage_path();

    return [
      'total_space' => disk_total_space($diskPath),
      'free_space' => disk_free_space($diskPath),
      'used_space' => disk_total_space($diskPath) - disk_free_space($diskPath),
      'usage_percentage' => round(((disk_total_space($diskPath) - disk_free_space($diskPath)) / disk_total_space($diskPath)) * 100, 2),
      'directories' => [
        'logs' => $this->getDirectorySize(storage_path('logs')),
        'cache' => $this->getDirectorySize(storage_path('framework/cache')),
        'sessions' => $this->getDirectorySize(storage_path('framework/sessions')),
        'uploads' => $this->getDirectorySize(storage_path('app/uploads')),
      ],
    ];
  }

  private function clearCache(): void
  {
    Artisan::call('cache:clear');
    Artisan::call('config:clear');
    Artisan::call('route:clear');
    Artisan::call('view:clear');
  }

  private function optimizeDatabase(): void
  {
    // Get all table names
    $tables = DB::select('SHOW TABLES');
    $database = config('database.connections.mysql.database');

    foreach ($tables as $table) {
      $tableName = $table->{"Tables_in_{$database}"};
      DB::statement("OPTIMIZE TABLE {$tableName}");
    }
  }

  private function cleanupLogs(): void
  {
    $logFiles = Storage::disk('local')->files('logs');
    $cutoffDate = now()->subDays(30);

    foreach ($logFiles as $file) {
      $lastModified = Storage::disk('local')->lastModified($file);
      if ($lastModified < $cutoffDate->timestamp) {
        Storage::disk('local')->delete($file);
      }
    }
  }

  private function backupDatabase(): void
  {
    $filename = 'backup_' . date('Y-m-d_H-i-s') . '.sql';
    $backupPath = storage_path('app/backups/' . $filename);

    // Ensure backup directory exists
    if (!file_exists(storage_path('app/backups'))) {
      mkdir(storage_path('app/backups'), 0755, true);
    }

    $database = config('database.connections.mysql.database');
    $username = config('database.connections.mysql.username');
    $password = config('database.connections.mysql.password');
    $host = config('database.connections.mysql.host');

    $command = "mysqldump --user={$username} --password={$password} --host={$host} {$database} > {$backupPath}";
    exec($command);
  }

  private function checkDatabaseHealth(): array
  {
    try {
      DB::connection()->getPdo();
      $connectionTime = microtime(true);
      DB::select('SELECT 1');
      $queryTime = (microtime(true) - $connectionTime) * 1000;

      return [
        'status' => 'healthy',
        'message' => 'Database connection successful',
        'response_time' => round($queryTime, 2) . 'ms',
      ];
    } catch (\Exception $e) {
      return [
        'status' => 'error',
        'message' => 'Database connection failed: ' . $e->getMessage(),
        'response_time' => null,
      ];
    }
  }

  private function checkCacheHealth(): array
  {
    try {
      $key = 'health_check_' . time();
      Cache::put($key, 'test', 60);
      $value = Cache::get($key);
      Cache::forget($key);

      return [
        'status' => $value === 'test' ? 'healthy' : 'warning',
        'message' => $value === 'test' ? 'Cache is working' : 'Cache read/write failed',
        'driver' => config('cache.default'),
      ];
    } catch (\Exception $e) {
      return [
        'status' => 'error',
        'message' => 'Cache error: ' . $e->getMessage(),
        'driver' => config('cache.default'),
      ];
    }
  }

  private function checkStorageHealth(): array
  {
    try {
      $testFile = 'health_check_' . time() . '.txt';
      Storage::disk('local')->put($testFile, 'test');
      $content = Storage::disk('local')->get($testFile);
      Storage::disk('local')->delete($testFile);

      return [
        'status' => $content === 'test' ? 'healthy' : 'warning',
        'message' => $content === 'test' ? 'Storage is working' : 'Storage read/write failed',
        'disk_usage' => $this->getDiskUsage()['usage_percentage'] . '%',
      ];
    } catch (\Exception $e) {
      return [
        'status' => 'error',
        'message' => 'Storage error: ' . $e->getMessage(),
        'disk_usage' => null,
      ];
    }
  }

  private function checkQueueHealth(): array
  {
    try {
      $failedJobs = DB::table('failed_jobs')->count();
      $pendingJobs = DB::table('jobs')->count();

      return [
        'status' => $failedJobs > 10 ? 'warning' : 'healthy',
        'message' => "Failed jobs: {$failedJobs}, Pending jobs: {$pendingJobs}",
        'failed_jobs' => $failedJobs,
        'pending_jobs' => $pendingJobs,
      ];
    } catch (\Exception $e) {
      return [
        'status' => 'error',
        'message' => 'Queue health check failed: ' . $e->getMessage(),
        'failed_jobs' => null,
        'pending_jobs' => null,
      ];
    }
  }

  private function checkMailHealth(): array
  {
    try {
      $config = config('mail');

      return [
        'status' => 'healthy',
        'message' => 'Mail configuration loaded',
        'driver' => $config['default'] ?? 'unknown',
        'from_address' => $config['from']['address'] ?? 'not set',
      ];
    } catch (\Exception $e) {
      return [
        'status' => 'error',
        'message' => 'Mail configuration error: ' . $e->getMessage(),
        'driver' => null,
        'from_address' => null,
      ];
    }
  }

  private function getServerUptime(): string
  {
    if (function_exists('sys_getloadavg')) {
      $uptime = shell_exec('uptime');
      return trim($uptime) ?: 'Unable to determine';
    }

    return 'Not available on this system';
  }

  private function getAverageResponseTime(): float
  {
    // This would typically come from application performance monitoring
    // For now, return a placeholder value
    return round(rand(50, 200) / 10, 1);
  }

  private function getMemoryLimit(): int
  {
    $memoryLimit = ini_get('memory_limit');

    if ($memoryLimit === '-1') {
      return -1; // Unlimited
    }

    $unit = strtoupper(substr($memoryLimit, -1));
    $value = (int) substr($memoryLimit, 0, -1);

    switch ($unit) {
      case 'G':
        return $value * 1024 * 1024 * 1024;
      case 'M':
        return $value * 1024 * 1024;
      case 'K':
        return $value * 1024;
      default:
        return $value;
    }
  }

  private function getDirectorySize(string $directory): int
  {
    if (!is_dir($directory)) {
      return 0;
    }

    $size = 0;
    $files = new \RecursiveIteratorIterator(
      new \RecursiveDirectoryIterator($directory, \RecursiveDirectoryIterator::SKIP_DOTS)
    );

    foreach ($files as $file) {
      if ($file->isFile()) {
        $size += $file->getSize();
      }
    }

    return $size;
  }
}
