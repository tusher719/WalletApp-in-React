<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\CategoryRule;
use App\Models\WalletCat;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CategoryRuleController extends Controller
{
    public function index()
    {
        return Inertia::render('wallets/Rules/Index', [
            'rules' => CategoryRule::where('user_id', auth()->id())->with(['category', 'subcategory'])->latest('id')->get()->map(fn (CategoryRule $rule) => [
                'id' => $rule->id,
                'words' => CategoryRule::words($rule->keywords),
                'category_id' => $rule->category_id,
                'subcategory_id' => $rule->subcategory_id,
                'category' => $rule->category?->only(['name', 'type', 'category_icon', 'color', 'status']),
                'subcategory' => $rule->subcategory?->name,
            ]),
        ]);
    }

    public function store(Request $request)
    {
        CategoryRule::create([...$this->validated($request), 'user_id' => auth()->id()]);

        return back();
    }

    public function update(Request $request, CategoryRule $rule)
    {
        abort_unless($rule->user_id === auth()->id(), 403);
        $rule->update($this->validated($request, $rule));

        return back();
    }

    public function destroy(CategoryRule $rule)
    {
        abort_unless($rule->user_id === auth()->id(), 403);
        $rule->delete();

        return back();
    }

    private function validated(Request $request, ?CategoryRule $rule = null): array
    {
        $userId = auth()->id();
        $data = $request->validate([
            'keywords' => 'required|string|max:500',
            'category_id' => ['required', Rule::exists('wallet_cats', 'id')->where('user_id', $userId)->whereIn('type', ['income', 'expense'])],
            'subcategory_id' => ['nullable', Rule::exists('wallet_sub_cats', 'id')->where('category_id', $request->input('category_id'))],
        ]);

        $words = CategoryRule::words($data['keywords']);
        foreach ($words as $word) {
            if (mb_strlen($word) < 2) {
                throw ValidationException::withMessages(['keywords' => "\"{$word}\" is too short, use 2 letters or more"]);
            }
        }
        if (! $words) {
            throw ValidationException::withMessages(['keywords' => 'Enter a word']);
        }

        // The same word for two categories of one type would leave it to chance.
        $type = WalletCat::find($data['category_id'])->type;
        $others = CategoryRule::where('user_id', $userId)->when($rule, fn ($query) => $query->whereKeyNot($rule->id))->with('category')->get();
        foreach ($others->filter(fn ($other) => $other->category?->type === $type) as $other) {
            if ($same = array_intersect($words, CategoryRule::words($other->keywords))) {
                throw ValidationException::withMessages(['keywords' => '"' . reset($same) . "\" is already in the rule for {$other->category->name}"]);
            }
        }

        return ['keywords' => implode(', ', $words), 'category_id' => $data['category_id'], 'subcategory_id' => $data['subcategory_id'] ?? null];
    }
}
