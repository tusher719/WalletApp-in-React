<?php

namespace App\Http\Controllers\Wallet;

use App\Http\Controllers\Controller;
use App\Models\Color;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ColorController extends Controller
{
    //
    public function ColorIndex()
    {
        $user = Auth::user();
        return inertia('wallets/colors/Index', [
            // 'colors' => Color::with('user')->get(),
            'colors' => Color::where('user_id', $user->id)->with('user')->get(),
        ]);
    }

    public function ColorStore(Request $request)
    {
        $validated = $request->validate([
            'color_name' => 'nullable|string|max:255',
            'color_code' => 'required|string', // Hex code like #FF0000
        ]);

        $color = new Color();
        $color->user_id = Auth::id();
        $color->color_name = $validated['color_name'];
        $color->color_code = $validated['color_code'];
        $color->save();

        return redirect()->route('colors.index')->with('success', 'Tag created successfully');
    }

    public function ColorEdit($id)
    {
        $user = Auth::user();
        $color = Color::where('user_id', $user->id)->findOrFail($id);
        return inertia('wallets/colors/Edit', [
            'color' => $color,
        ]);
    }

    public function ColorUpdate(Request $request, $id)
    {
        $validated = $request->validate([
            'color_name' => 'nullable|string|max:255',
            'color_code' => 'required|string', // Hex code like #FF0000
        ]);

        $color = Color::findOrFail($id);
        $color->color_name = $validated['color_name'];
        $color->color_code = $validated['color_code'];
        $color->save();

        return redirect()->route('colors.index')->with('success', 'Color Updated Successfully');
    }


    // public function destroy(Color $color)
    // {
    //     $color->delete();

    //     return redirect()->route('colors.index')->with([
    //         'success' => 'Color Deleted Successfully',
    //     ]);
    // }

    public function destroy($id)
    {
        $tag = Color::findOrFail($id);
        $tag->delete();

        return redirect()->route('colors.index')->with('success', 'Tag deleted successfully');
    }

    public function ColorShow($id)
    {
        $user = Auth::user();
        $color = Color::where('user_id', $user->id)->findOrFail($id);
        return inertia('wallets/colors/Show', [
            'color' => $color,
        ]);
    }

    public function search(Request $request)
    {
        $query = $request->input('query');
        $user = Auth::user();

        $colors = Color::where('user_id', $user->id)
            ->where(function ($q) use ($query) {
                $q->where('color_name', 'LIKE', "%{$query}%")
                    ->orWhere('color_code', 'LIKE', "%{$query}%");
            })
            ->get();

        return inertia('wallets/colors/Index', [
            'colors' => $colors,
        ]);
    }
}
