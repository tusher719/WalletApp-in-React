<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        // A friend, once for all events. A member of an event is that friend taking part in it.
        Schema::create('split_friends', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('phone', 30)->nullable();
            $table->string('email')->nullable();
            $table->text('note')->nullable();
            $table->string('photo_path')->nullable();
            // Drawn by the app, so not a photo of the friend. Only these are shown on the guest page.
            $table->boolean('photo_made')->default(false);
            $table->timestamps();
        });

        Schema::table('split_members', function (Blueprint $table) {
            // Null for the user.
            $table->foreignId('split_friend_id')->nullable()->constrained()->nullOnDelete();
        });

        // Until now a friend was only a name: the same name is the same friend.
        $friends = [];
        $members = DB::table('split_members as m')->join('split_events as e', 'e.id', '=', 'm.split_event_id')->where('m.is_me', false)
            ->orderBy('m.id')->get(['m.id', 'm.name', 'm.created_at', 'e.user_id']);
        foreach ($members as $member) {
            $key = $member->user_id.'|'.Str::lower(trim($member->name));
            $friends[$key] ??= DB::table('split_friends')->insertGetId(['user_id' => $member->user_id, 'name' => trim($member->name), 'created_at' => $member->created_at, 'updated_at' => $member->created_at]);
            DB::table('split_members')->where('id', $member->id)->update(['split_friend_id' => $friends[$key]]);
        }
    }

    public function down(): void
    {
        Schema::table('split_members', fn (Blueprint $table) => $table->dropConstrainedForeignId('split_friend_id'));
        Schema::dropIfExists('split_friends');
    }
};
