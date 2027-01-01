<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('split_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->date('event_date');
            $table->string('icon')->nullable();
            $table->string('color', 20)->nullable();
            $table->text('note')->nullable();
            // The expense in Records for the user's own share.
            $table->foreignId('record_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
            $table->index(['user_id', 'event_date']);
        });

        Schema::create('split_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('split_event_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->boolean('is_me')->default(false);
            $table->timestamps();
        });

        Schema::create('split_expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('split_event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('paid_by')->constrained('split_members')->cascadeOnDelete();
            $table->string('title');
            $table->decimal('amount', 15, 2);
            $table->date('spent_on');
            $table->enum('method', ['equal', 'amount', 'percent'])->default('equal');
            $table->timestamps();
        });

        Schema::create('split_shares', function (Blueprint $table) {
            $table->id();
            $table->foreignId('split_expense_id')->constrained()->cascadeOnDelete();
            $table->foreignId('split_member_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 15, 2);
            // Only for an expense that is divided by percent.
            $table->decimal('percent', 5, 2)->nullable();
            $table->unique(['split_expense_id', 'split_member_id']);
        });

        Schema::create('split_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('split_event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('from_id')->constrained('split_members')->cascadeOnDelete();
            $table->foreignId('to_id')->constrained('split_members')->cascadeOnDelete();
            $table->decimal('amount', 15, 2);
            $table->date('paid_on');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['split_payments', 'split_shares', 'split_expenses', 'split_members', 'split_events'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
