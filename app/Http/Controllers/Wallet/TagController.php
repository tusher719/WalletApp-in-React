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
            'status' => 'required|in:active,inactive',
        ]);

        $validated['slug'] = Str::slug($validated['name']) . '-' . uniqid();
        $validated['user_id'] = auth()->id();

        Tag::create($validated);

        return redirect()->back()->with('success', 'Tag created successfully');
    }


    // Update an existing category
    public function update(Request $request, Tag $wallettag)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive',
        ]);

        $validated['slug'] = Str::slug($validated['name']) . '-' . uniqid();

        $wallettag->update($validated);

        return redirect()->back()->with('success', 'Tag updated successfully');
    }


    // Delete an existing category
    public function destroy(Tag $wallettag)
    {
        $wallettag->delete();
        return redirect()->back()->with('success', 'Tag deleted successfully');
    }
}
