<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
            ],
            'ziggy' => fn (): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],

            // Why a save failed. Without this a page cannot tell it from a successful one.
            'flash' => fn () => ['error' => $request->session()->get('error')],

            // ✅ FIXED: Global transaction modal data with correct model namespaces
            'globalTransactionData' => fn () => $request->user() ? [
                'accounts' => \App\Models\Account::where('user_id', $request->user()->id)
                    ->orderBy('name')
                    ->get(['id', 'name', 'icon', 'color', 'amount', 'account_type']),

                'categories' => \App\Models\WalletCat::where('user_id', $request->user()->id)
                    ->with('subcategories:id,category_id,name,subcat_icon,color,status')
                    ->orderBy('name')
                    ->get(['id', 'name', 'type', 'category_icon', 'color', 'status']),

                'tags' => \App\Models\Tag::where('user_id', $request->user()->id)
                    ->orderBy('name')
                    ->get(['id', 'name', 'color', 'icon', 'status']),

                'templates' => \App\Models\RecordTemplate::where('user_id', $request->user()->id)
                    ->with(['account:id,name', 'category:id,name', 'subcategory:id,name', 'toAccount:id,name', 'tags:id,name,color,icon'])
                    ->orderByDesc('is_favorite')
                    ->orderByDesc('usage_count')
                    ->get(),

                'noteSuggestions' => \App\Models\Record::where('user_id', $request->user()->id)
                    ->whereNotNull('note')
                    ->where('note', '!=', '')
                    ->distinct()
                    ->orderByDesc('transaction_date')
                    ->limit(50)
                    ->pluck('note')
                    ->toArray(),
            ] : null,
        ];
    }
}
