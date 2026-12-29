<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('goals', function (Blueprint $table) {
            // Null for a goal that is only a place to save in.
            $table->decimal('target', 15, 2)->nullable()->change();
            // The part of an amount, in percent, that goes here when savings are divided.
            $table->decimal('share', 5, 2)->default(0);
        });

        Schema::table('goal_entries', function (Blueprint $table) {
            // Where the money lies. It stays in the balance of that account, but is not free to spend.
            $table->foreignId('account_id')->nullable()->constrained()->nullOnDelete();
            // The same for all entries that were made by dividing one amount.
            $table->ulid('split_id')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::table('goal_entries', function (Blueprint $table) {
            $table->dropConstrainedForeignId('account_id');
            $table->dropIndex(['split_id']);
            $table->dropColumn('split_id');
        });

        DB::table('goals')->whereNull('target')->update(['target' => 0]);
        Schema::table('goals', function (Blueprint $table) {
            $table->dropColumn('share');
            $table->decimal('target', 15, 2)->nullable(false)->change();
        });
    }
};
