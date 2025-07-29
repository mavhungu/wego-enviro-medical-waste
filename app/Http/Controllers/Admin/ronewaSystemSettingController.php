<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class ronewaSystemSettingController extends Controller
{
    /**
     * Cache key for system settings
     */
    private const SETTINGS_CACHE_KEY = 'system_settings';
    private const TIMEZONE_CACHE_KEY = 'timezone_options';
    private const CACHE_TTL = 3600; // 1 hour

    /**
     * Display the system settings page
     */
    public function index(): Response
    {
        try {
            $settings = $this->getSystemSettings();
            $timezoneOptions = $this->getTimezoneOptions();

            // Log for debugging
            Log::info('System settings loaded', [
                'settings_count' => count($settings),
                'timezone_options_count' => count($timezoneOptions)
            ]);

            return Inertia::render('Admin/Systems/Settings/testingSetings', [
                'settings' => $settings,
                'timezoneOptions' => $timezoneOptions,
            ]);
        } catch (\Exception $e) {
            Log::error('Error loading system settings page', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            // Return with fallback data
            return Inertia::render('Admin/Systems/Settings/testingSetings', [
                'settings' => $this->getDefaultSettings(),
                'timezoneOptions' => $this->getFallbackTimezoneOptions(),
            ])->with('error', 'Some settings could not be loaded. Showing defaults.');
        }
    }

    /**
     * Update system settings
     */
    public function update(Request $request): RedirectResponse
    {
        try {
            // Start database transaction
            DB::beginTransaction();

            $validated = $this->validateSettings($request);

            Log::info('Updating system settings', ['data' => $validated]);

            // Update each setting
            foreach ($validated as $key => $value) {
                SystemSetting::updateOrCreate(
                    ['key' => $key],
                    [
                        'value' => $this->serializeValue($value),
                        'type' => $this->getSettingType($key, $value),
                        'updated_at' => now()
                    ]
                );
            }

            // Clear cache after successful update
            $this->clearSettingsCache();

            DB::commit();

            Log::info('System settings updated successfully');

            return redirect()->back()->with('success', 'Settings updated successfully');
            
        } catch (ValidationException $e) {
            DB::rollBack();
            
            Log::warning('System settings validation failed', [
                'errors' => $e->errors(),
                'input' => $request->all()
            ]);

            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Validation failed. Please check the form for errors.');
                
        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('System settings update error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'input' => $request->all()
            ]);

            return redirect()->back()
                ->withInput()
                ->with('error', 'An error occurred while updating settings. Please try again.');
        }
    }

    /**
     * Reset settings to default values
     */
    public function resetToDefaults(): RedirectResponse
    {
        try {
            DB::beginTransaction();

            $defaultSettings = $this->getDefaultSettings();

            Log::info('Resetting system settings to defaults');

            foreach ($defaultSettings as $key => $value) {
                SystemSetting::updateOrCreate(
                    ['key' => $key],
                    [
                        'value' => $this->serializeValue($value),
                        'type' => $this->getSettingType($key, $value),
                        'updated_at' => now()
                    ]
                );
            }

            // Clear cache after reset
            $this->clearSettingsCache();

            DB::commit();

            Log::info('System settings reset to defaults successfully');

            return redirect()->back()->with('success', 'Settings reset to defaults successfully');
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('System settings reset error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()->with('error', 'An error occurred while resetting settings. Please try again.');
        }
    }

    /**
     * Get system settings with proper type casting and caching
     */
    private function getSystemSettings(): array
    {
        return Cache::remember(self::SETTINGS_CACHE_KEY, self::CACHE_TTL, function () {
            try {
                $settings = SystemSetting::pluck('value', 'key')->toArray();
                $defaultSettings = $this->getDefaultSettings();

                // Merge with defaults and cast types
                $mergedSettings = array_merge($defaultSettings, $settings);

                return [
                    'app_name' => $this->sanitizeString($mergedSettings['app_name'] ?? 'Wego Enviro Solutions'),
                    'app_description' => $this->sanitizeString($mergedSettings['app_description'] ?? 'Professional waste management and booking system'),
                    'admin_email' => filter_var($mergedSettings['admin_email'] ?? 'info@wegoenviro.com', FILTER_VALIDATE_EMAIL) ?: 'info@wegoenviro.com',
                    'booking_auto_confirm' => $this->castToBoolean($mergedSettings['booking_auto_confirm'] ?? false),
                    'booking_lead_time_hours' => max(1, min(168, (int) ($mergedSettings['booking_lead_time_hours'] ?? 24))),
                    'max_booking_weight' => max(1, (float) ($mergedSettings['max_booking_weight'] ?? 1000)),
                    'max_container_quantity' => max(1, min(100, (int) ($mergedSettings['max_container_quantity'] ?? 10))),
                    'notification_email' => $this->castToBoolean($mergedSettings['notification_email'] ?? true),
                    'notification_sms' => $this->castToBoolean($mergedSettings['notification_sms'] ?? false),
                    'maintenance_mode' => $this->castToBoolean($mergedSettings['maintenance_mode'] ?? false),
                    'timezone' => $this->validateTimezone($mergedSettings['timezone'] ?? 'Africa/Johannesburg'),
                ];
            } catch (\Exception $e) {
                Log::error('Error loading system settings from database', [
                    'error' => $e->getMessage()
                ]);
                
                // Return defaults if database fails
                return $this->getDefaultSettings();
            }
        });
    }

    /**
     * Get timezone options with caching and error handling
     */
    private function getTimezoneOptions(): array
    {
        return Cache::remember(self::TIMEZONE_CACHE_KEY, self::CACHE_TTL * 24, function () { // Cache for 24 hours
            try {
                // Get all PHP timezones and format them nicely
                $timezones = timezone_identifiers_list();
                $options = [];
                
                // Priority timezones for South African business
                $priorityTimezones = [
                    'Africa/Johannesburg',
                    'UTC',
                    'Africa/Cairo',
                    'Africa/Lagos',
                    'Europe/London',
                    'America/New_York'
                ];
                
                // Add priority timezones first
                foreach ($priorityTimezones as $timezone) {
                    if (in_array($timezone, $timezones)) {
                        $options[] = [
                            'value' => $timezone,
                            'label' => $this->formatTimezoneLabel($timezone) . ' (Priority)'
                        ];
                    }
                }
                
                // Add separator
                $options[] = [
                    'value' => '---separator---',
                    'label' => '--- All Timezones ---',
                    'disabled' => true
                ];
                
                // Add all other timezones
                foreach ($timezones as $timezone) {
                    if (!in_array($timezone, $priorityTimezones)) {
                        $options[] = [
                            'value' => $timezone,
                            'label' => $this->formatTimezoneLabel($timezone)
                        ];
                    }
                }
                
                return array_filter($options, function($option) {
                    return $option['value'] !== '---separator---';
                });
                
            } catch (\Exception $e) {
                Log::error('Error getting timezone options', [
                    'error' => $e->getMessage()
                ]);
                
                return $this->getFallbackTimezoneOptions();
            }
        });
    }

    /**
     * Get fallback timezone options
     */
    private function getFallbackTimezoneOptions(): array
    {
        return [
            ['value' => 'Africa/Johannesburg', 'label' => 'Africa/Johannesburg (South Africa Standard Time)'],
            ['value' => 'UTC', 'label' => 'UTC (Coordinated Universal Time)'],
            ['value' => 'Africa/Cairo', 'label' => 'Africa/Cairo (Egypt Standard Time)'],
            ['value' => 'Africa/Lagos', 'label' => 'Africa/Lagos (West Africa Time)'],
            ['value' => 'Europe/London', 'label' => 'Europe/London (GMT/BST)'],
            ['value' => 'America/New_York', 'label' => 'America/New_York (Eastern Time)'],
        ];
    }

    /**
     * Format timezone label
     */
    private function formatTimezoneLabel(string $timezone): string
    {
        // Create a more readable label
        $label = str_replace(['_', '/'], [' ', ' / '], $timezone);
        
        try {
            $tz = new \DateTimeZone($timezone);
            $now = new \DateTime('now', $tz);
            $offset = $now->format('P');
            
            return "{$label} (UTC{$offset})";
        } catch (\Exception $e) {
            return "{$label} ({$timezone})";
        }
    }

    /**
     * Get default settings
     */
    private function getDefaultSettings(): array
    {
        return [
            'app_name' => 'Wego Enviro Solutions',
            'app_description' => 'Professional waste management and booking system',
            'admin_email' => 'info@wegoenviro.com',
            'booking_auto_confirm' => false,
            'booking_lead_time_hours' => 24,
            'max_booking_weight' => 1000.0,
            'max_container_quantity' => 10,
            'notification_email' => true,
            'notification_sms' => false,
            'maintenance_mode' => false,
            'timezone' => 'Africa/Johannesburg', // Changed from UTC
        ];
    }

    /**
     * Validate system settings with enhanced rules
     */
    private function validateSettings(Request $request): array
    {
        $rules = [
            'app_name' => 'required|string|max:255|min:1',
            'app_description' => 'required|string|max:1000|min:10',
            'admin_email' => 'required|email|max:255',
            'booking_auto_confirm' => 'required|boolean',
            'booking_lead_time_hours' => 'required|integer|min:1|max:168',
            'max_booking_weight' => 'required|numeric|min:1|max:999999',
            'max_container_quantity' => 'required|integer|min:1|max:100',
            'notification_email' => 'required|boolean',
            'notification_sms' => 'required|boolean',
            'maintenance_mode' => 'required|boolean',
            'timezone' => 'required|string|timezone',
        ];

        $messages = [
            'app_name.required' => 'Application name is required.',
            'app_name.min' => 'Application name must be at least 1 character.',
            'app_description.min' => 'Application description must be at least 10 characters.',
            'admin_email.email' => 'Please provide a valid email address.',
            'booking_lead_time_hours.min' => 'Booking lead time must be at least 1 hour.',
            'booking_lead_time_hours.max' => 'Booking lead time cannot exceed 168 hours (7 days).',
            'max_booking_weight.min' => 'Maximum booking weight must be at least 1 kg.',
            'max_container_quantity.min' => 'Maximum container quantity must be at least 1.',
            'max_container_quantity.max' => 'Maximum container quantity cannot exceed 100.',
            'timezone.timezone' => 'Please select a valid timezone.',
        ];

        return $request->validate($rules, $messages);
    }

    /**
     * Determine the type of a setting
     */
    private function getSettingType(string $key, $value): string
    {
        if (is_bool($value)) {
            return 'boolean';
        }

        if (is_int($value)) {
            return 'integer';
        }

        if (is_float($value)) {
            return 'float';
        }

        return 'string';
    }

    /**
     * Serialize value for storage
     */
    private function serializeValue($value): string
    {
        if (is_bool($value)) {
            return json_encode($value);
        }

        return (string) $value;
    }

    /**
     * Cast value to boolean properly
     */
    private function castToBoolean($value): bool
    {
        if (is_string($value)) {
            // Handle JSON boolean strings
            if ($value === 'true' || $value === 'false') {
                return json_decode($value);
            }
            return $value === '1' || strtolower($value) === 'true';
        }

        return (bool) $value;
    }

    /**
     * Sanitize string values
     */
    private function sanitizeString($value): string
    {
        return trim(strip_tags((string) $value));
    }

    /**
     * Validate timezone
     */
    private function validateTimezone(string $timezone): string
    {
        try {
            new \DateTimeZone($timezone);
            return $timezone;
        } catch (\Exception $e) {
            Log::warning('Invalid timezone provided, falling back to default', [
                'invalid_timezone' => $timezone
            ]);
            return 'Africa/Johannesburg';
        }
    }

    /**
     * Clear settings cache
     */
    private function clearSettingsCache(): void
    {
        Cache::forget(self::SETTINGS_CACHE_KEY);
        Cache::forget(self::TIMEZONE_CACHE_KEY);
    }

    /**
     * Get a specific system setting
     */
    public static function getSetting(string $key, $default = null)
    {
        try {
            $setting = SystemSetting::where('key', $key)->first();
            
            if (!$setting) {
                return $default;
            }

            // Type cast based on stored type
            return match($setting->type) {
                'boolean' => json_decode($setting->value),
                'integer' => (int) $setting->value,
                'float' => (float) $setting->value,
                default => $setting->value,
            };
        } catch (\Exception $e) {
            Log::error('Error retrieving system setting', [
                'key' => $key,
                'error' => $e->getMessage()
            ]);
            
            return $default;
        }
    }

    /**
     * Set a specific system setting
     */
    public static function setSetting(string $key, $value): bool
    {
        try {
            $controller = new self();
            
            SystemSetting::updateOrCreate(
                ['key' => $key],
                [
                    'value' => $controller->serializeValue($value),
                    'type' => $controller->getSettingType($key, $value),
                    'updated_at' => now()
                ]
            );

            // Clear cache
            Cache::forget(self::SETTINGS_CACHE_KEY);
            
            return true;
        } catch (\Exception $e) {
            Log::error('Error setting system setting', [
                'key' => $key,
                'value' => $value,
                'error' => $e->getMessage()
            ]);
            
            return false;
        }
    }
}