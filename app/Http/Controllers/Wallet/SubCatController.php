<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\WalletCat;
use App\Models\WalletSubCat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class SubCatController extends Controller
{
    /**
     * Display all subcategories
     */
    public function index()
    {
        return Inertia::render('wallets/SubCategory', [
            'subcategories' => WalletSubCat::with(['category', 'user'])->get(),
            'categories' => WalletCat::select('id', 'name', 'category_icon', 'color')->get(),
        ]);
    }

    /**
     * Store a new subcategory
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:wallet_cats,id',
            'name' => 'required|string|max:255',
            'nature' => 'required|in:none,want,must,need',
            'subcat_icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'nullable|in:active,inactive',
        ]);

        $subcategory = new WalletSubCat();
        $subcategory->category_id = $validated['category_id'];
        $subcategory->name = $validated['name'];
        $subcategory->subcat_slug = Str::slug($validated['name']) . '-' . uniqid();
        $subcategory->nature = $validated['nature'];
        $subcategory->subcat_icon = $validated['subcat_icon'] ?? null;
        $subcategory->color = $validated['color'] ?? null;
        $subcategory->status = $validated['status'] ?? 'active';
        $subcategory->user_id = auth()->id();
        $subcategory->save();

        return redirect()->route('walletsubcat.index');
    }

    /**
     * Update an existing subcategory
     */
    public function update(Request $request, $id)
    {
        $subcategory = WalletSubCat::findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'required|exists:wallet_cats,id',
            'name' => 'required|string|max:255',
            'nature' => 'required|in:none,want,must,need',
            'subcat_icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
            'status' => 'nullable|in:active,inactive',
        ]);

        $subcategory->category_id = $validated['category_id'];
        $subcategory->name = $validated['name'];
        $subcategory->subcat_slug = Str::slug($validated['name']) . '-' . uniqid();
        $subcategory->nature = $validated['nature'];
        $subcategory->subcat_icon = $validated['subcat_icon'] ?? null;
        $subcategory->color = $validated['color'] ?? null;
        $subcategory->status = $validated['status'] ?? $subcategory->status;
        $subcategory->save();

        return redirect()->route('walletsubcat.index');
    }

    /**
     * Delete a subcategory
     */
    public function destroy($id)
    {
        $subcategory = WalletSubCat::findOrFail($id);
        $subcategory->delete();

        return redirect()->route('walletsubcat.index');
    }
}
