<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('split_events', function (Blueprint $table) {
            // Who has the link can see the event without an account. Null: there is no guest page.
            $table->string('guest_token', 64)->nullable()->unique();
            $table->boolean('guests_can_add')->default(false);
        });

        // Expenses sent by guests. They count for nothing until the user approves them.
        Schema::create('split_suggestions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('split_event_id')->constrained()->cascadeOnDelete();
            // Who the guest said they are. Nobody checks it.
            $table->foreignId('sent_by')->constrained('split_members')->cascadeOnDelete();
            $table->json('data');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('split_suggestions');
        Schema::table('split_events', function (Blueprint $table) {
            $table->dropUnique(['guest_token']);
            $table->dropColumn(['guest_token', 'guests_can_add']);
        });
    }
};
