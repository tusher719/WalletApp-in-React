<?php
// app/Http/Controllers/Wallet/TemplatesController.php
// VERSION: 1.0 - Template Management Controller

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\RecordTemplate;
use App\Models\Account;
use App\Models\WalletCat;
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
            'color' => 'required|string|max:7', // hex color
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
        ]);

        try {
            DB::beginTransaction();

            // Verify account ownership
            $account = Account::where('id', $validated['account_id'])
                ->where('user_id', auth()->id())
                ->firstOrFail();

            // Verify category ownership
            $category = WalletCat::where('id', $validated['category_id'])
                ->where('user_id', auth()->id())
                ->firstOrFail();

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
            Log::error('Template creation failed: ' . $e->getMessage());
            return redirect()
                ->back()
                ->with('error', 'Failed to create template')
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
            'color' => 'required|string|max:7',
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
        ]);

        try {
            DB::beginTransaction();

            // Update template
            $template->update([
                'name' => $validated['name'],
                'icon' => $validated['icon'],
                'color' => $validated['color'],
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
            Log::error('Template update failed: ' . $e->getMessage());
            return redirect()
                ->back()
                ->with('error', 'Failed to update template')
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
            // Detach tags
            $template->tags()->detach();

            // Delete template
            $template->delete();

            return redirect()
                ->route('template.index')
                ->with('success', 'Template deleted successfully');

        } catch (\Exception $e) {
            Log::error('Template deletion failed: ' . $e->getMessage());
            return redirect()
                ->back()
                ->with('error', 'Failed to delete template');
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
            Log::error('Toggle favorite failed: ' . $e->getMessage());
            return redirect()
                ->back()
                ->with('error', 'Failed to update template');
        }
    }
}
