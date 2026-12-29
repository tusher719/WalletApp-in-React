<?php

namespace App\Http\Controllers;

use App\Models\SupportMessage;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SupportMessageController extends Controller
{
    /** The newest first, for the owner only. Opening the list marks them as read. */
    public function index(Request $request)
    {
        abort_unless($request->user()->isOwner(), 403);

        $messages = SupportMessage::with('user:id,name,email')->latest('id')->paginate(30);
        SupportMessage::whereKey($messages->modelKeys())->whereNull('read_at')->toBase()->update(['read_at' => now()]);

        return Inertia::render('messages/Index', [
            'messages' => $messages->through(fn (SupportMessage $message) => [
                'id' => $message->id,
                'name' => $message->user->name,
                'email' => $message->user->email,
                'message' => $message->message,
                'unread' => $message->read_at === null,
                'sent_at' => $message->created_at->toIso8601String(),
            ]),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['message' => 'required|string|max:2000']);
        SupportMessage::create([...$data, 'user_id' => $request->user()->id]);

        return back();
    }

    public function destroy(Request $request, SupportMessage $message)
    {
        abort_unless($request->user()->isOwner(), 403);
        $message->delete();

        return back();
    }
}
