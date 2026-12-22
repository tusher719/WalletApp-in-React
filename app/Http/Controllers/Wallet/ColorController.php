<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Color;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class ColorController extends Controller
{
    public function ColorIndex()
    {
        return inertia('wallets/colors/Index', [
            'colors' => Color::where('user_id', Auth::id())->latest('id')->get(['id', 'color_name', 'color_code']),
        ]);
    }

    public function ColorStore(Request $request)
    {
        $color = new Color($this->validated($request));
        $color->user_id = Auth::id();
        $color->save();

        return redirect()->route('colors.index')->with('success', 'Color created successfully');
    }

    public function ColorUpdate(Request $request, $id)
    {
        $color = Color::where('user_id', Auth::id())->findOrFail($id);
        $color->update($this->validated($request, $color));

        return redirect()->route('colors.index')->with('success', 'Color updated successfully');
    }

    public function destroy($id)
    {
        Color::where('user_id', Auth::id())->findOrFail($id)->delete();

        return redirect()->route('colors.index')->with('success', 'Color deleted successfully');
    }

    /** Codes are kept in lower case, so that the same color can't be saved twice. */
    private function validated(Request $request, ?Color $color = null): array
    {
        if (is_string($request->input('color_code'))) {
            $request->merge(['color_code' => strtolower($request->input('color_code'))]);
        }

        return $request->validate([
            'color_name' => 'required|string|max:255',
            'color_code' => [
                'required', 'string', 'regex:/^#[0-9a-f]{6}$/D',
                Rule::unique('colors')->where('user_id', Auth::id())->ignore($color?->id),
            ],
        ], [
            'color_code.regex' => 'Use a code like #1a6b1d.',
            'color_code.unique' => 'You already saved this color.',
        ]);
    }
}
