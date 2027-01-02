<?php

use App\Models\User;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

test('guests are redirected to the login page', function () {
    $this->get('/dashboard')->assertRedirect('/login');
});

test('authenticated users can visit the dashboard', function () {
    $this->actingAs($user = User::factory()->create());

    $this->get('/dashboard')->assertOk();
});

test('no page sends the list of files to load as a header, which is too large for the live server', function () {
    expect(app(Kernel::class)->getMiddlewareGroups()['web'])->not->toContain(AddLinkHeadersForPreloadedAssets::class);
});

test('the about page is for users only and names the server', function () {
    $this->get('/about')->assertRedirect('/login');
    $this->actingAs(User::factory()->create())->get('/about')->assertOk()
        ->assertInertia(fn ($page) => $page->component('about')->where('laravel', app()->version()));
});
