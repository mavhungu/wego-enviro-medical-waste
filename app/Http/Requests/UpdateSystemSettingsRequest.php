<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSystemSettingsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->user()->hasRole('admin'); // Assuming you have role-based auth
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'app_name' => 'required|string|max:255',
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
        ];
    }

    /**
     * Get custom error messages
     */
    public function messages(): array
    {
        return [
            'app_name.required' => 'Application name is required.',
            'admin_email.email' => 'Please provide a valid admin email address.',
            'booking_lead_time_hours.min' => 'Booking lead time must be at least 1 hour.',
            'booking_lead_time_hours.max' => 'Booking lead time cannot exceed 168 hours (1 week).',
            'max_booking_weight.min' => 'Maximum booking weight must be at least 1 kg.',
            'max_container_quantity.min' => 'Maximum container quantity must be at least 1.',
            'max_container_quantity.max' => 'Maximum container quantity cannot exceed 100.',
        ];
    }
}