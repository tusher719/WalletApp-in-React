<?php
// database/migrations/2025_11_16_015959_create_records_table.php
// ✅ REPLACE YOUR EXISTING FILE WITH THIS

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
        Schema::create('records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('account_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->constrained('wallet_cats')->onDelete('cascade');
            $table->foreignId('subcategory_id')->nullable()->constrained('wallet_sub_cats')->onDelete('set null');

            $table->enum('type', ['income', 'expense', 'transfer'])->default('expense');
            $table->decimal('amount', 15, 2);
            $table->date('transaction_date');
            $table->time('transaction_time')->default('00:00:00'); // ✅ NEW: Time field
            $table->text('note')->nullable();

            // Transfer specific
            $table->foreignId('to_account_id')->nullable()->constrained('accounts')->onDelete('set null');
            $table->decimal('transfer_fee', 15, 2)->default(0);

            // Metadata
            $table->string('payment_method')->nullable(); // cash, card, online, etc.
            $table->string('reference_number')->nullable();
            $table->boolean('is_recurring')->default(false);
            $table->enum('recurring_frequency', ['daily', 'weekly', 'monthly', 'yearly'])->nullable();

            $table->enum('status', ['completed', 'pending', 'cancelled'])->default('completed');
            $table->timestamps();
            $table->softDeletes();

            // ✅ OPTIMIZED INDEXES for better performance
            $table->index('user_id');
            $table->index('account_id');
            $table->index('category_id');
            $table->index('subcategory_id');
            $table->index('type');
            $table->index('transaction_date');
            $table->index('status');
            $table->index('note'); // ✅ NEW: For note autocomplete
            $table->index(['user_id', 'transaction_date']); // Composite index
            $table->index(['user_id', 'transaction_date', 'transaction_time'], 'user_date_time_idx'); // ✅ NEW
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('records');
    }
};
