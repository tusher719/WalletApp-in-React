<?php
// app/Http/Controllers/Wallet/TemplatesController.php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\RecordTemplate;
use App\Models\Record;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Inertia\Inertia;

class TemplatesController extends Controller
{
    use AuthorizesRequests;

    /** The form takes its accounts, categories and tags from the shared `globalTransactionData`. */
    public function index()
    {
        return Inertia::render('wallets/Templates/Index', [
            'templates' => RecordTemplate::forUser(auth()->id())
                ->with([
                    'account:id,name',
                    'toAccount:id,name',
                    'category:id,name',
                    'subcategory:id,name',
                    'tags:id,name,color,icon',
                ])
                ->get(),
        ]);
    }

    public function store(Request $request)
    {
        [$values, $tags] = $this->validated($request);

        DB::transaction(function () use ($values, $tags) {
            RecordTemplate::create($values + ['user_id' => auth()->id(), 'usage_count' => 0])->tags()->attach($tags);
        });

        return redirect()->route('template.index')->with('success', 'Template created successfully');
    }

    public function update(Request $request, RecordTemplate $template)
    {
        $this->authorize('update', $template);
        [$values, $tags] = $this->validated($request);

        DB::transaction(function () use ($template, $values, $tags) {
            $template->update($values);
            $template->tags()->sync($tags);
        });

        return redirect()->route('template.index')->with('success', 'Template updated successfully');
    }

    /** Everything a template points to must belong to the user. Returns the template's values and its tag ids. */
    private function validated(Request $request): array
    {
        $own = fn (string $table) => Rule::exists($table, 'id')->where('user_id', auth()->id());

        $values = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'required|string|max:50',
            'color' => ['required', 'regex:/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/'],
            'type' => 'required|in:income,expense,transfer',
            'default_amount' => 'nullable|numeric|min:0|max:9999999999999.99',
            'account_id' => ['required', $own('accounts')],
            'to_account_id' => ['nullable', 'required_if:type,transfer', 'different:account_id', $own('accounts')],
            'category_id' => ['required', $own('wallet_cats')],
            'subcategory_id' => ['nullable', $own('wallet_sub_cats')->where('category_id', $request->input('category_id'))],
            'default_note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,mobile_banking,check,other',
            'is_favorite' => 'boolean',
            'tags' => 'array',
            'tags.*' => [$own('tags')],
        ], [
            'name.required' => 'Enter a name',
            'color.regex' => 'Choose a valid color',
            'account_id.*' => 'Choose one of your accounts',
            'to_account_id.different' => 'Choose another account than the one the money comes from',
            'to_account_id.*' => 'Choose where the money goes',
            'category_id.*' => 'Choose one of your categories',
            'subcategory_id.*' => 'This subcategory is not part of the category',
            'tags.*.exists' => 'One of the tags no longer exists',
        ]);

        // Fields left empty are cleared, and an amount of 0 means that it is entered each time.
        $values += array_fill_keys(['default_amount', 'to_account_id', 'subcategory_id', 'default_note', 'payment_method'], null);
        $values['default_amount'] = (float) $values['default_amount'] ?: null;
        if ($values['type'] !== 'transfer') {
            $values['to_account_id'] = null;
        }

        return [Arr::except($values, 'tags'), $values['tags'] ?? []];
    }

    /**
     * Delete a template
     */
    public function destroy(RecordTemplate $template)
    {
        $this->authorize('delete', $template);

        try {
            DB::beginTransaction();

            // Detach tags
            $template->tags()->detach();

            // Delete template
            $template->delete();

            DB::commit();

            return redirect()
                ->route('template.index')
                ->with('success', 'Template deleted successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Template deletion failed: ' . $e->getMessage(), [
                'template_id' => $template->id,
                'user_id' => auth()->id(),
            ]);

            return redirect()
                ->back()
                ->withErrors(['error' => 'Failed to delete template']);
        }
    }

    /**
     * Toggle favorite status
     */
    public function toggleFavorite(RecordTemplate $template)
    {
        $this->authorize('update', $template);

        try {
            $template->update([
                'is_favorite' => !$template->is_favorite
            ]);

            return redirect()
                ->back()
                ->with('success', $template->is_favorite ? 'Added to favorites' : 'Removed from favorites');

        } catch (\Exception $e) {
            Log::error('Toggle favorite failed: ' . $e->getMessage(), [
                'template_id' => $template->id,
                'user_id' => auth()->id(),
            ]);

            return redirect()
                ->back()
                ->withErrors(['error' => 'Failed to update template']);
        }
    }

    /**
     * Create a transaction from template
     */
    public function useTemplate(RecordTemplate $template)
    {
        $this->authorize('view', $template);

        try {
            DB::beginTransaction();

            // Create record from template
            $record = Record::create([
                'user_id' => auth()->id(),
                'type' => $template->type,
                'amount' => $template->default_amount ?? 0,
                'account_id' => $template->account_id,
                'category_id' => $template->category_id,
                'subcategory_id' => $template->subcategory_id,
                'to_account_id' => $template->to_account_id,
                'transaction_date' => now()->format('Y-m-d'),
                'transaction_time' => now()->format('H:i'),
                'note' => $template->default_note,
                'payment_method' => $template->payment_method,
                'status' => 'completed',
            ]);

            // Attach tags
            if ($template->tags()->exists()) {
                $record->tags()->attach($template->tags->pluck('id'));
            }

            // Update account balances (if completed)
            if ($record->status === 'completed') {
                $this->updateAccountBalances($record);
            }

            // Increment template usage count
            $template->increment('usage_count');
            $template->update(['last_used_at' => now()]);

            DB::commit();

            return redirect()
                ->route('template.index')
                ->with('success', "Transaction created from template '{$template->name}'! 🎉");

        } catch (\Exception $e) {
            DB::rollBack();

            Log::error('Template use failed: ' . $e->getMessage(), [
                'template_id' => $template->id,
                'user_id' => auth()->id(),
            ]);

            return redirect()
                ->back()
                ->withErrors(['error' => 'Failed to create transaction from template']);
        }
    }

    /**
     * Update account balances after transaction
     */
    private function updateAccountBalances($record)
    {
        if ($record->type === 'income') {
            $record->account->increment('amount', $record->amount);
        } elseif ($record->type === 'expense') {
            $record->account->decrement('amount', $record->amount);
        } elseif ($record->type === 'transfer') {
            $record->account->decrement('amount', $record->amount);
            if ($record->toAccount) {
                $record->toAccount->increment('amount', $record->amount);
            }
            // Deduct transfer fee if applicable
            if ($record->transfer_fee && $record->transfer_fee > 0) {
                $record->account->decrement('amount', $record->transfer_fee);
            }
        }
    }

}
