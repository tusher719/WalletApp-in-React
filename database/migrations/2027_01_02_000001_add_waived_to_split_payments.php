<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // What the one who gets the money forgave: 450 given of 485 leaves 35.
        Schema::table('split_payments', fn (Blueprint $table) => $table->decimal('waived', 15, 2)->default(0)->after('amount'));
    }

    public function down(): void
    {
        Schema::table('split_payments', fn (Blueprint $table) => $table->dropColumn('waived'));
    }
};
