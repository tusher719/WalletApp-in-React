<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Tag;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class TagController extends Controller
{
    public function index()
    {
        // ✅ Only show current user's tags
        return Inertia::render('wallets/tags/Index', [
            'tags' => Tag::where('user_id', auth()->id())
                ->withCount('records')
                ->withSum(['records' => fn ($query) => $query->where('status', 'completed')], 'amount')
                ->latest()
                ->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                // ✅ Unique per user
                'unique:tags,name,NULL,id,user_id,' . auth()->id()
            ],
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive',
        ], [
            'name.unique' => 'You already have a tag with this name.',
        ]);

        // ✅ Generate unique slug with user prefix
        $validated['slug'] = Str::slug($validated['name']) . '-' . auth()->id() . '-' . uniqid();
        $validated['user_id'] = auth()->id();

        Tag::create($validated);

        return redirect()->back()->with('success', 'Tag created successfully');
    }

    public function update(Request $request, Tag $wallettag)
    {
        // ✅ Authorization check
        if ($wallettag->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                // ✅ Unique per user, excluding current tag
                'unique:tags,name,' . $wallettag->id . ',id,user_id,' . auth()->id()
            ],
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive',
        ], [
            'name.unique' => 'You already have a tag with this name.',
        ]);

        // ✅ Regenerate slug if name changed
        if ($validated['name'] !== $wallettag->name) {
            $validated['slug'] = Str::slug($validated['name']) . '-' . auth()->id() . '-' . uniqid();
        }

        $wallettag->update($validated);

        return redirect()->back()->with('success', 'Tag updated successfully');
    }

    public function destroy(Tag $wallettag)
    {
        // ✅ Authorization check
        if ($wallettag->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $wallettag->delete();
        return redirect()->back()->with('success', 'Tag deleted successfully');
    }
}
