<?php

use App\Http\Controllers\Settings\DataDownloadController;
use App\Http\Controllers\Settings\DeviceController;
use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\PreferenceController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\ProfileImageController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('auth')->group(function () {
    Route::redirect('settings', 'settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::controller(ProfileImageController::class)->whereIn('kind', ['photo', 'cover'])->group(function () {
        Route::get('settings/profile/image/{kind}', 'show')->name('profile.image');
        Route::post('settings/profile/image/{kind}', 'update')->name('profile.image.update');
        Route::delete('settings/profile/image/{kind}', 'destroy')->name('profile.image.destroy');
    });

    Route::patch('settings/preferences', [PreferenceController::class, 'update'])->name('preferences.update');
    Route::get('settings/download', DataDownloadController::class)->middleware('throttle:10,1')->name('settings.download');
    Route::delete('settings/devices', [DeviceController::class, 'destroyOthers'])->name('devices.destroy-others');
    Route::delete('settings/devices/{key}', [DeviceController::class, 'destroy'])->name('devices.destroy');

    Route::get('settings/password', [PasswordController::class, 'edit'])->name('password.edit');
    Route::put('settings/password', [PasswordController::class, 'update'])->name('password.update');

    Route::get('settings/appearance', function () {
        return Inertia::render('settings/appearance');
    })->name('appearance');
});
