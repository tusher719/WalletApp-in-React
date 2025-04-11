<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Tag;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class TagController extends Controller
{
    //
    public function index()
    {
        return Inertia::render('wallets/tags/Index', [
            'tags' => Tag::with('user')->get(),
        ]);
    }
    // Store a new category
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
        ]);

        $tag = new Tag();
        $tag->name = $validated['name'];
        $tag->slug = Str::slug($validated['name']) . '-' . uniqid();
        $tag->icon = $validated['icon'] ?? null;
        $tag->color = $validated['color'] ?? null;
        $tag->status = 'active';
        $tag->user_id = auth()->id();
        $tag->save();

        return redirect()->route('wallets.tag.index')->with('success', 'Tag created successfully');
    }
    // Update an existing category
    public function update(Request $request, $id)
    {
        $tag = Tag::findOrFail($id);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
        ]);

        $tag->name = $validated['name'];
        $tag->slug = Str::slug($validated['name']) . '-' . uniqid();
        $tag->icon = $validated['icon'] ?? null;
        $tag->color = $validated['color'] ?? null;
        $tag->status = 'active';
        $tag->user_id = auth()->id();
        $tag->save();

        return redirect()->route('wallets.tag.index')->with('success', 'Tag updated successfully');
    }
    // Delete an existing category
    public function destroy($id)
    {
        $tag = Tag::findOrFail($id);
        $tag->delete();

        return redirect()->route('wallets.tag.index')->with('success', 'Tag deleted successfully');
    }
    // Restore a deleted category
    public function restore($id)
    {
        $tag = Tag::withTrashed()->findOrFail($id);
        $tag->restore();

        return redirect()->route('wallets.tag.index')->with('success', 'Tag restored successfully');
    }
    // Force delete a category
    public function forceDelete($id)
    {
        $tag = Tag::withTrashed()->findOrFail($id);
        $tag->forceDelete();

        return redirect()->route('wallets.tag.index')->with('success', 'Tag permanently deleted successfully');
    }
}
