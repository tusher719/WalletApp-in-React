<?php

namespace App\Http\Middleware;

use App\Models\SplitEvent;
use App\Models\SupportMessage;
use App\Services\BudgetAlerts;
use Closure;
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

    /** Anything that was saved can change what a budget has spent. */
    public function handle(Request $request, Closure $next)
    {
        $response = parent::handle($request, $next);
        if (! $request->isMethodSafe() && $request->user()) {
            BudgetAlerts::outdated($request->user()->id);
        }

        return $response;
    }

    /** The address of the profile photo or cover. It changes with the picture, so a new one is never hidden by the browser's copy. */
    private function image(\App\Models\User $user, string $kind): ?string
    {
        $path = $user->{"{$kind}_path"};

        return $path ? route('profile.image', ['kind' => $kind, 'v' => substr(md5($path), 0, 8)], false) : null;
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
                'user' => ($user = $request->user()) ? [
                    ...$user->toArray(),
                    'avatar' => $this->image($user, 'photo'),
                    'cover_picture' => $this->image($user, 'cover'),
                    'preferences' => $user->allPreferences(),
                ] : null,
            ],
            // The bell in the header. `messages` is null for everyone but the owner.
            'notices' => fn () => ($user = $request->user()) ? [
                'budgets' => app(BudgetAlerts::class)->for($user),
                // Expenses that guests sent, by event.
                'split' => SplitEvent::where('user_id', $user->id)->has('suggestions')->withCount('suggestions')->get(['id', 'name'])->map->only(['id', 'name', 'suggestions_count']),
                'messages' => $user->isOwner() ? SupportMessage::whereNull('read_at')->count() : null,
            ] : null,
            // The numbers in the header of the settings pages.
            'accountStats' => fn () => $request->user() && $request->routeIs('profile.edit', 'password.edit', 'appearance') ? [
                ['label' => 'Accounts', 'value' => \App\Models\Account::where('user_id', $request->user()->id)->count(), 'href' => '/account/index'],
                ['label' => 'Records', 'value' => \App\Models\Record::where('user_id', $request->user()->id)->count(), 'href' => '/wallet/records'],
                ['label' => 'Budgets', 'value' => \App\Models\Budget::where('user_id', $request->user()->id)->count(), 'href' => '/wallet/budgets'],
                ['label' => 'Tasks', 'value' => \App\Models\Task::whereHas('taskList', fn ($query) => $query->where('user_id', $request->user()->id))->count(), 'href' => '/tasks'],
            ] : null,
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
                    ->get(['id', 'name', 'icon', 'color', 'amount', 'account_type', 'status']),

                'categories' => \App\Models\WalletCat::where('user_id', $request->user()->id)
                    ->with('subcategories:id,category_id,name,subcat_icon,color,status')
                    ->orderBy('name')
                    ->get(['id', 'name', 'type', 'category_icon', 'color', 'status']),

                // The form chooses the category from the note with these.
                'rules' => \App\Models\CategoryRule::where('user_id', $request->user()->id)->get(['keywords', 'category_id', 'subcategory_id']),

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
