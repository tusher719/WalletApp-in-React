<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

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
        $this->findOwn($id)->update($this->validateEntry($request));

        return redirect()->back()->with('success', 'Entry updated');
    }

    public function destroy($id)
    {
        $entry = $this->findOwn($id);
        $file = $entry->attachment;

        $entry->delete();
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
