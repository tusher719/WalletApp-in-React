<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class WalletsController extends Controller
{
    //
    function Wallets(Request $request)
    {
        return Inertia::render('wallets/Wallets');
    }
}
