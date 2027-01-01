<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('split_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('split_expense_id')->constrained()->cascadeOnDelete();
            // What comes on top of the items, such as travel. It has only a name and an amount.
            $table->boolean('is_cost')->default(false);
            $table->string('name');
            $table->decimal('qty', 12, 3)->nullable();
            $table->string('unit', 20)->nullable();
            $table->decimal('rate', 15, 2)->nullable();
            $table->decimal('amount', 15, 2);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('split_items');
    }
};
