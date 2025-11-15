<?php
// app/Http/Controllers/Wallet/SubCatController.php
// VERSION: 2.0 - Added archive status support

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
        $subcategories = WalletSubCat::with(['category', 'user'])
            ->select([
                'id',
                'category_id',
                'user_id',
                'name',
                'subcat_slug',
                'nature',
                'subcat_icon',
                'color',
                'status',
                'created_at',
                'updated_at'
            ])
            ->orderBy('created_at', 'desc')
            ->get();

        $categories = WalletCat::select('id', 'name', 'category_icon', 'color')
            ->where('status', 'active')
            ->orderBy('name', 'asc')
            ->get();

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
            'subcat_icon' => 'required|string|max:255',
            'color' => 'required|string|max:7',
            'status' => 'required|in:active,inactive,archive',
        ]);

        $validated['subcat_slug'] = Str::slug($validated['name']) . '-' . uniqid();
        $validated['user_id'] = auth()->id();

        WalletSubCat::create($validated);

        return redirect()->back()->with('success', 'Subcategory created successfully');
    }

    /**
     * Update an existing subcategory
     */
    public function update(Request $request, WalletSubCat $walletsubcat)
    {
        Log::info('Subcategory Update Request:', [
            'id' => $walletsubcat->id,
            'current_name' => $walletsubcat->name,
            'request_data' => $request->all(),
        ]);

        try {
            $validated = $request->validate([
                'category_id' => 'required|exists:wallet_cats,id',
                'name' => 'required|string|max:255',
                'nature' => 'required|in:none,want,must,need',
                'subcat_icon' => 'required|string|max:255',
                'color' => 'required|string|max:7',
                'status' => 'required|in:active,inactive,archive',
            ]);

            // Generate slug only if name changed
            if ($walletsubcat->name !== $validated['name']) {
                $validated['subcat_slug'] = Str::slug($validated['name']) . '-' . uniqid();
            }

            Log::info('Validated data:', $validated);

            $walletsubcat->update($validated);

            Log::info('After update:', $walletsubcat->fresh()->toArray());

            return redirect()->back()->with('success', 'Subcategory updated successfully');
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed:', $e->errors());
            return redirect()->back()->withErrors($e->errors());
        } catch (\Exception $e) {
            Log::error('Update failed:', ['error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update subcategory');
        }
    }

    /**
     * Delete a subcategory
     */
    public function destroy(WalletSubCat $walletsubcat)
    {
        $walletsubcat->delete();
        return redirect()->back()->with('success', 'Subcategory deleted successfully');
    }
}
