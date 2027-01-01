<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('split_payments', function (Blueprint $table) {
            // Not paid, but moved to Loans. Without the entry there, it is open again in Split.
            $table->foreignId('loan_entry_id')->nullable()->unique()->constrained('transaction_histories')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('split_payments', fn (Blueprint $table) => $table->dropConstrainedForeignId('loan_entry_id'));
    }
};
