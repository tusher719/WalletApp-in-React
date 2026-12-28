<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('cover_path')->nullable()->after('photo_path');
            $table->string('phone', 20)->nullable()->after('cover_path');
            $table->date('birthday')->nullable()->after('phone');
            $table->string('occupation', 80)->nullable()->after('birthday');
            $table->string('bio', 300)->nullable()->after('occupation');
            $table->json('preferences')->nullable()->after('bio');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['cover_path', 'phone', 'birthday', 'occupation', 'bio', 'preferences']);
        });
    }
};
