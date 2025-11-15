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
            $table->foreignId('category_id')->nullable()->constrained('wallet_cats')->onDelete('cascade');
            $table->foreignId('subcategory_id')->nullable()->constrained('wallet_sub_cats')->onDelete('cascade');

            $table->string('name');
            $table->decimal('amount', 15, 2);
            $table->enum('period', ['daily', 'weekly', 'monthly', 'yearly'])->default('monthly');
            $table->date('start_date');
            $table->date('end_date')->nullable();

            $table->decimal('spent', 15, 2)->default(0);
            $table->boolean('alert_enabled')->default(true);
            $table->integer('alert_threshold')->default(80); // Alert at 80%

            $table->enum('status', ['active', 'inactive', 'completed'])->default('active');
            $table->timestamps();

            // Indexes
            $table->index('user_id');
            $table->index('category_id');
            $table->index('status');
            $table->index(['user_id', 'period', 'status']);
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
