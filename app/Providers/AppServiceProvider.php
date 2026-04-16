<?php

namespace App\Providers;

use App\Models\Booking;
use App\Models\Practice;
use App\Policies\BookingPolicy;
use App\Policies\PracticePolicy;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Listeners\SendEmailVerificationNotification;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL;

class AppServiceProvider extends ServiceProvider
{
  protected $policies = [
    Practice::class => PracticePolicy::class,
    Booking::class => BookingPolicy::class,
  ];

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
    Event::listen(
      Registered::class,
      SendEmailVerificationNotification::class,
    );

    if ($this->app->environment('production')) {
      URL::forceScheme('https');
    }
  }

}
