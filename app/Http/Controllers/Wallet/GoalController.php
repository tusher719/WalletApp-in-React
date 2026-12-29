<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Goal;
use App\Models\GoalEntry;
use App\Services\GoalService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class GoalController extends Controller
{
    public function __construct(private GoalService $goals) {}

    public function index()
    {
        return Inertia::render('wallets/Goals/Index', [
            'goals' => Goal::where('user_id', auth()->id())->with('entries')->latest('id')->get()->map(fn (Goal $goal) => $this->goals->format($goal)),
            'lastSplit' => $this->lastSplit(),
            'accounts' => GoalService::accounts(auth()->id()),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([...$this->rules(), 'saved' => 'nullable|numeric|min:0|max:9999999999',
            'account_id' => $this->accountRules(($request->input('saved') ?: 0) > 0)]);

        $goal = DB::transaction(function () use ($data) {
            $goal = Goal::create([...collect($data)->except(['saved', 'account_id'])->all(), 'user_id' => auth()->id()]);
            if (($data['saved'] ?? 0) > 0) {
                $this->move($goal, $data['account_id'] ?? null, (float) $data['saved'], ['entry_date' => today(), 'note' => 'Already saved'], 'saved');
            }

            return $goal;
        });

        return redirect()->route('goal.show', $goal);
    }

    public function show(Goal $goal)
    {
        $this->authorizeOwner($goal);
        $goal->load(['entries' => fn ($query) => $query->orderByDesc('entry_date')->orderByDesc('id')]);

        $splits = $this->splits($goal->entries->pluck('split_id')->filter()->unique()->all());

        return Inertia::render('wallets/Goals/Show', [
            'goal' => $this->goals->format($goal),
            'accounts' => GoalService::accounts(auth()->id()),
            'entries' => $goal->entries->map(fn (GoalEntry $entry) => [
                'id' => $entry->id,
                'amount' => (float) $entry->amount,
                'date' => $entry->entry_date->toDateString(),
                'note' => $entry->note,
                'account_id' => $entry->account_id,
                'split' => $entry->split_id ? $splits[$entry->split_id] : null,
            ]),
        ]);
    }

    public function update(Request $request, Goal $goal)
    {
        $this->authorizeOwner($goal);
        $goal->update($request->validate($this->rules()));

        return back();
    }

    public function status(Request $request, Goal $goal)
    {
        $this->authorizeOwner($goal);
        $goal->update($request->validate(['status' => 'required|in:active,paused,reached']));

        return back();
    }

    public function destroy(Goal $goal)
    {
        $this->authorizeOwner($goal);
        $goal->delete();

        return redirect()->route('goal.index');
    }

    public function storeEntry(Request $request, Goal $goal)
    {
        $this->authorizeOwner($goal);
        $data = $request->validate([
            'kind' => 'required|in:add,take',
            // Money goes back to the account it lies in, also when that one is archived by now.
            'account_id' => $request->input('kind') === 'take' ? 'nullable|integer' : $this->accountRules(),
            'amount' => 'required|numeric|min:0.01|max:9999999999',
            'entry_date' => 'required|date|before_or_equal:today',
            'note' => 'nullable|string|max:255',
        ]);

        DB::transaction(fn () => $this->move($goal, $data['account_id'] ?? null, $data['kind'] === 'take' ? -$data['amount'] : (float) $data['amount'],
            ['entry_date' => $data['entry_date'], 'note' => $data['note'] ?? null]));

        return back();
    }

    public function destroyEntry(Goal $goal, GoalEntry $entry)
    {
        $this->authorizeOwner($goal);
        abort_unless($entry->goal_id === $goal->id, 404);
        DB::transaction(function () use ($goal, $entry) {
            $this->check($goal, $entry->account_id, -$entry->amount, 'entry', $entry);
            $entry->delete();
        });

        return back();
    }

    /** Divides one amount over goals by percent, and remembers the percentages for the next time. */
    public function storeSplit(Request $request)
    {
        $data = $request->validate([
            'amount' => 'required|numeric|min:0.01|max:9999999999',
            'entry_date' => 'required|date|before_or_equal:today',
            'note' => 'nullable|string|max:255',
            'account_id' => $this->accountRules(),
            'shares' => 'required|array|min:1|max:200',
            'shares.*.id' => 'required|integer|distinct',
            'shares.*.share' => 'required|numeric|min:0.01|max:100',
        ]);
        $shares = collect($data['shares'])->mapWithKeys(fn ($item) => [(int) $item['id'] => round((float) $item['share'], 2)])->all();

        if (abs(array_sum($shares) - 100) > 0.001) {
            throw ValidationException::withMessages(['shares' => 'The percentages have to add up to 100']);
        }

        DB::transaction(function () use ($data, $shares) {
            $goals = Goal::where('user_id', auth()->id())->lockForUpdate()->get()->keyBy('id');
            if (collect($shares)->keys()->contains(fn ($id) => $goals->get($id)?->status !== 'active')) {
                throw ValidationException::withMessages(['shares' => 'One of the goals is not active any more. Reload the page and try again.']);
            }

            $this->check($goals->first(), $data['account_id'] ?? null, (float) $data['amount']);
            $split = (string) Str::ulid();
            foreach (GoalService::divide((float) $data['amount'], $shares) as $id => $amount) {
                if ($amount > 0) {
                    $this->move($goals[$id], $data['account_id'] ?? null, $amount, ['split_id' => $split, 'entry_date' => $data['entry_date'], 'note' => $data['note'] ?? null]);
                }
            }
            $goals->each(fn (Goal $goal) => $goal->update(['share' => $shares[$goal->id] ?? 0]));
        });

        return back();
    }

    /** Takes a divided amount back out of all its goals at once. */
    public function destroySplit(string $split)
    {
        DB::transaction(function () use ($split) {
            $goals = Goal::where('user_id', auth()->id())->lockForUpdate()->get()->keyBy('id');
            $entries = GoalEntry::where('split_id', $split)->whereIn('goal_id', $goals->keys())->get();
            abort_if($entries->isEmpty(), 404);

            foreach ($entries as $entry) {
                $this->check($goals[$entry->goal_id], $entry->account_id, -$entry->amount, 'split', $entry);
                $entry->delete();
            }
        });

        return back();
    }

    private function lastSplit(): ?array
    {
        $id = GoalEntry::whereNotNull('split_id')->whereRelation('goal', 'user_id', auth()->id())->latest('id')->value('split_id');

        return $id ? $this->splits([$id])[$id] : null;
    }

    /** The whole amount behind entries that were made by dividing one, by split id. */
    private function splits(array $ids): array
    {
        return GoalEntry::whereIn('split_id', $ids)->get()->groupBy('split_id')->map(fn ($entries, $id) => [
            'id' => $id,
            'amount' => round((float) $entries->sum('amount'), 2),
            'goals' => $entries->count(),
            'date' => $entries->first()->entry_date->toDateString(),
        ])->all();
    }

    /** Puts money from an account into a goal, or back when the amount is below zero. Call it in a transaction. */
    private function move(Goal $goal, ?int $accountId, float $change, array $entry, string $field = 'amount'): void
    {
        $this->check($goal, $accountId, $change, $field, $entry['entry_date']);
        $goal->entries()->create([...$entry, 'account_id' => $accountId, 'amount' => $change]);
    }

    /**
     * No more can leave a goal than lies there, or go into it than is free in the account, also not when two requests arrive together.
     * `$from` is the date of the change, or the entry that is deleted.
     */
    private function check(Goal $goal, ?int $accountId, float $change, string $field = 'amount', GoalEntry|\DateTimeInterface|string|null $from = null): void
    {
        Goal::whereKey($goal->id)->lockForUpdate()->first();
        $account = $accountId ? Account::where('user_id', $goal->user_id)->lockForUpdate()->find($accountId) : null;
        $where = $account ? " in {$account->name}" : '';

        if ($change < 0) {
            $saved = (float) $goal->entries()->where('account_id', $accountId)->sum('amount');
            if (round($saved + $change, 2) < 0) {
                throw ValidationException::withMessages([$field => "{$goal->name} has only ৳" . number_format($saved, 2) . $where]);
            }
            if ($from && round($this->lowest($goal, $accountId, $from) + $change, 2) < 0) {
                throw ValidationException::withMessages($from instanceof GoalEntry
                    ? [$field => "Money was taken out of {$goal->name} after this. Delete that first."]
                    : ['entry_date' => "Not all of it was in {$goal->name} on this date. Choose a later one."]);
            }
        } elseif ($account) {
            $free = (float) $account->amount - GoalService::held($goal->user_id)->get($accountId, 0);
            if (round($free - $change, 2) < 0) {
                throw ValidationException::withMessages([$field => 'Only ৳' . number_format(max(0, $free), 2) . " is free{$where}"]);
            }
        }
    }

    /** The least that lay in the goal from a date on, or from an entry on. The history would drop below zero if more than that left it there. */
    private function lowest(Goal $goal, ?int $accountId, GoalEntry|\DateTimeInterface|string $from): float
    {
        $date = $from instanceof GoalEntry ? null : Carbon::parse($from)->endOfDay();
        $total = $before = 0.0;
        $later = [];
        foreach ($goal->entries()->where('account_id', $accountId)->orderBy('entry_date')->orderBy('id')->get() as $entry) {
            $total += (float) $entry->amount;
            if ($later || ($date ? $entry->entry_date->gt($date) : $entry->is($from))) {
                $later[] = $total;
            } else {
                $before = $total;
            }
        }

        // Deleting an entry changes what lay there with it, not before it.
        return min($date ? [$before, ...$later] : $later);
    }

    /** Needed as soon as there is an account to choose. */
    private function accountRules(bool $needed = true): array
    {
        $usable = fn ($query) => $query->where('user_id', auth()->id())->where('status', 'active')->where('currency', 'BDT');

        return [$needed && $usable(Account::query())->exists() ? 'required' : 'nullable', 'integer', Rule::exists('accounts', 'id')->where($usable)];
    }

    private function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'target' => 'nullable|numeric|min:0.01|max:9999999999',
            'target_date' => 'nullable|date',
            'icon' => 'nullable|string|max:255',
            'color' => ['nullable', 'regex:/^#[0-9a-f]{6}$/i'],
            'note' => 'nullable|string|max:1000',
        ];
    }

    private function authorizeOwner(Goal $goal): void
    {
        abort_unless($goal->user_id === auth()->id(), 403);
    }
}
