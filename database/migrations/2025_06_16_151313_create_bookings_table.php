<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('practice_id')->constrained()->onDelete('cascade');
            $table->string('booking_reference')->unique();
            $table->string('tracking_number')->nullable();
            $table->date('pickup_date');
            $table->time('pickup_time');
            $table->enum('waste_type', ['infectious', 'pathological', 'sharps', 'pharmaceutical', 'mixed']);
            $table->decimal('estimated_weight', 8, 2);
            $table->integer('container_count')->default(1);
            $table->integer('container_quantity')->default(1);
            $table->enum('container_size', ['small', 'medium', 'large', 'extra_large']);
            $table->text('special_instructions')->nullable();
            $table->enum('status', ['pending', 'confirmed', 'collected', 'completed', 'cancelled'])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('collected_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
