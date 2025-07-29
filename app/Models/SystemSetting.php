<?php

// app/Models/SystemSetting.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Facades\Cache;

class SystemSetting extends Model
{
    use HasFactory;

    protected $fillable = ['key', 'value', 'type'];

    /**
     * The attributes that should be cast.
     *
     * @var array
     */
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    const CACHE_KEY = 'system_settings';
    const CACHE_TTL = 3600; // 1 hour

    /**
     * Get a setting value by key
     */
    public static function get(string $key, $default = null)
    {
        $settings = self::getAllCached();
        
        if (!isset($settings[$key])) {
            return $default;
        }

        $setting = $settings[$key];
        
        return self::castValue($setting['value'], $setting['type']);
    }

    /**
     * Set a setting value
     */
    public static function set(string $key, $value, string $type = 'string', string $group = 'general'): self
    {
        $setting = self::updateOrCreate(
            ['key' => $key],
            [
                'value' => $value,
                'type' => $type,
                'group' => $group
            ]
        );

        self::clearCache();
        
        return $setting;
    }

    /**
     * Get all settings grouped by group
     */
    public static function getAllGrouped(): array
    {
        $settings = self::getAllCached();
        $grouped = [];

        foreach ($settings as $key => $setting) {
            $grouped[$setting['group']][$key] = self::castValue($setting['value'], $setting['type']);
        }

        return $grouped;
    }

    /**
     * Get all settings for a specific group
     */
    public static function getGroup(string $group): array
    {
        $settings = self::getAllCached();
        $groupSettings = [];

        foreach ($settings as $key => $setting) {
            if ($setting['group'] === $group) {
                $groupSettings[$key] = self::castValue($setting['value'], $setting['type']);
            }
        }

        return $groupSettings;
    }

    /**
     * Get all public settings (safe for frontend)
     */
    public static function getPublic(): array
    {
        $settings = self::getAllCached();
        $publicSettings = [];

        foreach ($settings as $key => $setting) {
            if ($setting['is_public']) {
                $publicSettings[$key] = self::castValue($setting['value'], $setting['type']);
            }
        }

        return $publicSettings;
    }

    /**
     * Bulk update settings
     */
    public static function updateMany(array $settings): void
    {
        foreach ($settings as $key => $value) {
            $setting = self::where('key', $key)->first();
            if ($setting) {
                $setting->update(['value' => $value]);
            }
        }

        self::clearCache();
    }

    /**
     * Get all settings from cache
     */
    protected static function getAllCached(): array
    {
        return Cache::remember(self::CACHE_KEY, self::CACHE_TTL, function () {
            return self::all()->pluck(null, 'key')->toArray();
        });
    }

    /**
     * Clear settings cache
     */
    public static function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * Cast value to appropriate type
     */
    protected static function castValue($value, string $type)
    {
        switch ($type) {
            case 'boolean':
                return (bool) $value;
            case 'integer':
                return (int) $value;
            case 'float':
                return (float) $value;
            case 'json':
                return json_decode($value, true);
            default:
                return $value;
        }
    }

    /**
     * Scope for public settings
     */
    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    /**
     * Scope for specific group
     */
    public function scopeGroup($query, string $group)
    {
        return $query->where('group', $group);
    }

    /**
     * Boot method to clear cache when model is updated
     */
    protected static function boot()
    {
        parent::boot();

        static::saved(function () {
            self::clearCache();
        });

        static::deleted(function () {
            self::clearCache();
        });
    }
}