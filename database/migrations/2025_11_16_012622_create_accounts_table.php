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
        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('slug')->unique();
            $table->enum('account_type', ['cash', 'bank', 'card', 'mobile', 'investment', 'other'])->default('cash');
            $table->decimal('amount', 15, 2)->default(0);
            $table->string('currency', 10)->default('BDT');
            $table->string('color')->nullable();
            $table->string('icon')->nullable();
            $table->enum('status', ['active', 'inactive', 'archive'])->default('active');
            $table->timestamps();

            // Indexes
            $table->index('user_id');
            $table->index('status');
            $table->index('account_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('accounts');
    }
};
