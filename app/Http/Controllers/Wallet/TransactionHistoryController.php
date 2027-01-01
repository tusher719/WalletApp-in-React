<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionHistory;
use App\Services\SplitService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/** The entries of a loan: money given to a person or received from them. */
class TransactionHistoryController extends Controller
{
    public function store(Request $request)
    {
        $request->validate(['transaction_id' => 'required|integer']);
        $person = Transaction::where('user_id', auth()->id())->findOrFail($request->integer('transaction_id'));

        $person->histories()->create($this->validateEntry($request) + ['status' => 'completed']);

        return redirect()->back()->with('success', 'Entry added');
    }

    public function update(Request $request, $id)
    {
        // Status, time and attachment have no field in the form and keep their value.
        $entry = $this->findOwn($id);
        $data = $this->validateEntry($request);
        if ($entry->splitPayment && ($data['type'] !== $entry->type || SplitService::paisa($data['amount']) !== SplitService::paisa($entry->amount))) {
            throw ValidationException::withMessages(['amount' => "This comes from {$entry->splitPayment->event->name} in Split. Change it there."]);
        }
        $entry->update($data);

        return redirect()->back()->with('success', 'Entry updated');
    }

    /** An entry that came from Split is open there again. */
    public function destroy($id, SplitService $splits)
    {
        $entry = $this->findOwn($id);
        $file = $entry->attachment;

        DB::transaction(fn () => $entry->splitPayment ? $splits->takeBack($entry) : $entry->delete());
        if ($file) {
            Storage::disk('public')->delete($file);
        }

        return redirect()->back()->with('success', 'Entry deleted');
    }

    private function findOwn($id): TransactionHistory
    {
        return TransactionHistory::whereHas('transaction', fn ($query) => $query->where('user_id', auth()->id()))
            ->findOrFail($id);
    }

    private function validateEntry(Request $request): array
    {
        return $request->validate([
            'type' => 'required|in:income,expense,gift',
            'amount' => 'required|numeric|min:0.01|max:9999999999',
            'date' => 'required|date',
            'payment_method' => 'required|in:cash,bkash,nagad,rocket,bank,other',
            'charge' => 'nullable|numeric|min:0|max:9999999999',
            'transaction_ref' => 'nullable|string|max:255',
            'note' => 'nullable|string|max:2000',
        ]);
    }
}
