<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\SystemSetting;

class SystemSettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $defaultSettings = [
            [
                'key' => 'app_name',
                'value' => 'Wego Enviro Solutions',
                'type' => 'string',
            ],
            [
                'key' => 'app_description',
                'value' => 'Professional waste management and booking system',
                'type' => 'string',
            ],
            [
                'key' => 'admin_email',
                'value' => 'info@wegoenviro.com',
                'type' => 'string',
            ],
            [
                'key' => 'booking_auto_confirm',
                'value' => json_encode(false),
                'type' => 'boolean',
            ],
            [
                'key' => 'booking_lead_time_hours',
                'value' => '24',
                'type' => 'integer',
            ],
            [
                'key' => 'max_booking_weight',
                'value' => '1000',
                'type' => 'float',
            ],
            [
                'key' => 'max_container_quantity',
                'value' => '10',
                'type' => 'integer',
            ],
            [
                'key' => 'notification_email',
                'value' => json_encode(true),
                'type' => 'boolean',
            ],
            [
                'key' => 'notification_sms',
                'value' => json_encode(false),
                'type' => 'boolean',
            ],
            [
                'key' => 'maintenance_mode',
                'value' => json_encode(false),
                'type' => 'boolean',
            ],
            [
                'key' => 'timezone',
                'value' => 'UTC',
                'type' => 'string',
            ],
        ];

        foreach ($defaultSettings as $setting) {
            SystemSetting::updateOrCreate(
                ['key' => $setting['key']],
                [
                    'value' => $setting['value'],
                    'type' => $setting['type'],
                ]
            );
        }
    }
    
}
