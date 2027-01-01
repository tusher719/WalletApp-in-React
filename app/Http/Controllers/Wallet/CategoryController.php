<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\WalletCat;
use App\Services\ReceiptService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CategoryController extends Controller
{
    // Display all categories
    public function index()
    {
        $own = fn ($query) => $query->where('user_id', auth()->id());
        $categories = WalletCat::where('user_id', auth()->id())
            ->with(['subcategories' => $own])
            ->withCount(['subcategories' => $own, 'records', 'templates'])
            ->withSum(['records' => fn ($query) => $query->where('status', 'completed')], 'amount')
            ->latest()
            ->get();

        return Inertia::render('wallets/Index', [
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $this->validated($request);

        $validated['category_slug'] = Str::slug($validated['name']) . '-' . uniqid();
        $validated['user_id'] = auth()->id();

        WalletCat::create($validated);

        return redirect()->back()->with('success', 'Category created successfully');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, WalletCat $walletcat)
    {
        if ($walletcat->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $this->validated($request, $walletcat);

        if ($walletcat->name !== $validated['name']) {
            $validated['category_slug'] = Str::slug($validated['name']) . '-' . uniqid();
        }

        $walletcat->update($validated);

        return redirect()->back()->with('success', 'Category updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(WalletCat $walletcat)
    {
        if ($walletcat->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action.');
        }

        // The database deletes the transactions of a deleted category, so one in use has to be archived instead.
        if ($walletcat->records()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'This category has transactions. Archive it instead.',
            ]);
        }

        // Only deleted transactions are left. They go with the category, and so do their photos.
        $photos = $walletcat->records()->onlyTrashed()->whereNotNull('receipt_path')->pluck('receipt_path');
        $walletcat->delete();
        app(ReceiptService::class)->delete($photos);

        return redirect()->back()->with('success', 'Category deleted successfully');
    }

    private function validated(Request $request, ?WalletCat $category = null): array
    {
        // Older duplicates can still be edited or archived; only a new or changed name has to be free.
        $sameName = $category && $category->name === $request->input('name') && $category->type === $request->input('type');

        return $request->validate([
            'name' => [
                'required', 'string', 'max:255',
                ...($sameName ? [] : [Rule::unique('wallet_cats')
                    ->where('user_id', auth()->id())->where('type', $request->input('type'))->ignore($category?->id)]),
            ],
            'type' => 'required|in:income,expense,transfer',
            'category_nature' => 'required|in:none,want,need,must',
            'category_icon' => 'required|string|max:50',
            'color' => 'required|string|max:9',
            'status' => 'required|in:active,inactive,archive',
        ], [
            'name.unique' => 'You already have a category with this name.',
        ]);
    }
}
