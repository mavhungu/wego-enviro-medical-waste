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
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            // User information (NO foreign key constraint)
            $table->unsignedBigInteger('user_id')->nullable(); // ID of user who performed action
            $table->string('user_type')->nullable(); // For polymorphic relations if needed
            $table->string('user_email')->nullable(); // email of user who performed action
            
            // Action details
            $table->string('event'); // created, updated, deleted, viewed, etc.
            $table->string('action'); // create, update, delete, login, etc. (for your existing queries)
            $table->string('auditable_type'); // Model class name
            $table->string('table_name'); // which table was affected (for your existing queries)
            $table->unsignedBigInteger('auditable_id'); // Model ID
            $table->unsignedBigInteger('record_id')->nullable(); // ID of the affected record (for your existing queries)
            
            // Data tracking
            $table->json('old_values')->nullable(); // Previous state
            $table->json('new_values')->nullable(); // New state
            
            // Request information
            $table->string('ip_address', 45)->nullable(); // IPv6 support
            $table->text('user_agent')->nullable();
            $table->string('url')->nullable();
            $table->string('http_method')->nullable();
            
            // Additional context
            $table->json('tags')->nullable(); // For categorization
            $table->text('description')->nullable(); // Human readable description
            
            $table->timestamps();

            // Indexes for better query performance
            $table->index(['action', 'created_at']);
            $table->index(['table_name', 'created_at']);
            $table->index(['user_email', 'created_at']);
            $table->index(['user_id', 'created_at']);
            $table->index(['auditable_type', 'auditable_id']);
            $table->index(['event', 'created_at']);
            $table->index('created_at');
            $table->index('ip_address');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
