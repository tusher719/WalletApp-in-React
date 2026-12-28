<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('export_logs', function (Blueprint $table) {
            // Add record_dates column if it doesn't exist
            if (!Schema::hasColumn('export_logs', 'record_dates')) {
                $table->json('record_dates')
                    ->nullable()
                    ->after('columns')
                    ->comment('Array of unique transaction dates in export');
            }
        });
    }

    public function down(): void
    {
        Schema::table('export_logs', function (Blueprint $table) {
            if (Schema::hasColumn('export_logs', 'record_dates')) {
                $table->dropColumn('record_dates');
            }
        });
    }
};
