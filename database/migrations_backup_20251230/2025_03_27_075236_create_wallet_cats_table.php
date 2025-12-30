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
        Schema::create('wallet_cats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('category_slug')->unique();
            $table->enum('type', ['income', 'expense', 'transfer'])->default('expense');
            $table->enum('category_nature', ['none', 'want', 'must', 'need'])->default('none');
            $table->string('category_icon')->nullable();
            $table->string('color')->nullable();
            $table->enum('status', ['active', 'inactive', 'archive'])->default('active');
            $table->timestamps();

            // Indexes
            $table->index('user_id');
            $table->index('status');
            $table->index('type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wallet_cats');
    }
};
