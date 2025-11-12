<?php
// app/Http/Controllers/Wallet/SubCatController.php - VERSION 1.0

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\WalletCat;
use App\Models\WalletSubCat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class SubCatController extends Controller
{
    /**
     * Display all subcategories
     */
    public function index()
    {
        // ✅ CRITICAL FIX: Load relationships properly
        $subcategories = WalletSubCat::with(['category', 'user'])
            ->orderBy('created_at', 'desc')
            ->get();

        $categories = WalletCat::select('id', 'name', 'category_icon', 'color')
            ->where('status', 'active')
            ->orderBy('name', 'asc')
            ->get();
        // 🔍 DEBUG: Log to Laravel log
        Log::info('Subcategories count: ' . $subcategories->count());
        Log::info('Categories count: ' . $categories->count());

        return Inertia::render('wallets/SubCategory', [
            'subcategories' => $subcategories,
            'categories' => $categories,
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
        $subcategory->subcat_icon = $validated['subcat_icon'] ?? 'Layers';
        $subcategory->color = $validated['color'] ?? '#a855f7';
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
        $subcategory->subcat_icon = $validated['subcat_icon'] ?? $subcategory->subcat_icon;
        $subcategory->color = $validated['color'] ?? $subcategory->color;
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
