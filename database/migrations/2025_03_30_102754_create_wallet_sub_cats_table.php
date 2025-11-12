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
        Schema::create('wallet_sub_cats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('wallet_cats')->onDelete('cascade');
            $table->string('name');
            $table->string('subcat_slug')->unique();
            $table->enum('nature', ['none', 'want', 'must', 'need'])->default('none');
            $table->string('subcat_icon')->nullable()->default('Layers');
            $table->string('color')->nullable()->default('#a855f7');

            // ✅ FIXED: Proper default
            $table->string('status')->default('active');

            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->timestamps();

            // Indexes
            $table->index('category_id');
            $table->index('status');
            $table->index('nature');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wallet_sub_cats');
    }
};
