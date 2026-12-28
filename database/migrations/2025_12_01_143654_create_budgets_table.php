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
        Schema::create('budgets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->decimal('amount', 15, 2);

            // Period Settings
            $table->enum('period', ['daily', 'weekly', 'monthly', 'yearly', 'one-time'])->default('monthly');
            $table->date('start_date')->nullable(); // Only for one-time period
            $table->date('end_date')->nullable();   // Only for one-time period

            // Notification Settings
            $table->boolean('overspent_alert')->default(true);
            $table->boolean('risk_alert')->default(true);
            $table->integer('alert_threshold')->default(80); // Percentage (0-100)

            // Status & Closing
            $table->enum('status', ['active', 'inactive', 'closed'])->default('active');
            $table->timestamp('closed_at')->nullable();
            $table->foreignId('closed_by')->nullable()->constrained('users')->onDelete('set null');

            // Performance cache (optional - calculated dynamically)
            $table->decimal('spent', 15, 2)->default(0);
            $table->timestamp('last_calculated_at')->nullable();

            $table->timestamps();

            // Indexes
            $table->index('user_id');
            $table->index('status');
            $table->index('period');
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};
