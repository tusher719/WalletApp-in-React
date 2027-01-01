<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** The photo of the bill. Only where it is kept; the picture itself is on the private disk. */
return new class extends Migration
{
    private const TABLES = ['records', 'split_expenses', 'split_suggestions'];

    public function up(): void
    {
        foreach (self::TABLES as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->string('receipt_path')->nullable());
        }
    }

    public function down(): void
    {
        foreach (self::TABLES as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->dropColumn('receipt_path'));
        }
    }
};
