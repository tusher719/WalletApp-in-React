<?php
// database/migrations/2025_12_08_085133_create_record_templates_table.php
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
        Schema::create('record_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');

            // Template details
            $table->string('name'); // "Monthly Rent", "Daily Breakfast"
            $table->string('icon')->nullable();
            $table->string('color')->nullable();

            // Transaction defaults
            $table->enum('type', ['income', 'expense', 'transfer'])->default('expense');
            $table->decimal('default_amount', 15, 2)->nullable();
            $table->foreignId('account_id')->constrained()->onDelete('cascade');
            $table->foreignId('to_account_id')->nullable()->constrained('accounts')->onDelete('set null');
            $table->foreignId('category_id')->constrained('wallet_cats')->onDelete('cascade');
            $table->foreignId('subcategory_id')->nullable()->constrained('wallet_sub_cats')->onDelete('set null');

            // Additional defaults
            $table->text('default_note')->nullable();
            $table->string('payment_method')->nullable();
            $table->enum('status', ['completed', 'pending', 'cancelled'])->default('completed');

            // Usage tracking
            $table->integer('usage_count')->default(0);
            $table->timestamp('last_used_at')->nullable();

            // Template metadata
            $table->boolean('is_favorite')->default(false);
            $table->integer('display_order')->default(0);

            $table->timestamps();

            // Indexes for better performance
            $table->index('user_id');
            $table->index(['user_id', 'is_favorite']);
            $table->index(['user_id', 'usage_count']);
        });

        // Template tags pivot table
        Schema::create('record_template_tags', function (Blueprint $table) {
            $table->id();
            $table->foreignId('template_id')->constrained('record_templates')->onDelete('cascade');
            $table->foreignId('tag_id')->constrained()->onDelete('cascade');
            $table->timestamps();

            // Prevent duplicate tag assignments
            $table->unique(['template_id', 'tag_id']);

            // Indexes
            $table->index('template_id');
            $table->index('tag_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('record_template_tags');
        Schema::dropIfExists('record_templates');
    }
};
