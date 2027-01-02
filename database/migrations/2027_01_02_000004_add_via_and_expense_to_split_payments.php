<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('split_payments', function (Blueprint $table) {
            // Who only passed the money on: Raina gives Munna what Afnan owes.
            $table->foreignId('via_id')->nullable()->constrained('split_members')->nullOnDelete();
            // Given to who paid an expense, as a part of it. It goes away with the expense.
            $table->foreignId('split_expense_id')->nullable()->constrained('split_expenses')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('split_payments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('via_id');
            $table->dropConstrainedForeignId('split_expense_id');
        });
    }
};
