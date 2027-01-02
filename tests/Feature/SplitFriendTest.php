<?php

use App\Models\SplitEvent;
use App\Models\SplitFriend;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
    $this->user = User::factory()->create(['name' => 'Tuli']);
    $this->actingAs($this->user);
});

function program($test, string $name, array $friends): SplitEvent
{
    $test->post('/wallet/split', ['name' => $name, 'event_date' => today()->toDateString(), 'friends' => array_map(fn ($friend) => ['name' => $friend], $friends)])->assertSessionHasNoErrors();

    return SplitEvent::latest('id')->first();
}

function friendNamed(string $name): SplitFriend
{
    return SplitFriend::where('name', $name)->sole();
}

function profile($test, SplitFriend $friend): array
{
    return $test->get("/wallet/split/friends/{$friend->id}")->assertOk()->viewData('page')['props'];
}

test('a friend is the same one in every event, with the history of all', function () {
    $tour = program($this, 'Tour', ['Rafi', 'Nila']);
    $dinner = program($this, 'Dinner', ['rafi']);
    expect(SplitFriend::count())->toBe(2);
    $rafi = friendNamed('Rafi');

    foreach ([[$tour, 900, 'Hotel'], [$dinner, 400, 'Pizza']] as [$event, $amount, $title]) {
        $ids = $event->members()->pluck('id');
        $this->post("/wallet/split/{$event->id}/expenses", ['title' => $title, 'amount' => $amount, 'spent_on' => today()->toDateString(), 'paid_by' => $ids[0], 'method' => 'equal',
            'shares' => $ids->map(fn ($id) => ['member_id' => $id])->all()])->assertSessionHasNoErrors();
    }
    $ids = $tour->members()->pluck('id', 'name');
    $this->post("/wallet/split/{$tour->id}/payments", ['from_id' => $ids['Rafi'], 'to_id' => $ids['Tuli'], 'amount' => 100, 'paid_on' => today()->toDateString()])->assertSessionHasNoErrors();

    $shown = profile($this, $rafi);
    $parts = collect($shown['friend']['parts'])->keyBy('event.name');
    expect((float) $parts['Tour']['balance'])->toBe(-200.0)
        ->and((float) $parts['Dinner']['balance'])->toBe(-200.0)
        ->and((float) $parts['Tour']['with_me'])->toBe(200.0)
        ->and(collect($parts['Tour']['open'])->map(fn ($who) => [$who['name'], (float) $who['amount']])->all())->toBe([['Tuli', -200.0]])
        ->and(collect($parts['Tour']['people'])->pluck('name')->all())->toBe(['Tuli', 'Nila'])
        ->and(collect($shown['log'])->countBy('kind')->all())->toEqual(['joined' => 2, 'share' => 2, 'gave' => 1]);
});

test('a friend has a phone number and an email, and a new name goes to every event', function () {
    $tour = program($this, 'Tour', ['Rafi', 'Nila']);
    $dinner = program($this, 'Dinner', ['Rafi']);
    $url = '/wallet/split/friends/'.friendNamed('Rafi')->id;

    $this->put($url, ['name' => 'Rafiq', 'phone' => '+880 1711-000000', 'email' => 'rafiq@example.test'])->assertSessionHasNoErrors();
    expect(friendNamed('Rafiq')->phone)->toBe('+880 1711-000000')
        ->and($tour->members()->pluck('name'))->toContain('Rafiq')
        ->and($dinner->members()->pluck('name'))->toContain('Rafiq');

    $this->put($url, ['name' => 'nila'])->assertSessionHasErrors('name');
    $this->put($url, ['name' => 'Tuli'])->assertSessionHasErrors('name');
    $this->put($url, ['name' => 'Rafiq', 'phone' => 'call me'])->assertSessionHasErrors('phone');
    $this->delete($url)->assertSessionHasErrors('friend');

    $this->post('/wallet/split/friends', ['name' => 'Sumon'])->assertSessionHasNoErrors();
    $this->delete('/wallet/split/friends/'.friendNamed('Sumon')->id)->assertSessionHasNoErrors();
    expect(SplitFriend::where('name', 'Sumon')->exists())->toBeFalse();
});

test('a new name inside one event does not change who is in the others', function () {
    $tour = program($this, 'Tour', ['Rafi', 'Nila']);
    program($this, 'Dinner', ['Rafi']);
    $ids = $tour->members()->pluck('id', 'name');
    $this->put("/wallet/split/{$tour->id}", ['name' => 'Tour', 'event_date' => today()->toDateString(), 'friends' => [['id' => $ids['Rafi'], 'name' => 'Karim'], ['id' => $ids['Nila'], 'name' => 'Nilu']]])->assertSessionHasNoErrors();

    // Nila was only here, so it is still her.
    expect(SplitFriend::orderBy('name')->pluck('name')->all())->toBe(['Karim', 'Nilu', 'Rafi'])
        ->and($tour->members()->where('name', 'Karim')->sole()->split_friend_id)->toBe(friendNamed('Karim')->id);
});

