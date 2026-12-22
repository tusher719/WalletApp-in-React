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
        $userId = auth()->id();

        $subcategories = WalletSubCat::where('user_id', $userId)
            ->with(['category', 'user'])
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

        $categories = WalletCat::where('user_id', $userId)
            ->select('id', 'name', 'category_icon', 'color')
            ->where('status', 'active')
            ->orderBy('name', 'asc')
            ->get();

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
        $userId = auth()->id();

        $validated = $request->validate([
            'category_id' => [
                'required',
                \Illuminate\Validation\Rule::exists('wallet_cats', 'id')->where('user_id', $userId),
            ],
            'name' => 'required|string|max:255',
            'nature' => 'required|in:none,want,must,need',
            'subcat_icon' => 'required|string|max:255',
            'color' => 'required|string|max:9',
            'status' => 'required|in:active,inactive,archive',
        ]);

        $validated['subcat_slug'] = Str::slug($validated['name']) . '-' . uniqid();
        $validated['user_id'] = $userId;

        WalletSubCat::create($validated);

        return redirect()->back()->with('success', 'Subcategory created successfully');
    }

    /**
     * Update an existing subcategory
     */
    public function update(Request $request, WalletSubCat $walletsubcat)
    {
        if ($walletsubcat->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $userId = auth()->id();

        try {
            $validated = $request->validate([
                'category_id' => [
                    'required',
                    \Illuminate\Validation\Rule::exists('wallet_cats', 'id')->where('user_id', $userId),
                ],
                'name' => 'required|string|max:255',
                'nature' => 'required|in:none,want,must,need',
                'subcat_icon' => 'required|string|max:255',
                'color' => 'required|string|max:9',
                'status' => 'required|in:active,inactive,archive',
            ]);

            // Generate slug only if name changed
            if ($walletsubcat->name !== $validated['name']) {
                $validated['subcat_slug'] = Str::slug($validated['name']) . '-' . uniqid();
            }

            $walletsubcat->update($validated);

            return redirect()->back()->with('success', 'Subcategory updated successfully');
        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()->withErrors($e->errors());
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to update subcategory');
        }
    }

    /**
     * Delete a subcategory
     */
    public function destroy(WalletSubCat $walletsubcat)
    {
        if ($walletsubcat->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $walletsubcat->delete();
        return redirect()->back()->with('success', 'Subcategory deleted successfully');
    }
}
