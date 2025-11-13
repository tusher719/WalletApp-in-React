<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\WalletCat;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;

class CategoryController extends Controller
{
    // Display all categories
    public function index()
    {
        return Inertia::render('wallets/Index', [
            'categories' => WalletCat::with('user')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_icon' => 'required|string|max:50',
            'color' => 'required|string|max:7',
            'category_nature' => 'required|in:none,want,need,must',
            'status' => 'required|in:active,inactive',
        ]);

        $validated['category_slug'] = Str::slug($validated['name']);
        $validated['user_id'] = auth()->id();

        WalletCat::create($validated);

        return redirect()->back()->with('success', 'Category created successfully');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, WalletCat $walletcat)
    {
        // ✅ Debug: Log incoming data
        Log::info('Category Update Request:', [
            'id' => $walletcat->id,
            'current_name' => $walletcat->name,
            'request_data' => $request->all(),
        ]);

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'category_icon' => 'required|string|max:50',
                'color' => 'required|string|max:7',
                'category_nature' => 'required|in:none,want,need,must',
                'status' => 'required|in:active,inactive',
            ]);

            // ✅ Generate slug
            $validated['category_slug'] = Str::slug($validated['name']);

            // ✅ Debug: Log validated data
            Log::info('Validated data:', $validated);

            // ✅ Update using mass assignment
            $walletcat->update($validated);

            // ✅ Debug: Log after update
            Log::info('After update:', $walletcat->fresh()->toArray());

            return redirect()->back()->with('success', 'Category updated successfully');
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed:', $e->errors());
            return redirect()->back()->withErrors($e->errors());
        } catch (\Exception $e) {
            Log::error('Update failed:', ['error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update category');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(WalletCat $walletcat)
    {
        $walletcat->delete();
        return redirect()->back()->with('success', 'Category deleted successfully');
    }
}
