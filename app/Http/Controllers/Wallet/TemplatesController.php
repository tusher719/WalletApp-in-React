<?php
// app/Http/Controllers/Wallet/TemplatesController.php
// VERSION: 1.1 - FIXED: Improved validation and error messages

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\RecordTemplate;
use App\Models\Account;
use App\Models\Record;
use App\Models\WalletCat;
use App\Models\WalletSubCat;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Inertia\Inertia;

class TemplatesController extends Controller
{
    use AuthorizesRequests;

    /**
     * Display all templates for the authenticated user
     */
    public function index()
    {
        $userId = auth()->id();

        // Get all templates with relationships
        $templates = RecordTemplate::forUser($userId)
            ->with([
                'account:id,name',
                'category:id,name,type',
                'subcategory:id,name',
                'toAccount:id,name',
                'tags:id,name,color,icon'
            ])
            ->orderBy('is_favorite', 'desc')
            ->orderBy('usage_count', 'desc')
            ->orderBy('name')
            ->get();

        // Get accounts, categories, and tags for creating/editing
        $accounts = Account::where('user_id', $userId)
            ->select('id', 'name', 'amount', 'account_type')
            ->orderBy('name')
            ->get();

        $categories = WalletCat::where('user_id', $userId)
            ->with(['subcategories' => function($query) use ($userId) {
                $query->where('user_id', $userId)
                      ->where('status', 'active')
                      ->select('id', 'category_id', 'name', 'subcat_icon', 'color');
            }])
            ->where('status', 'active')
            ->select('id', 'name', 'type', 'category_icon', 'color')
            ->orderBy('name')
            ->get();

        $tags = Tag::where('user_id', $userId)
            ->where('status', 'active')
            ->select('id', 'name', 'color', 'icon')
            ->orderBy('name')
            ->get();

        return Inertia::render('wallets/Templates/Index', [
            'templates' => $templates,
            'accounts' => $accounts,
            'categories' => $categories,
            'tags' => $tags,
        ]);
    }

