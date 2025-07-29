<?php

namespace App\Services;

use App\Models\SystemSetting;
use Illuminate\Support\Facades\Cache;

class SystemSettingsService
{
    protected string $cachePrefix = 'system_settings_';
    protected int $cacheTtl = 3600; // 1 hour

    /**
     * Get all settings with caching
     */
    public function getAllSettings(bool $useCache = true): array
    {
        $cacheKey = $this->cachePrefix . 'all';
        
        if (!$useCache) {
            Cache::forget($cacheKey);
        }
        
        return Cache::remember($cacheKey, $this->cacheTtl, function () {
            $settings = SystemSetting::pluck('value', 'key')->toArray();
            
            // Type cast the settings
            return [
                'app_name' => $settings['app_name'] ?? 'Wego Enviro Solutions',
                'app_description' => $settings['app_description'] ?? 'Professional waste management and booking system',
                'admin_email' => $settings['admin_email'] ?? 'info@wegoenviro.com',
                'booking_auto_confirm' => $this->castToBoolean($settings['booking_auto_confirm'] ?? false),
                'booking_lead_time_hours' => (int) ($settings['booking_lead_time_hours'] ?? 24),
                'max_booking_weight' => (float) ($settings['max_booking_weight'] ?? 1000),
                'max_container_quantity' => (int) ($settings['max_container_quantity'] ?? 10),
                'notification_email' => $this->castToBoolean($settings['notification_email'] ?? true),
                'notification_sms' => $this->castToBoolean($settings['notification_sms'] ?? false),
                'maintenance_mode' => $this->castToBoolean($settings['maintenance_mode'] ?? false),
                'timezone' => $settings['timezone'] ?? 'UTC',
            ];
        });
    }

    /**
     * Get a specific setting
     */
    public function getSetting(string $key, $default = null)
    {
        $cacheKey = $this->cachePrefix . $key;
        
        return Cache::remember($cacheKey, $this->cacheTtl, function () use ($key, $default) {
            return SystemSetting::get($key, $default);
        });
    }

    /**
     * Set a setting and clear cache
     */
    public function setSetting(string $key, $value, string $type = null, string $description = null): SystemSetting
    {
        $setting = SystemSetting::set($key, $value, $type, $description);
        
        // Clear related cache
        Cache::forget($this->cachePrefix . $key);
        Cache::forget($this->cachePrefix . 'all');
        
        return $setting;
    }

    /**
     * Update multiple settings
     */
    public function updateSettings(array $settings): void
    {
        foreach ($settings as $key => $value) {
            $this->setSetting($key, $value);
        }
    }

    /**
     * Clear all settings cache
     */
    public function clearCache(): void
    {
        $keys = SystemSetting::pluck('key');
        
        foreach ($keys as $key) {
            Cache::forget($this->cachePrefix . $key);
        }
        
        Cache::forget($this->cachePrefix . 'all');
    }

    /**
     * Check if application is in maintenance mode
     */
    public function isMaintenanceMode(): bool
    {
        return $this->getSetting('maintenance_mode', false);
    }

    /**
     * Cast value to boolean properly
     */
    private function castToBoolean($value): bool
    {
        if (is_string($value)) {
            return $value === 'true' || $value === '1';
        }
        
        return (bool) $value;
    }
}