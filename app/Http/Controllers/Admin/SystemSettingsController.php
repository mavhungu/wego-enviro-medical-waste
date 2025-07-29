<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class SystemSettingsController extends Controller
{
  /**
   * Display the system settings page
   */
  public function index(): Response
  {
    return Inertia::render('Admin/SystemSettings/Index', [
      'settings' => $this->getSystemSettings(),
    ]);
  }

  /**
   * Update system settings
   */
  public function update(Request $request): RedirectResponse
  {
    try {
      $validated = $this->validateSettings($request);

      // Update each setting
      foreach ($validated as $key => $value) {
        SystemSetting::updateOrCreate(
          ['key' => $key],
          [
            'value' => is_bool($value) ? json_encode($value) : (string) $value,
            'type' => $this->getSettingType($key, $value)
          ]
        );
      }

      return redirect()->back()->with('success', 'Settings updated successfully');
      
    } catch (ValidationException $e) {
      return redirect()->back()
        ->withErrors($e->errors())
        ->with('error', 'Validation failed. Please check the form for errors.');
    } catch (\Exception $e) {
      //\Log::error('System settings update error: ' . $e->getMessage());
      return redirect()->back()->with('error', 'An error occurred while updating settings');
    }
  }

  /**
   * Reset settings to default values
   */
  public function resetToDefaults(): RedirectResponse
  {
    try {
      $defaultSettings = $this->getDefaultSettings();

      foreach ($defaultSettings as $key => $value) {
        SystemSetting::updateOrCreate(
          ['key' => $key],
          [
            'value' => is_bool($value) ? json_encode($value) : (string) $value,
            'type' => $this->getSettingType($key, $value)
          ]
        );
      }

      return redirect()->back()->with('success', 'Settings reset to defaults successfully');
      
    } catch (\Exception $e) {
      //\Log::error('System settings reset error: ' . $e->getMessage());
      return redirect()->back()->with('error', 'An error occurred while resetting settings');
    }
  }

  /**
   * Get system settings with proper type casting
   */
  private function getSystemSettings(): array
  {
    $settings = SystemSetting::pluck('value', 'key')->toArray();
    $defaultSettings = $this->getDefaultSettings();

    // Merge with defaults and cast types
    $mergedSettings = array_merge($defaultSettings, $settings);

    return [
      'app_name' => (string) ($mergedSettings['app_name'] ?? 'Wego Enviro Solutions'),
      'app_description' => (string) ($mergedSettings['app_description'] ?? 'Professional waste management and booking system'),
      'admin_email' => (string) ($mergedSettings['admin_email'] ?? 'info@wegoenviro.com'),
      'booking_auto_confirm' => $this->castToBoolean($mergedSettings['booking_auto_confirm'] ?? false),
      'booking_lead_time_hours' => (int) ($mergedSettings['booking_lead_time_hours'] ?? 24),
      'max_booking_weight' => (float) ($mergedSettings['max_booking_weight'] ?? 1000),
      'max_container_quantity' => (int) ($mergedSettings['max_container_quantity'] ?? 10),
      'notification_email' => $this->castToBoolean($mergedSettings['notification_email'] ?? true),
      'notification_sms' => $this->castToBoolean($mergedSettings['notification_sms'] ?? false),
      'maintenance_mode' => $this->castToBoolean($mergedSettings['maintenance_mode'] ?? false),
      'timezone' => (string) ($mergedSettings['timezone'] ?? 'UTC'),
    ];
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
      'max_booking_weight' => 1000,
      'max_container_quantity' => 10,
      'notification_email' => true,
      'notification_sms' => false,
      'maintenance_mode' => false,
      'timezone' => 'UTC',
    ];
  }

  /**
   * Validate system settings
   */
  private function validateSettings(Request $request): array
  {
    return $request->validate([
      'app_name' => 'required|string|max:255|min:1',
      'app_description' => 'required|string|max:1000',
      'admin_email' => 'required|email|max:255',
      'booking_auto_confirm' => 'required|boolean',
      'booking_lead_time_hours' => 'required|integer|min:1|max:168',
      'max_booking_weight' => 'required|numeric|min:1|max:999999',
      'max_container_quantity' => 'required|integer|min:1|max:100',
      'notification_email' => 'required|boolean',
      'notification_sms' => 'required|boolean',
      'maintenance_mode' => 'required|boolean',
      'timezone' => 'required|string|in:UTC,America/New_York,Europe/London,Asia/Tokyo,Africa/Johannesburg',
    ]);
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
   * Cast value to boolean properly
   */
  private function castToBoolean($value): bool
  {
    if (is_string($value)) {
      // Handle JSON boolean strings
      if ($value === 'true' || $value === 'false') {
        return json_decode($value);
      }
      return $value === '1';
    }

    return (bool) $value;
  }
}