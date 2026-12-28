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
        Schema::create('recurring_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('account_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->constrained('wallet_cats')->onDelete('cascade');
            $table->foreignId('subcategory_id')->nullable()->constrained('wallet_sub_cats')->onDelete('set null');

            $table->string('name');
            $table->enum('type', ['income', 'expense'])->default('expense');
            $table->decimal('amount', 15, 2);
            $table->enum('frequency', ['daily', 'weekly', 'monthly', 'yearly'])->default('monthly');
            $table->integer('frequency_interval')->default(1); // Every X days/weeks/months

            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->date('next_occurrence');
            $table->date('last_occurrence')->nullable();

            $table->text('note')->nullable();
            $table->boolean('auto_create')->default(true);
            $table->enum('status', ['active', 'paused', 'completed'])->default('active');

            $table->timestamps();

            // Indexes
            $table->index('user_id');
            $table->index('status');
            $table->index('next_occurrence');
            $table->index(['user_id', 'status', 'next_occurrence']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recurring_transactions');
    }
};
