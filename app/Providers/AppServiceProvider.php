<?php

namespace App\Providers;

use App\Models\Booking;
use App\Models\Practice;
use App\Policies\BookingPolicy;
use App\Policies\PracticePolicy;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
    protected $policies = [
        Practice::class => PracticePolicy::class,
        Booking::class => BookingPolicy::class,
    ];
}