test('guests see a drawn picture of a friend, but no photo and nothing private', function () {
    $tour = program($this, 'Tour', ['Rafi', 'Nila']);
    [$rafi, $nila] = [friendNamed('Rafi'), friendNamed('Nila')];
    $this->put("/wallet/split/friends/{$rafi->id}", ['name' => 'Rafi', 'phone' => '01711000000'])->assertSessionHasNoErrors();
    $this->post("/wallet/split/friends/{$rafi->id}/photo", ['image' => UploadedFile::fake()->image('a.png', 300, 300), 'made' => 1])->assertSessionHasNoErrors();
    $this->post("/wallet/split/friends/{$nila->id}/photo", ['image' => UploadedFile::fake()->image('b.png', 300, 300)])->assertSessionHasNoErrors();
    $this->put("/wallet/split/{$tour->id}/guests", ['on' => true, 'can_add' => false]);
    $token = $tour->fresh()->guest_token;
    $ids = $tour->members()->pluck('id', 'name');
    $this->get("/wallet/split/friends/{$nila->id}/photo")->assertOk();

    auth()->logout();
    $page = $this->get("/s/{$token}")->assertOk();
    $members = collect($page->viewData('page')['props']['event']['members'])->keyBy('name');
    expect($members['Rafi']['photo'])->toContain("/s/{$token}/picture/")
        ->and($members['Nila']['photo'])->toBeNull()
        ->and($members['Rafi']['friend'])->toBeNull()
        ->and(json_encode($page->viewData('page')['props']['event']))->not->toContain('01711000000');
    $this->get("/s/{$token}/picture/{$ids['Rafi']}")->assertOk();
    $this->get("/s/{$token}/picture/{$ids['Nila']}")->assertNotFound();
});

test('pictures are made for friends without one, and a new picture takes the old one away', function () {
    program($this, 'Tour', ['Rafi', 'Nila']);
    [$rafi, $nila] = [friendNamed('Rafi'), friendNamed('Nila')];
    $this->post("/wallet/split/friends/{$rafi->id}/photo", ['image' => UploadedFile::fake()->image('a.png', 300, 300)]);
    $first = $rafi->fresh()->photo_path;

    $this->post('/wallet/split/friends/photos', ['images' => [$rafi->id => UploadedFile::fake()->image('b.png', 300, 300), $nila->id => UploadedFile::fake()->image('c.png', 300, 300)]])->assertSessionHasNoErrors();
    expect($rafi->fresh()->photo_path)->toBe($first)->and($nila->fresh()->photo_made)->toBeTrue();

    $this->post("/wallet/split/friends/{$rafi->id}/photo", ['image' => UploadedFile::fake()->image('d.png', 300, 300)]);
    Storage::disk('local')->assertMissing($first);
    $this->delete("/wallet/split/friends/{$nila->id}/photo");
    expect($nila->fresh()->photo_path)->toBeNull();
    $this->post("/wallet/split/friends/{$rafi->id}/photo", ['image' => UploadedFile::fake()->create('x.svg', 5, 'image/svg+xml')])->assertSessionHasErrors('image');
});

test('a picture can be saved with the form of a friend', function () {
    $this->post('/wallet/split/friends', ['name' => 'Rafi', 'image' => UploadedFile::fake()->image('a.jpg', 300, 300)])->assertSessionHasNoErrors();
    $rafi = friendNamed('Rafi');
    $first = $rafi->photo_path;
    expect($first)->not->toBeNull()->and($rafi->photo_made)->toBeFalse();
    $url = "/wallet/split/friends/{$rafi->id}";

    $this->put($url, ['name' => 'Rafi', 'phone' => '01711'])->assertSessionHasNoErrors();
    expect($rafi->fresh()->photo_path)->toBe($first);

    $this->post($url, ['_method' => 'put', 'name' => 'Rafi', 'image' => UploadedFile::fake()->image('b.png', 300, 300), 'made' => 1])->assertSessionHasNoErrors();
    expect($rafi->fresh()->photo_made)->toBeTrue();
    Storage::disk('local')->assertMissing($first);

    $this->put($url, ['name' => 'Rafi', 'remove_photo' => 1]);
    expect($rafi->fresh()->photo_path)->toBeNull();
    $this->put($url, ['name' => 'Other', 'image' => UploadedFile::fake()->create('x.svg', 5, 'image/svg+xml')])->assertSessionHasErrors('image');
    expect($rafi->fresh()->name)->toBe('Rafi');
});

test('nobody reaches the friends of someone else', function () {
    program($this, 'Tour', ['Rafi']);
    $url = '/wallet/split/friends/'.friendNamed('Rafi')->id;
    $this->actingAs(User::factory()->create());

    $this->get($url)->assertForbidden();
    $this->get("{$url}/photo")->assertForbidden();
    $this->put($url, ['name' => 'Mine'])->assertForbidden();
    $this->post("{$url}/photo", ['image' => UploadedFile::fake()->image('a.png', 300, 300)])->assertForbidden();
    $this->delete($url)->assertForbidden();
});
