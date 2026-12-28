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
        Schema::create('export_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');

            // Export Details
            $table->string('format', 10);
            $table->integer('record_count')->default(0);
            $table->string('filename');
            $table->integer('file_size')->nullable()->comment('File size in bytes');
            $table->decimal('export_duration', 8, 2)->nullable()->comment('Export time in seconds');

            // Filter Information
            $table->json('filters')->nullable()->comment('Applied filters');
            $table->json('columns')->nullable()->comment('Selected columns');
            $table->json('record_dates')->nullable()->comment('Transaction dates in export'); // ✅ ADD THIS
            $table->string('date_range', 100)->nullable()->comment('Human readable date range');
            $table->string('search_term')->nullable();

            // User Activity
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->string('device_type', 20)->nullable()->comment('mobile, desktop, tablet');
            $table->string('browser', 50)->nullable();
            $table->string('operating_system', 50)->nullable();

            // Export Status
            $table->enum('status', ['success', 'failed', 'timeout'])->default('success');
            $table->text('error_message')->nullable();
            $table->boolean('download_completed')->default(true);

            // Time Analytics
            $table->timestamp('downloaded_at')->nullable();
            $table->string('time_of_day', 20)->nullable()->comment('morning, afternoon, evening, night');
            $table->string('day_of_week', 10)->nullable()->comment('Monday, Tuesday, etc.');

            $table->timestamps();

            // Indexes
            $table->index(['user_id', 'format']);
            $table->index(['user_id', 'created_at']);
            $table->index(['user_id', 'status']);
            $table->index('downloaded_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('export_logs');
    }
};
