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
        Schema::table('records', function (Blueprint $table) {
            // Single column indexes for fast lookups
            $table->index('user_id', 'idx_records_user_id');
            $table->index('account_id', 'idx_records_account_id');
            $table->index('to_account_id', 'idx_records_to_account_id');
            $table->index('category_id', 'idx_records_category_id');
            $table->index('subcategory_id', 'idx_records_subcategory_id');
            $table->index('transaction_date', 'idx_records_transaction_date');
            $table->index('status', 'idx_records_status');
            $table->index('type', 'idx_records_type');

            // Composite indexes for combined queries (ultra fast)
            $table->index(['user_id', 'transaction_date'], 'idx_records_user_date');
            $table->index(['user_id', 'status'], 'idx_records_user_status');
            $table->index(['user_id', 'account_id', 'status'], 'idx_records_user_account_status');
            $table->index(['user_id', 'category_id'], 'idx_records_user_category');
            $table->index(['account_id', 'transaction_date'], 'idx_records_account_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('records', function (Blueprint $table) {
            $table->dropIndex('idx_records_user_id');
            $table->dropIndex('idx_records_account_id');
            $table->dropIndex('idx_records_to_account_id');
            $table->dropIndex('idx_records_category_id');
            $table->dropIndex('idx_records_subcategory_id');
            $table->dropIndex('idx_records_transaction_date');
            $table->dropIndex('idx_records_status');
            $table->dropIndex('idx_records_type');
            $table->dropIndex('idx_records_user_date');
            $table->dropIndex('idx_records_user_status');
            $table->dropIndex('idx_records_user_account_status');
            $table->dropIndex('idx_records_user_category');
            $table->dropIndex('idx_records_account_date');
        });
    }
};
