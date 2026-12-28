<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('category_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            // Words to look for in the note, with commas between them.
            $table->string('keywords', 500);
            $table->foreignId('category_id')->constrained('wallet_cats')->cascadeOnDelete();
            $table->foreignId('subcategory_id')->nullable()->constrained('wallet_sub_cats')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('record_imports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('file_name');
            $table->unsignedInteger('record_count');
            // What each account got back when its balance had to stay the same, to undo that too.
            $table->json('balance_shift')->nullable();
            $table->timestamps();
        });

        Schema::table('records', function (Blueprint $table) {
            $table->foreignId('import_id')->nullable()->constrained('record_imports')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('records', fn (Blueprint $table) => $table->dropConstrainedForeignId('import_id'));
        Schema::dropIfExists('record_imports');
        Schema::dropIfExists('category_rules');
    }
};
