<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** The browsers that are signed in to the account, one for each stored session. */
class DeviceController extends Controller
{
    public static function devices(Request $request): array
    {
        // Other session drivers cannot list their sessions.
        if (config('session.driver') !== 'database') {
            return [];
        }

        return self::sessions($request)
            ->where('last_activity', '>=', now()->subMinutes((int) config('session.lifetime'))->timestamp)
            ->orderByDesc('last_activity')
            ->get(['id', 'ip_address', 'user_agent', 'last_activity'])
            ->map(fn ($session) => [
                'key' => self::key($session->id),
                'current' => $session->id === $request->session()->getId(),
                'browser' => self::browser((string) $session->user_agent),
                'system' => self::system((string) $session->user_agent),
                'phone' => (bool) preg_match('/Mobile|Android|iPhone|iPad/i', (string) $session->user_agent),
                'ip' => $session->ip_address,
                'last_active' => now()->setTimestamp($session->last_activity)->toIso8601String(),
            ])
            ->sortByDesc('current')
            ->values()
            ->all();
    }

    public function destroy(Request $request, string $key): RedirectResponse
    {
        $id = self::others($request)->pluck('id')->first(fn ($id) => hash_equals(self::key($id), $key));

        if ($id) {
            self::sessions($request)->where('id', $id)->delete();
            $this->forgetRemembered($request);
        }

        return back();
    }

    public function destroyOthers(Request $request): RedirectResponse
    {
        self::others($request)->delete();
        $this->forgetRemembered($request);

        return back();
    }

    /** "Remember me" would sign a removed device in again. All devices share one token, so it is replaced. */
    private function forgetRemembered(Request $request): void
    {
        $user = $request->user();
        $user->setRememberToken(Str::random(60));
        $user->save();

        // This device stays remembered, with the new token.
        if ($request->hasCookie(Auth::guard('web')->getRecallerName())) {
            Auth::guard('web')->login($user, true);
        }
    }

    private static function sessions(Request $request): Builder
    {
        return DB::connection(config('session.connection'))->table(config('session.table'))->where('user_id', $request->user()->id);
    }

    private static function others(Request $request): Builder
    {
        return self::sessions($request)->where('id', '!=', $request->session()->getId());
    }

    /** The session id itself is a secret and never leaves the server. */
    private static function key(string $id): string
    {
        return hash_hmac('sha256', $id, config('app.key'));
    }

    /** Order matters: most browsers also call themselves Chrome or Safari. */
    private static function browser(string $agent): string
    {
        foreach (['Edg' => 'Edge', 'OPR|Opera' => 'Opera', 'SamsungBrowser' => 'Samsung Internet', 'Firefox|FxiOS' => 'Firefox', 'Chrome|CriOS' => 'Chrome', 'Safari' => 'Safari'] as $pattern => $name) {
            if (preg_match("/{$pattern}/", $agent)) {
                return $name;
            }
        }

        return 'Unknown browser';
    }

    private static function system(string $agent): string
    {
        foreach (['iPhone' => 'iPhone', 'iPad' => 'iPad', 'Android' => 'Android', 'Windows' => 'Windows', 'Mac OS|Macintosh' => 'Mac', 'CrOS' => 'ChromeOS', 'Linux' => 'Linux'] as $pattern => $name) {
            if (preg_match("/{$pattern}/", $agent)) {
                return $name;
            }
        }

        return 'unknown system';
    }
}
