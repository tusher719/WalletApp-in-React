<?php

namespace App\Services;

use App\Models\SplitEvent;
use App\Models\SplitFriend;
use App\Models\SplitMember;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** The friends of a user, and what they did in all events. */
class SplitFriendService
{
    /** The browser makes them small first. */
    public const PHOTO = ['required', 'image', 'mimes:jpg,png,webp', 'max:2048', 'dimensions:max_width=4096,max_height=4096'];

    public function __construct(private ReceiptService $files, private SplitService $splits) {}

    /** The friend with this name, who is added when there is none. */
    public function named(int $userId, string $name): SplitFriend
    {
        return $this->find($userId, $name) ?? SplitFriend::create(['user_id' => $userId, 'name' => trim($name)]);
    }

    /** Compared here, because databases differ in which letters are the same. */
    public function find(int $userId, string $name): ?SplitFriend
    {
        return SplitFriend::where('user_id', $userId)->orderBy('id')->get()->first(fn ($friend) => Str::lower($friend->name) === Str::lower(trim($name)));
    }

    /** A new name inside one event. Who is in other events too keeps their name there, so this is someone else then. */
    public function rename(SplitMember $member, string $name, int $userId): void
    {
        if ($member->name === $name) {
            return;
        }
        $friend = $member->friend;
        $other = $this->find($userId, $name);
        if ($friend && (! $other || $other->is($friend)) && $friend->members()->count() === 1) {
            $friend->update(['name' => $name]);
            $other = $friend;
        }
        $member->update(['name' => $name, 'split_friend_id' => ($other ?? $this->named($userId, $name))->id]);
    }

    /** All of them to choose from, the ones seen last first. */
    public function known(int $userId): Collection
    {
        return SplitFriend::where('user_id', $userId)->withMax('members', 'id')->get()->sortByDesc(fn ($friend) => [$friend->members_max_id ?? 0, $friend->id])
            ->map(fn ($friend) => ['name' => $friend->name, 'photo' => $this->photo($friend)])->values();
    }

    public function photo(?SplitFriend $friend): ?string
    {
        return $friend ? $this->files->url('split.friends.photo', [$friend->id], $friend->photo_path) : null;
    }

    /** Takes the old picture away. Without a file there is none after. */
    public function setPhoto(SplitFriend $friend, ?UploadedFile $photo, bool $made): void
    {
        $path = $photo?->store($this->folder($friend->user_id), 'local');
        if ($path === false) {
            throw ValidationException::withMessages(['image' => 'The picture could not be saved. Please try again.']);
        }
        $old = $friend->photo_path;
        $friend->forceFill(['photo_path' => $path, 'photo_made' => $path && $made])->save();
        $this->files->delete([$old]);
    }

    public function folder(int $userId): string
    {
        return "friends/{$userId}";
    }

    public function format(SplitFriend $friend): array
    {
        return [...$friend->only(['id', 'name', 'phone', 'email', 'note', 'photo_made']), 'photo' => $this->photo($friend)];
    }

    /**
     * What each friend has to do with each event, by friend id and with the newest event first.
     *
     * @param  Collection<int, SplitEvent>  $events  with SplitService::RELATIONS
     */
    public function parts(Collection $events): Collection
    {
        return $events->flatMap(function (SplitEvent $event) {
            $shown = $this->splits->format($event);
            $me = $shown['members']->firstWhere('is_me', true)['id'] ?? null;
            // Above zero: the user gets this from them.
            $between = fn (int $id) => collect($shown['transfers'])->sum(fn ($transfer) => match ([$transfer['from'], $transfer['to']]) {
                [$id, $me] => $transfer['amount'], [$me, $id] => -$transfer['amount'], default => 0
            });

            $people = $shown['members']->keyBy('id');
            // Everyone this one still gives to (below zero) or gets from.
            $open = fn (int $id) => collect($shown['transfers'])->filter(fn ($transfer) => in_array($id, [$transfer['from'], $transfer['to']], true))->map(function ($transfer) use ($id, $people) {
                $other = $people[$transfer['from'] === $id ? $transfer['to'] : $transfer['from']];

                return ['name' => $other['name'], 'is_me' => $other['is_me'], 'friend' => $other['friend'], 'amount' => $transfer['from'] === $id ? -$transfer['amount'] : $transfer['amount']];
            })->values();

            return $shown['members']->filter(fn ($member) => $member['friend'])->map(fn ($member) => [
                'friend' => $member['friend'],
                'event' => collect($shown)->only(['id', 'name', 'date', 'icon', 'color', 'settled'])->all(),
                ...collect($member)->only(['paid', 'share', 'balance'])->all(),
                'with_me' => round($between($member['id']), 2),
                'open' => $open($member['id']),
                'people' => $people->where('id', '!=', $member['id'])->map(fn ($other) => collect($other)->only(['name', 'is_me', 'friend'])->all())->values(),
            ]);
        })->groupBy('friend');
    }

    /** Everything that happened with a friend, the newest first. */
    public function log(SplitFriend $friend, Collection $events): Collection
    {
        return $events->flatMap(function (SplitEvent $event) use ($friend) {
            $names = $event->members->mapWithKeys(fn ($member) => [$member->id => $member->is_me ? 'you' : $member->name]);
            $lines = [];
            foreach ($event->members->where('split_friend_id', $friend->id) as $member) {
                $lines[] = ['kind' => 'joined', 'date' => $member->created_at->toDateString(), 'order' => 0];
                foreach ($event->expenses as $expense) {
                    $share = $expense->shares->firstWhere('split_member_id', $member->id);
                    if ($share || $expense->paid_by === $member->id) {
                        $lines[] = ['kind' => $expense->paid_by === $member->id ? 'paid' : 'share', 'date' => $expense->spent_on->toDateString(), 'order' => $expense->created_at->timestamp,
                            'title' => $expense->title, 'amount' => (float) $expense->amount, 'share' => $share ? (float) $share->amount : null, 'by' => $names[$expense->paid_by],
                            'people' => $expense->shares->count(), 'equal' => $expense->method === 'equal', 'items' => $expense->items->map(fn ($item) => ['name' => $item->name, 'qty' => $item->qty === null ? null : (float) $item->qty, 'unit' => $item->unit, 'amount' => (float) $item->amount])];
                    }
                }
                foreach ($event->payments as $payment) {
                    $kind = match ($member->id) {
                        $payment->from_id => 'gave', $payment->to_id => 'got', $payment->via_id => 'passed', default => null
                    };
                    if ($kind) {
                        $lines[] = ['kind' => $kind, 'date' => $payment->paid_on->toDateString(), 'order' => $payment->created_at->timestamp,
                            'from' => $names[$payment->from_id], 'to' => $names[$payment->to_id], 'via' => $payment->via_id ? $names[$payment->via_id] : null,
                            'amount' => (float) $payment->amount, 'waived' => (float) $payment->waived, 'loan' => $payment->loan_entry_id !== null,
                            'for' => $event->expenses->firstWhere('id', $payment->split_expense_id)?->title];
                    }
                }
            }

            return array_map(fn ($line) => [...$line, 'event' => ['id' => $event->id, 'name' => $event->name]], $lines);
        })->sortByDesc(fn ($line) => [$line['date'], $line['order']])->map(fn ($line) => collect($line)->except('order')->all())->values();
    }
}
