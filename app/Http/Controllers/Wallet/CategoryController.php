<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\WalletCat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    // Display all categories
    public function index()
    {
        return Inertia::render('wallets/Index', [
            'categories' => WalletCat::with('user')->get(),
        ]);
    }

    // Store a new category
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_nature' => 'required|in:none,want,must,need',
            'category_icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'nullable|in:active,inactive',
        ]);

        $category = new WalletCat();
        $category->name = $validated['name'];
        $category->category_slug = Str::slug($validated['name']) . '-' . uniqid();
        $category->category_nature = $validated['category_nature'];
        $category->category_icon = $validated['category_icon'] ?? null;
        $category->color = $validated['color'] ?? null;
        $category->status = $validated['status'] ?? 'active';
        $category->user_id = auth()->id();
        $category->save();

        return redirect()->route('walletcat.index');
    }

    // Update an existing category
    public function update(Request $request, $id)
    {
        $category = WalletCat::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_nature' => 'required|in:none,want,must,need',
            'category_icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'nullable|in:active,inactive',
        ]);

        $category->name = $validated['name'];
        $category->category_slug = Str::slug($validated['name']) . '-' . uniqid();
        $category->category_nature = $validated['category_nature'];
        $category->category_icon = $validated['category_icon'] ?? null;
        $category->color = $validated['color'] ?? null;
        $category->status = $validated['status'] ?? $category->status;
        $category->save();

        return redirect()->route('walletcat.index');
    }

    // Delete a category
    public function destroy($id)
    {
        $category = WalletCat::findOrFail($id);
        $category->delete();

        return redirect()->route('walletcat.index');
    }
}
