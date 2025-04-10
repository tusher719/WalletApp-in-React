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
     * Display all subcategories with their parent categories and users.
     */
    public function index()
    {
        return Inertia::render('wallets/SubCategory', [
            'subcategories' => WalletSubCat::with(['category', 'user'])->get(),
            'categories' => WalletCat::select('id', 'name')->get(), // For dropdowns in create/edit forms
        ]);
    }

    /**
     * Store a new subcategory.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:wallet_cats,id',
            'name' => 'required|string|max:255',
            'nature' => 'required|in:none,want,must,need',
            'subcat_icon' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:255',
        ]);

        $subcategory = new WalletSubCat();
        $subcategory->category_id = $validated['category_id'];
        $subcategory->name = $validated['name'];
        $subcategory->subcat_slug = Str::slug($validated['name']) . '-' . uniqid();
        $subcategory->nature = $validated['nature'];
        $subcategory->subcat_icon = $validated['subcat_icon'] ?? null;
        $subcategory->color = $validated['color'] ?? null;
        $subcategory->status = 'active'; // Default status
        $subcategory->user_id = auth()->id();
        $subcategory->save();

        return redirect()->route('walletsubcat.index')->with('success', 'Subcategory created successfully');
    }

    /**
     * Update an existing subcategory.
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
        ]);

        $subcategory->category_id = $validated['category_id'];
        $subcategory->name = $validated['name'];
        $subcategory->subcat_slug = Str::slug($validated['name']) . '-' . uniqid();
        $subcategory->nature = $validated['nature'];
        $subcategory->subcat_icon = $validated['subcat_icon'] ?? null;
        $subcategory->color = $validated['color'] ?? null;
        $subcategory->save();

        return redirect()->route('walletsubcat.index')->with('success', 'Subcategory updated successfully');
    }

    /**
     * Delete a subcategory.
     */
    public function destroy($id)
    {
        $subcategory = WalletSubCat::findOrFail($id);
        $subcategory->delete();
        return redirect()->route('walletsubcat.index')->with('success', 'Subcategory deleted successfully');
    }
}
