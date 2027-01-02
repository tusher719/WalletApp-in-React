<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Models\Account;
use App\Services\ProfileActivity;
use App\Services\ReceiptService;
use App\Services\SplitFriendService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'activity' => ProfileActivity::forUser($request->user()->id),
            'accounts' => Account::where('user_id', $request->user()->id)->where('status', 'active')->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Update the user's profile settings.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return to_route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        Storage::disk('local')->delete(array_filter([$user->photo_path, $user->cover_path]));
        Storage::disk('local')->deleteDirectory(app(ReceiptService::class)->folder($user->id));
        Storage::disk('local')->deleteDirectory(app(SplitFriendService::class)->folder($user->id));

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
