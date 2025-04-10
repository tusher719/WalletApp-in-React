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
            $table->unsignedBigInteger('category_id');
            $table->foreign('category_id')->references('id')->on('wallet_cats')->onDelete('cascade');
            $table->string('name');
            $table->string('subcat_slug');
            $table->enum('nature', ['none', 'want', 'must', 'need'])->default('none');
            $table->string('subcat_icon')->nullable();
            $table->string('color')->nullable();
            $table->string('status')->default(0);
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->timestamps();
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
