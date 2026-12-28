<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('goals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->decimal('target', 15, 2);
            $table->date('target_date')->nullable();
            $table->string('icon')->nullable();
            $table->string('color', 20)->nullable();
            $table->text('note')->nullable();
            $table->enum('status', ['active', 'paused', 'reached'])->default('active');
            $table->timestamps();
            $table->index(['user_id', 'status']);
        });

        Schema::create('goal_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('goal_id')->constrained()->cascadeOnDelete();
            // Below zero for money that is taken out.
            $table->decimal('amount', 15, 2);
            $table->date('entry_date');
            $table->string('note')->nullable();
            $table->timestamps();
            $table->index(['goal_id', 'entry_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('goal_entries');
        Schema::dropIfExists('goals');
    }
};
