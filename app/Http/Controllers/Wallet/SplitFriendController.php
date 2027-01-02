<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\SplitEvent;
use App\Models\SplitFriend;
use App\Services\ReceiptService;
use App\Services\SplitFriendService;
use App\Services\SplitService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/** The friends of Split: who they are, how to reach them, and what they did in every event. */
class SplitFriendController extends Controller
{
    public function __construct(private SplitFriendService $friends, private ReceiptService $files) {}

    public function index()
    {
        $parts = $this->friends->parts($this->events()->get());

        return Inertia::render('wallets/Split/Friends', [
            'friends' => SplitFriend::where('user_id', auth()->id())->orderBy('name')->get()->map(fn (SplitFriend $friend) => [
                ...$this->friends->format($friend), 'parts' => $parts->get($friend->id, collect())->values(),
            ]),
        ]);
    }

    public function show(SplitFriend $friend)
    {
        $this->authorizeOwner($friend);
        $events = $this->events()->whereHas('members', fn ($query) => $query->where('split_friend_id', $friend->id))->with('expenses.items')->get();

        return Inertia::render('wallets/Split/Friend', [
            'friend' => [...$this->friends->format($friend), 'parts' => $this->friends->parts($events)->get($friend->id, collect())->values()],
            'log' => $this->friends->log($friend, $events),
            'known' => $this->friends->known(auth()->id()),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $friend = DB::transaction(function () use ($request, $data) {
            $friend = SplitFriend::create([...$data, 'user_id' => auth()->id()]);
            $this->savePhoto($request, $friend);

            return $friend;
        });

        return redirect()->route('split.friends.show', $friend);
    }

    public function update(Request $request, SplitFriend $friend)
    {
        $this->authorizeOwner($friend);
        $data = $this->validated($request, $friend);
        DB::transaction(function () use ($request, $friend, $data) {
            $friend->update($data);
            // The same person has the same name in every event.
            $friend->members()->update(['name' => $data['name']]);
            $this->savePhoto($request, $friend);
        });

        return back();
    }

    public function destroy(SplitFriend $friend)
    {
        $this->authorizeOwner($friend);
        if ($friend->members()->exists()) {
            throw ValidationException::withMessages(['friend' => "{$friend->name} takes part in an event. Take them out of it first."]);
        }
        $friend->delete();
        $this->files->delete([$friend->photo_path]);

        return redirect()->route('split.friends.index');
    }

    public function photo(SplitFriend $friend)
    {
        $this->authorizeOwner($friend);

        return $this->files->response($friend->photo_path);
    }

    public function storePhoto(Request $request, SplitFriend $friend)
    {
        $this->authorizeOwner($friend);
        $request->validate(['image' => SplitFriendService::PHOTO, 'made' => 'boolean']);
        $this->friends->setPhoto($friend, $request->file('image'), $request->boolean('made'));

        return back();
    }

    public function destroyPhoto(SplitFriend $friend)
    {
        $this->authorizeOwner($friend);
        $this->friends->setPhoto($friend, null, false);

        return back();
    }

    /** Drawn pictures for friends who have none, by friend id. */
    public function storePhotos(Request $request)
    {
        $request->validate(['images' => 'required|array|max:20', 'images.*' => SplitFriendService::PHOTO]);
        SplitFriend::where('user_id', auth()->id())->whereNull('photo_path')->whereIn('id', array_keys($request->file('images')))->get()
            ->each(fn (SplitFriend $friend) => $this->friends->setPhoto($friend, $request->file('images')[$friend->id], true));

        return back();
    }

    /** The picture that came with the form of a friend, if any. */
    private function savePhoto(Request $request, SplitFriend $friend): void
    {
        if ($request->hasFile('image')) {
            $this->friends->setPhoto($friend, $request->file('image'), $request->boolean('made'));
        } elseif ($request->boolean('remove_photo')) {
            $this->friends->setPhoto($friend, null, false);
        }
    }

    private function validated(Request $request, ?SplitFriend $friend = null): array
    {
        $request->validate(['image' => ['sometimes', ...SplitFriendService::PHOTO], 'made' => 'boolean', 'remove_photo' => 'boolean']);
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9০-৯+()\-. ]+$/u'],
            'email' => 'nullable|email|max:255',
            'note' => 'nullable|string|max:1000',
        ], ['phone.regex' => 'Use only digits, spaces, + and - for the phone number']);
        // Two people with one name could not be told apart in an event.
        $double = $this->friends->find(auth()->id(), $data['name']);
        if (($double && ! $double->is($friend)) || in_array(Str::lower($data['name']), ['you', Str::lower(auth()->user()->name)], true)) {
            throw ValidationException::withMessages(['name' => 'There is someone with this name already. Add a letter to tell them apart.']);
        }

        return $data + ['phone' => null, 'email' => null, 'note' => null];
    }

    private function events()
    {
        return SplitEvent::where('user_id', auth()->id())->with(SplitService::RELATIONS)->orderByDesc('event_date')->orderByDesc('id');
    }

    private function authorizeOwner(SplitFriend $friend): void
    {
        abort_unless($friend->user_id === auth()->id(), 403);
    }
}
