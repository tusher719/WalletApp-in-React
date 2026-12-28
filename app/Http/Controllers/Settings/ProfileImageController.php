<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The profile photo and the cover picture; `$kind` is "photo" or "cover".
 * They are kept on the private disk, and everyone can only open their own.
 */
class ProfileImageController extends Controller
{
    public function show(Request $request, string $kind): StreamedResponse
    {
        $path = $request->user()->{"{$kind}_path"};
        abort_unless($path && Storage::disk('local')->exists($path), 404);

        // The address changes with every new picture, so the browser may keep this one.
        return Storage::disk('local')->response($path, null, [
            'Cache-Control' => 'private, max-age=604800',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function update(Request $request, string $kind): RedirectResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,png,webp', 'max:2048', 'dimensions:max_width=4096,max_height=4096'],
        ]);

        $path = $request->file('image')->store("profile-{$kind}s", 'local');
        if (! $path) {
            return back()->withErrors(['image' => 'The picture could not be saved. Please try again.']);
        }

        $this->replace($request->user(), $kind, $path);

        return back();
    }

    public function destroy(Request $request, string $kind): RedirectResponse
    {
        $this->replace($request->user(), $kind, null);

        return back();
    }

    private function replace(User $user, string $kind, ?string $path): void
    {
        $old = $user->{"{$kind}_path"};
        $user->forceFill(["{$kind}_path" => $path]);

        // A new cover picture is shown at once. Removing the one in use brings back the first drawn cover.
        if ($kind === 'cover' && ($path || $user->allPreferences()['cover'] === 'picture')) {
            $user->setPreferences(['cover' => $path ? 'picture' : User::DEFAULT_PREFERENCES['cover']]);
        }
        $user->save();

        if ($old) {
            Storage::disk('local')->delete($old);
        }
    }
}
