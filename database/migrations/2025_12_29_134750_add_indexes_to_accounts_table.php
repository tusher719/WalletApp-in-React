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
        Schema::table('accounts', function (Blueprint $table) {
            // Composite indexes for common query patterns
            $table->index(['user_id', 'status'], 'idx_accounts_user_status');
            $table->index(['user_id', 'account_type'], 'idx_accounts_user_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('accounts', function (Blueprint $table) {
            $table->dropIndex('idx_accounts_user_status');
            $table->dropIndex('idx_accounts_user_type');
        });
    }
};
