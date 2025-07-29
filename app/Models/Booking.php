<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'practice_id', 'booking_reference', 'tracking_number', 'pickup_date', 
        'pickup_time', 'container_quantity', 'waste_type', 'estimated_weight', 'special_instructions',
        'status', 'notes', 'confirmed_at', 'collected_at'
    ];

    protected $casts = [
        'pickup_date' => 'date',
        'pickup_time' => 'datetime:H:i',
        'estimated_weight' => 'decimal:2',
        'confirmed_at' => 'datetime',
        'collected_at' => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();
        
        static::creating(function ($booking) {
            $booking->booking_reference = 'MW-' . strtoupper(Str::random(8));
            // Generate tracking number if not provided
            if (empty($booking->tracking_number)) {
                $booking->tracking_number = 'TRK-' . strtoupper(substr(md5(uniqid()), 0, 8));
            }
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function practice()
    {
        return $this->belongsTo(Practice::class);
    }
}
