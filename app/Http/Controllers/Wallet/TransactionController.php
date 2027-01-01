<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

/**
 * Loans. A `transactions` row is a person and its histories are the money that went back and forth:
 * `expense` is money given to them, `income` (or `gift`) is money received from them.
 *
 * Every balance is worked out from the entries. The old target_amount and saved_amount columns
 * are no longer read or written.
 */
class TransactionController extends Controller
{
    public function index()
    {
        $people = Transaction::with(['histories' => fn ($query) => $query->with('splitPayment.event')->orderByDesc('id')])
            ->where('user_id', auth()->id())
            ->orderByDesc('id')
            ->get()
            ->map(function (Transaction $person) {
                $completed = $person->histories->where('status', 'completed');
                $given = round((float) $completed->where('type', 'expense')->sum('amount'), 2);
                $received = round((float) $completed->whereIn('type', ['income', 'gift'])->sum('amount'), 2);

                return [
                    'id' => $person->id,
                    'name' => $person->name,
                    'icon' => $person->icon,
                    'color' => $person->color_id,
                    'status' => $person->status,
                    'due_date' => $person->target_date ? substr($person->target_date, 0, 10) : null,
                    'note' => $person->note,
                    'given' => $given,
                    'received' => $received,
                    // Above zero they owe the user, below zero the user owes them.
                    'balance' => round($given - $received, 2),
                    'entries' => $person->histories->map(fn (TransactionHistory $entry) => [
                        'id' => $entry->id,
                        'type' => $entry->type,
                        'amount' => (float) $entry->amount,
                        'date' => $entry->date?->toDateString(),
                        'time' => $entry->time?->format('H:i'),
                        'payment_method' => $entry->payment_method,
                        'charge' => $entry->charge,
                        'transaction_ref' => $entry->transaction_ref,
                        'status' => $entry->status,
                        'note' => $entry->note,
                        // The event it was moved from.
                        'split' => $entry->splitPayment?->event->only(['id', 'name']),
                    ])->values(),
                ];
            });

        return Inertia::render('wallets/Loans/Index', ['people' => $people]);
    }

    public function store(Request $request)
    {
        $person = $this->validatePerson($request);
        $entry = $request->validate([
            'amount' => 'nullable|numeric|min:0.01|max:9999999999',
            'type' => 'required_with:amount|in:income,expense',
            'payment_method' => 'required_with:amount|in:cash,bkash,nagad,rocket,bank,other',
            'date' => 'nullable|required_with:amount|date',
        ]);

        DB::transaction(function () use ($person, $entry) {
            $created = Transaction::create($person + ['user_id' => auth()->id(), 'status' => 'active']);

            if (! empty($entry['amount'])) {
                $created->histories()->create($entry + ['status' => 'completed']);
            }
        });

        return redirect()->back()->with('success', 'Person added');
    }

    public function update(Request $request, $id)
    {
        $person = Transaction::where('user_id', auth()->id())->findOrFail($id);
        $status = $request->validate(['status' => 'required|in:active,inactive']);

        $person->update($this->validatePerson($request) + $status);

        return redirect()->back()->with('success', 'Person updated');
    }

    /** Also deletes the person's entries (cascade), so the page says how many before asking. */
    public function destroy($id)
    {
        $person = Transaction::where('user_id', auth()->id())->findOrFail($id);
        $files = $person->histories()->whereNotNull('attachment')->pluck('attachment')->all();

        $person->delete();
        Storage::disk('public')->delete($files);

        return redirect()->back()->with('success', 'Person deleted');
    }

    private function validatePerson(Request $request): array
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:255',
            'color' => ['nullable', 'regex:/^#[0-9a-f]{6}$/i'],
            'due_date' => 'nullable|date',
            'note' => 'nullable|string|max:255',
        ]);

        return [
            'name' => $data['name'],
            'icon' => $data['icon'] ?? null,
            'color_id' => $data['color'] ?? null,
            'target_date' => $data['due_date'] ?? null,
            'note' => $data['note'] ?? null,
        ];
    }
}
