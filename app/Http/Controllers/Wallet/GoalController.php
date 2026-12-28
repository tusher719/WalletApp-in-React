<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Goal;
use App\Models\GoalEntry;
use App\Services\GoalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class GoalController extends Controller
{
    public function __construct(private GoalService $goals) {}

    public function index()
    {
        return Inertia::render('wallets/Goals/Index', [
            'goals' => Goal::where('user_id', auth()->id())->with('entries')->latest('id')->get()->map(fn (Goal $goal) => $this->goals->format($goal)),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([...$this->rules(), 'saved' => 'nullable|numeric|min:0|max:9999999999']);

        $goal = DB::transaction(function () use ($data) {
            $goal = Goal::create([...collect($data)->except('saved')->all(), 'user_id' => auth()->id()]);
            if (($data['saved'] ?? 0) > 0) {
                $goal->entries()->create(['amount' => $data['saved'], 'entry_date' => today(), 'note' => 'Already saved']);
            }

            return $goal;
        });

        return redirect()->route('goal.show', $goal);
    }

    public function show(Goal $goal)
    {
        $this->authorizeOwner($goal);
        $goal->load(['entries' => fn ($query) => $query->orderByDesc('entry_date')->orderByDesc('id')]);

        return Inertia::render('wallets/Goals/Show', [
            'goal' => $this->goals->format($goal),
            'entries' => $goal->entries->map(fn (GoalEntry $entry) => [
                'id' => $entry->id,
                'amount' => (float) $entry->amount,
                'date' => $entry->entry_date->toDateString(),
                'note' => $entry->note,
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
            'amount' => 'required|numeric|min:0.01|max:9999999999',
            'entry_date' => 'required|date|before_or_equal:today',
            'note' => 'nullable|string|max:255',
        ]);

        $this->changeSaved($goal, $data['kind'] === 'take' ? -$data['amount'] : $data['amount'], 'amount',
            fn (float $amount) => $goal->entries()->create(['amount' => $amount, 'entry_date' => $data['entry_date'], 'note' => $data['note'] ?? null]));

        return back();
    }

    public function destroyEntry(Goal $goal, GoalEntry $entry)
    {
        $this->authorizeOwner($goal);
        abort_unless($entry->goal_id === $goal->id, 404);
        $this->changeSaved($goal, -$entry->amount, 'entry', fn () => $entry->delete());

        return back();
    }

    /** More than what is saved can never leave, also not when two requests arrive together. */
    private function changeSaved(Goal $goal, float $change, string $field, callable $save): void
    {
        DB::transaction(function () use ($goal, $change, $field, $save) {
            Goal::whereKey($goal->id)->lockForUpdate()->first();
            $saved = (float) $goal->entries()->sum('amount');
            if ($change < 0 && round($saved + $change, 2) < 0) {
                throw ValidationException::withMessages([$field => 'Only ৳' . number_format($saved, 2) . ' is saved']);
            }
            $save($change);
        });
    }

    private function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'target' => 'required|numeric|min:0.01|max:9999999999',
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
