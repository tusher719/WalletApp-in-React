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
        // Budget Categories Pivot
        Schema::create('budget_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->constrained('wallet_cats')->onDelete('cascade');
            $table->timestamps();

            $table->unique(['budget_id', 'category_id']);
            $table->index('budget_id');
            $table->index('category_id');
        });

        // Budget Subcategories Pivot
        Schema::create('budget_subcategories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_id')->constrained()->onDelete('cascade');
            $table->foreignId('subcategory_id')->constrained('wallet_sub_cats')->onDelete('cascade');
            $table->timestamps();

            $table->unique(['budget_id', 'subcategory_id']);
            $table->index('budget_id');
            $table->index('subcategory_id');
        });

        // Budget Tags Pivot
        Schema::create('budget_tags', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_id')->constrained()->onDelete('cascade');
            $table->foreignId('tag_id')->constrained('tags')->onDelete('cascade');
            $table->timestamps();

            $table->unique(['budget_id', 'tag_id']);
            $table->index('budget_id');
            $table->index('tag_id');
        });

        // Budget Accounts Pivot (FIXED: 'accounts' not 'wallet_accounts')
        Schema::create('budget_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('budget_id')->constrained()->onDelete('cascade');
            $table->foreignId('account_id')->constrained('accounts')->onDelete('cascade'); // ✅ FIXED
            $table->timestamps();

            $table->unique(['budget_id', 'account_id']);
            $table->index('budget_id');
            $table->index('account_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('budget_accounts');
        Schema::dropIfExists('budget_tags');
        Schema::dropIfExists('budget_subcategories');
        Schema::dropIfExists('budget_categories');
    }
};