    /**
     * Store a new template
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'required|string|max:50',
            'color' => 'required|string|max:9|regex:/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/',
            'type' => 'required|in:income,expense,transfer',
            'default_amount' => 'nullable|numeric|min:0',
            'account_id' => 'required|exists:accounts,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'to_account_id' => 'nullable|exists:accounts,id',
            'default_note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,mobile_banking,check,other',
            'is_favorite' => 'boolean',
            'tags' => 'array',
            'tags.*' => 'exists:tags,id',
        ], [
            'name.required' => 'Template name is required',
            'account_id.required' => 'Please select an account',
            'account_id.exists' => 'Selected account is invalid',
            'category_id.required' => 'Please select a category',
            'category_id.exists' => 'Selected category is invalid',
            'color.regex' => 'Color must be a valid hex code (e.g., #FF5733)',
            'to_account_id.exists' => 'Selected destination account is invalid',
        ]);

        try {
            DB::beginTransaction();

            // Verify account ownership
            $account = Account::where('id', $validated['account_id'])
                ->where('user_id', auth()->id())
                ->first();

            if (!$account) {
                throw new \Exception('You do not have permission to use this account');
            }

            // Verify category ownership
            $category = WalletCat::where('id', $validated['category_id'])
                ->where('user_id', auth()->id())
                ->first();

            if (!$category) {
                throw new \Exception('You do not have permission to use this category');
            }

            // Verify subcategory ownership if provided
            if (isset($validated['subcategory_id'])) {
                $subcategory = WalletSubCat::where('id', $validated['subcategory_id'])
                    ->where('user_id', auth()->id())
                    ->where('category_id', $validated['category_id'])
                    ->first();

                if (!$subcategory) {
                    throw new \Exception('Selected subcategory does not belong to the chosen category');
                }
            }

            // Verify to_account ownership if provided
            if (isset($validated['to_account_id'])) {
                $toAccount = Account::where('id', $validated['to_account_id'])
                    ->where('user_id', auth()->id())
                    ->first();

                if (!$toAccount) {
                    throw new \Exception('You do not have permission to use the destination account');
                }

                // Prevent same account transfer
                if ($validated['account_id'] === $validated['to_account_id']) {
                    throw new \Exception('Source and destination accounts must be different');
                }
            }

            // Verify tags ownership if provided
            if (!empty($validated['tags'])) {
                $tagCount = Tag::where('user_id', auth()->id())
                    ->whereIn('id', $validated['tags'])
                    ->count();

                if ($tagCount !== count($validated['tags'])) {
                    throw new \Exception('One or more selected tags are invalid');
                }
            }

            // Create template
            $template = RecordTemplate::create([
                'user_id' => auth()->id(),
                'name' => $validated['name'],
                'icon' => $validated['icon'],
                'color' => $validated['color'],
                'type' => $validated['type'],
                'default_amount' => $validated['default_amount'] ?? null,
                'account_id' => $validated['account_id'],
                'category_id' => $validated['category_id'],
                'subcategory_id' => $validated['subcategory_id'] ?? null,
                'to_account_id' => $validated['to_account_id'] ?? null,
                'default_note' => $validated['default_note'] ?? null,
                'payment_method' => $validated['payment_method'] ?? null,
                'is_favorite' => $validated['is_favorite'] ?? false,
                'usage_count' => 0,
            ]);

            // Attach tags
            if (!empty($validated['tags'])) {
                $template->tags()->attach($validated['tags']);
            }

            DB::commit();

            return redirect()
                ->route('template.index')
                ->with('success', 'Template created successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Template creation failed: ' . $e->getMessage(), [
                'user_id' => auth()->id(),
                'data' => $validated ?? [],
            ]);

            return redirect()
                ->back()
                ->withErrors(['error' => $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Update an existing template
     */
    public function update(Request $request, RecordTemplate $template)
    {
        $this->authorize('update', $template);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'required|string|max:50',
            'color' => 'required|string|max:9|regex:/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/',
            'type' => 'sometimes|in:income,expense,transfer',
            'default_amount' => 'nullable|numeric|min:0',
            'account_id' => 'required|exists:accounts,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'to_account_id' => 'nullable|exists:accounts,id',
            'default_note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|in:cash,card,bank_transfer,mobile_banking,check,other',
            'is_favorite' => 'boolean',
            'tags' => 'array',
            'tags.*' => 'exists:tags,id',
        ], [
            'name.required' => 'Template name is required',
            'account_id.required' => 'Please select an account',
            'category_id.required' => 'Please select a category',
            'color.regex' => 'Color must be a valid hex code (e.g., #FF5733)',
        ]);

        try {
            DB::beginTransaction();

            // Verify ownership of all related entities (same as store method)
            $account = Account::where('id', $validated['account_id'])
                ->where('user_id', auth()->id())
                ->first();

            if (!$account) {
                throw new \Exception('You do not have permission to use this account');
            }

            $category = WalletCat::where('id', $validated['category_id'])
                ->where('user_id', auth()->id())
                ->first();

            if (!$category) {
                throw new \Exception('You do not have permission to use this category');
            }

            if (isset($validated['to_account_id']) && $validated['account_id'] === $validated['to_account_id']) {
                throw new \Exception('Source and destination accounts must be different');
            }

            // Update template
            $template->update([
                'name' => $validated['name'],
                'icon' => $validated['icon'],
                'color' => $validated['color'],
                'type' => $validated['type'] ?? $template->type,
                'default_amount' => $validated['default_amount'] ?? null,
                'account_id' => $validated['account_id'],
                'category_id' => $validated['category_id'],
                'subcategory_id' => $validated['subcategory_id'] ?? null,
                'to_account_id' => $validated['to_account_id'] ?? null,
                'default_note' => $validated['default_note'] ?? null,
                'payment_method' => $validated['payment_method'] ?? null,
                'is_favorite' => $validated['is_favorite'] ?? false,
            ]);

            // Sync tags
            if (isset($validated['tags'])) {
                $template->tags()->sync($validated['tags']);
            } else {
                $template->tags()->detach();
            }

            DB::commit();

            return redirect()
                ->route('template.index')
                ->with('success', 'Template updated successfully');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Template update failed: ' . $e->getMessage(), [
                'template_id' => $template->id,
                'user_id' => auth()->id(),
            ]);

            return redirect()
                ->back()
                ->withErrors(['error' => $e->getMessage()])
                ->withInput();
        }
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
