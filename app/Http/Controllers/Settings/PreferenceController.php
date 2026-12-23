<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Wallet\AnalyticsController;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PreferenceController extends Controller
{
    /** Changes only the preferences that are sent. */
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();
        $covers = $user->cover_path ? [...User::COVERS, 'picture'] : User::COVERS;

        $user->setPreferences($request->validate([
            'default_account_id' => ['sometimes', 'nullable', 'integer', Rule::exists('accounts', 'id')->where('user_id', $user->id)],
            'week_start' => ['sometimes', 'required', 'integer', Rule::in([0, 1, 6])],
            'date_format' => ['sometimes', 'required', Rule::in(User::DATE_FORMATS)],
            'cover' => ['sometimes', 'required', Rule::in($covers)],
            // Filters of Transactions and Analytics, saved under a name.
            'saved_filters' => ['sometimes', 'array', 'max:20'],
            'saved_filters.*.name' => ['required', 'string', 'max:40', 'distinct:ignore_case'],
            'saved_filters.*.query' => ['required', 'array:' . implode(',', ['type', 'status', ...AnalyticsController::FILTERS])],
            'saved_filters.*.query.*' => ['string', 'max:2000'],
        ]));
        $user->save();

        return back();
    }
}
