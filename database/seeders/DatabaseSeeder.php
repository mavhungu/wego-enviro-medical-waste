<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
        // Create Admin User
        User::create([
            'name' => 'Vhuthu',
            'email' => 'admin@vhuthufund.com',
            'password' => Hash::make('SecurePass123!'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create Test User
        User::create([
            'name' => 'Rofhiwa',
            'email' => 'info@rofhiwa.com',
            'password' => Hash::make('%qwxdLT7'),
            'role' => 'user',
            'phone' => '+27786671901',
            'address' => '123 Main St, Pretoria, 0002',
            'is_active' => true,
        ]);

        $this->call([
            SystemSettingsSeeder::class,
        ]);
    }
}
