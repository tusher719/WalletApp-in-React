<?php
// app/Http/Controllers/Wallet/RecordTemplateController.php - NEW

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\RecordTemplate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class RecordTemplateController extends Controller
{
    /**
     * Get all templates for user
     */
    public function index()
    {
        $templates = RecordTemplate::forUser(auth()->id())
            ->with([
                'account:id,name,icon,color',
                'toAccount:id,name,icon,color',
                'category:id,name,category_icon,color',
                'subcategory:id,name,subcat_icon,color',
                'tags:id,name,color,icon'
            ])
            ->orderBy('is_favorite', 'desc')
            ->orderBy('display_order', 'asc')
            ->orderBy('usage_count', 'desc')
            ->get();

        return response()->json($templates);
    }

    /**
     * Store new template
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:20',
            'type' => 'required|in:income,expense,transfer',
            'default_amount' => 'nullable|numeric|min:0',
            'account_id' => 'required|exists:accounts,id',
            'to_account_id' => 'nullable|exists:accounts,id',
            'category_id' => 'required|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'default_note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|string|max:50',
            'status' => 'required|in:completed,pending,cancelled',
            'is_favorite' => 'boolean',
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
        ]);

        try {
            DB::beginTransaction();

            $validated['user_id'] = auth()->id();
            $tags = $validated['tags'] ?? [];
            unset($validated['tags']);

            $template = RecordTemplate::create($validated);

            if (!empty($tags)) {
                $template->tags()->attach($tags);
            }

            DB::commit();

            // Clear cache
            cache()->forget("user_" . auth()->id() . "_templates");

            return response()->json([
                'message' => 'Template created successfully',
                'template' => $template->load(['account', 'category', 'tags'])
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Template creation failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to create template'
            ], 500);
        }
    }

    /**
     * Update template
     */
    public function update(Request $request, RecordTemplate $template)
    {
        if ($template->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'icon' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:20',
            'type' => 'sometimes|in:income,expense,transfer',
            'default_amount' => 'nullable|numeric|min:0',
            'account_id' => 'sometimes|exists:accounts,id',
            'to_account_id' => 'nullable|exists:accounts,id',
            'category_id' => 'sometimes|exists:wallet_cats,id',
            'subcategory_id' => 'nullable|exists:wallet_sub_cats,id',
            'default_note' => 'nullable|string|max:1000',
            'payment_method' => 'nullable|string|max:50',
            'status' => 'sometimes|in:completed,pending,cancelled',
            'is_favorite' => 'boolean',
            'display_order' => 'integer',
            'tags' => 'nullable|array',
            'tags.*' => 'exists:tags,id',
        ]);

        try {
            DB::beginTransaction();

            $tags = $validated['tags'] ?? null;
            unset($validated['tags']);

            $template->update($validated);

            if ($tags !== null) {
                $template->tags()->sync($tags);
            }

            DB::commit();

            // Clear cache
            cache()->forget("user_" . auth()->id() . "_templates");

            return response()->json([
                'message' => 'Template updated successfully',
                'template' => $template->load(['account', 'category', 'tags'])
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Template update failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to update template'
            ], 500);
        }
    }

    /**
     * Delete template
     */
    public function destroy(RecordTemplate $template)
    {
        if ($template->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            $template->delete();

            // Clear cache
            cache()->forget("user_" . auth()->id() . "_templates");

            return response()->json([
                'message' => 'Template deleted successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Template deletion failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to delete template'
            ], 500);
        }
    }

    /**
     * Toggle favorite status
     */
    public function toggleFavorite(RecordTemplate $template)
    {
        if ($template->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $template->update([
            'is_favorite' => !$template->is_favorite
        ]);

        // Clear cache
        cache()->forget("user_" . auth()->id() . "_templates");

        return response()->json([
            'message' => 'Favorite status updated',
            'is_favorite' => $template->is_favorite
        ]);
    }

    /**
     * Reorder templates
     */
    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'templates' => 'required|array',
            'templates.*.id' => 'required|exists:record_templates,id',
            'templates.*.display_order' => 'required|integer',
        ]);

        try {
            DB::beginTransaction();

            foreach ($validated['templates'] as $item) {
                RecordTemplate::where('id', $item['id'])
                    ->where('user_id', auth()->id())
                    ->update(['display_order' => $item['display_order']]);
            }

            DB::commit();

            // Clear cache
            cache()->forget("user_" . auth()->id() . "_templates");

            return response()->json([
                'message' => 'Templates reordered successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Template reorder failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to reorder templates'
            ], 500);
        }
    }
}
