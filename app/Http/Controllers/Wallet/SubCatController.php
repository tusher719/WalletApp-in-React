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
use Illuminate\Validation\Rule;

class SubCatController extends Controller
{
    /**
     * Display all subcategories
     */
    public function index()
    {
        $userId = auth()->id();

        $subcategories = WalletSubCat::where('user_id', $userId)
            ->with('category:id,name,category_icon,color,status')
            ->withCount('records')
            ->withSum(['records' => fn ($query) => $query->where('status', 'completed')], 'amount')
            ->orderBy('created_at', 'desc')
            ->get();

        $categories = WalletCat::where('user_id', $userId)
            ->select('id', 'name', 'category_icon', 'color', 'status')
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
        $validated = $this->validated($request);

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
        if ($walletsubcat->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $this->validated($request, $walletsubcat);

        if ($walletsubcat->name !== $validated['name']) {
            $validated['subcat_slug'] = Str::slug($validated['name']) . '-' . uniqid();
        }

        $walletsubcat->update($validated);

        return redirect()->back()->with('success', 'Subcategory updated successfully');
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

    private function validated(Request $request, ?WalletSubCat $subcategory = null): array
    {
        // Older duplicates can still be edited or archived; only a new or changed name has to be free.
        $sameName = $subcategory && $subcategory->name === $request->input('name')
            && $subcategory->category_id === (int) $request->input('category_id');

        return $request->validate([
            'category_id' => ['required', Rule::exists('wallet_cats', 'id')->where('user_id', auth()->id())],
            'name' => [
                'required', 'string', 'max:255',
                ...($sameName ? [] : [Rule::unique('wallet_sub_cats')
                    ->where('category_id', $request->input('category_id'))->ignore($subcategory?->id)]),
            ],
            'nature' => 'required|in:none,want,must,need',
            'subcat_icon' => 'required|string|max:255',
            'color' => 'required|string|max:9',
            'status' => 'required|in:active,inactive,archive',
        ], [
            'category_id.*' => 'Choose a category.',
            'name.unique' => 'This category already has a subcategory with this name.',
        ]);
    }
}
