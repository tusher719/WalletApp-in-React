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
        // 1. Optimize records table indexes
        if (Schema::hasTable('records')) {
            $existing = collect(Schema::getIndexes('records'))->pluck('name')->toArray();
            Schema::table('records', function (Blueprint $table) use ($existing) {
                if (!in_array('records_user_type_date_idx', $existing)) {
                    $table->index(['user_id', 'type', 'transaction_date'], 'records_user_type_date_idx');
                }
                if (!in_array('records_account_status_idx', $existing)) {
                    $table->index(['account_id', 'status'], 'records_account_status_idx');
                }
                if (!in_array('records_user_created_idx', $existing)) {
                    $table->index(['user_id', 'created_at'], 'records_user_created_idx');
                }
            });
        }

        // 2. Optimize accounts table indexes
        if (Schema::hasTable('accounts')) {
            $existing = collect(Schema::getIndexes('accounts'))->pluck('name')->toArray();
            Schema::table('accounts', function (Blueprint $table) use ($existing) {
                if (!in_array('accounts_user_status_idx', $existing)) {
                    $table->index(['user_id', 'status'], 'accounts_user_status_idx');
                }
            });
        }

        // 3. Optimize budgets table indexes
        if (Schema::hasTable('budgets')) {
            $existing = collect(Schema::getIndexes('budgets'))->pluck('name')->toArray();
            Schema::table('budgets', function (Blueprint $table) use ($existing) {
                if (!in_array('budgets_user_dates_idx', $existing)) {
                    $table->index(['user_id', 'start_date', 'end_date'], 'budgets_user_dates_idx');
                }
            });
        }

        // 4. Optimize tasks table indexes
        if (Schema::hasTable('tasks')) {
            $existing = collect(Schema::getIndexes('tasks'))->pluck('name')->toArray();
            Schema::table('tasks', function (Blueprint $table) use ($existing) {
                if (!in_array('tasks_list_completed_idx', $existing)) {
                    $table->index(['task_list_id', 'is_completed'], 'tasks_list_completed_idx');
                }
                if (!in_array('tasks_due_completed_idx', $existing)) {
                    $table->index(['due_date', 'is_completed'], 'tasks_due_completed_idx');
                }
            });
        }

        // 5. Optimize task_lists table indexes
        if (Schema::hasTable('task_lists')) {
            $existing = collect(Schema::getIndexes('task_lists'))->pluck('name')->toArray();
            Schema::table('task_lists', function (Blueprint $table) use ($existing) {
                if (!in_array('task_lists_user_star_idx', $existing)) {
                    $table->index(['user_id', 'is_starred'], 'task_lists_user_star_idx');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('records')) {
            Schema::table('records', function (Blueprint $table) {
                $table->dropIndex('records_user_type_date_idx');
                $table->dropIndex('records_account_status_idx');
                $table->dropIndex('records_user_created_idx');
            });
        }

        if (Schema::hasTable('accounts')) {
            Schema::table('accounts', function (Blueprint $table) {
                $table->dropIndex('accounts_user_status_idx');
            });
        }

        if (Schema::hasTable('budgets')) {
            Schema::table('budgets', function (Blueprint $table) {
                $table->dropIndex('budgets_user_dates_idx');
            });
        }

        if (Schema::hasTable('tasks')) {
            Schema::table('tasks', function (Blueprint $table) {
                $table->dropIndex('tasks_list_completed_idx');
                $table->dropIndex('tasks_due_completed_idx');
            });
        }

        if (Schema::hasTable('task_lists')) {
            Schema::table('task_lists', function (Blueprint $table) {
                $table->dropIndex('task_lists_user_star_idx');
            });
        }
    }
};
