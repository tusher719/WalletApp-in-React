<?php

use App\Models\Account;
use App\Models\Record;
use App\Models\RecurringTransaction;
use App\Models\User;
use App\Models\WalletCat;
use App\Services\RecurringService;
use App\Services\RecordService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function wallet(): array
{
    $user = User::factory()->create();
    $account = Account::create(['user_id' => $user->id, 'name' => 'Cash', 'slug' => 'cash-'.$user->id, 'account_type' => 'cash', 'amount' => 1000, 'currency' => 'BDT', 'status' => 'active']);
    $category = WalletCat::create(['user_id' => $user->id, 'name' => 'Rent', 'category_slug' => 'rent-'.$user->id, 'type' => 'expense', 'category_nature' => 'must', 'category_icon' => 'Home', 'color' => '#336699', 'status' => 'active']);

    return [$user, $account, $category];
}

function recordData(Account $account, WalletCat $category, array $more = []): array
{
    return [...['type' => 'expense', 'amount' => 100, 'account_id' => $account->id, 'category_id' => $category->id, 'transaction_date' => today()->toDateString(), 'transaction_time' => '10:00', 'status' => 'completed'], ...$more];
}

function recurring(User $user, Account $account, WalletCat $category, array $more = []): RecurringTransaction
{
    $next = $more['next_occurrence'] ?? today()->toDateString();

    return RecurringTransaction::create([...['user_id' => $user->id, 'account_id' => $account->id, 'category_id' => $category->id, 'name' => 'House rent', 'type' => 'expense', 'amount' => 50, 'frequency' => 'monthly', 'frequency_interval' => 1, 'start_date' => $next, 'next_occurrence' => $next, 'auto_create' => true, 'status' => 'active'], ...$more]);
}

$balance = fn (Account $account) => (float) $account->fresh()->amount;

test('a record changes the balance, and an amount too large is refused', function () use ($balance) {
    [$user, $account, $category] = wallet();
    $this->actingAs($user)->post('/wallet/records', recordData($account, $category))->assertSessionHasNoErrors();
    expect($balance($account))->toBe(900.0);

    $this->post('/wallet/records', recordData($account, $category, ['amount' => 99999999999999]))->assertSessionHasErrors('amount');
    expect($balance($account))->toBe(900.0);
});

test('a deleted record can be restored once, with its balance', function () use ($balance) {
    [$user, $account, $category] = wallet();
    $this->actingAs($user)->post('/wallet/records', recordData($account, $category));
    $record = Record::first();
    $this->delete("/wallet/records/{$record->id}");
    expect($balance($account))->toBe(1000.0);

    $this->get('/wallet/records/deleted')->assertOk();
    $this->post("/wallet/records/deleted/{$record->id}/restore")->assertRedirect();
    app(RecordService::class)->restoreRecord($record);
    expect($balance($account))->toBe(900.0)->and(Record::count())->toBe(1);

    $this->delete("/wallet/records/{$record->id}");
    $this->delete("/wallet/records/deleted/{$record->id}");
    expect(Record::withTrashed()->count())->toBe(0)->and($balance($account))->toBe(1000.0);
});

test('several deleted records can be brought back together, but not those of someone else', function () use ($balance) {
    [$owner, $theirs, $theirCategory] = wallet();
    $foreign = app(RecordService::class)->createRecord([...recordData($theirs, $theirCategory), 'user_id' => $owner->id]);
    app(RecordService::class)->deleteRecord($foreign);

    [$user, $account, $category] = wallet();
    $this->actingAs($user);
    foreach ([1, 2] as $_) {
        $this->post('/wallet/records', recordData($account, $category));
    }
    $ids = Record::where('user_id', $user->id)->pluck('id')->all();
    $this->post('/wallet/records/bulk-delete', ['record_ids' => $ids]);
    expect($balance($account))->toBe(1000.0);

    $this->post('/wallet/records/deleted/restore', ['record_ids' => [...$ids, $foreign->id]])->assertRedirect();
    $this->post('/wallet/records/deleted/restore', ['record_ids' => $ids]);
    expect($balance($account))->toBe(800.0)->and($foreign->fresh()->trashed())->toBeTrue()->and($balance($theirs))->toBe(1000.0);
});

test('nobody reaches the deleted or recurring transactions of someone else', function () use ($balance) {
    [$owner, $account, $category] = wallet();
    $record = app(RecordService::class)->createRecord([...recordData($account, $category), 'user_id' => $owner->id]);
    app(RecordService::class)->deleteRecord($record);
    $item = recurring($owner, $account, $category, ['auto_create' => false]);
    [$other, $own, $ownCategory] = wallet();

    $this->actingAs($other);
    $this->post("/wallet/records/deleted/{$record->id}/restore")->assertNotFound();
    $this->delete("/wallet/records/deleted/{$record->id}")->assertNotFound();
    $this->delete('/wallet/records/deleted');
    $this->post("/wallet/recurring/{$item->id}/add", ['due' => $item->next_occurrence->toDateString()])->assertForbidden();
    $this->put("/wallet/recurring/{$item->id}/status", ['status' => 'paused'])->assertForbidden();
    $this->delete("/wallet/recurring/{$item->id}")->assertForbidden();
    $this->post('/wallet/recurring', ['name' => 'x', 'type' => 'expense', 'amount' => 5, 'account_id' => $account->id, 'category_id' => $category->id, 'frequency' => 'daily', 'frequency_interval' => 1, 'next_occurrence' => today()->toDateString(), 'auto_create' => true])
        ->assertSessionHasErrors(['account_id', 'category_id']);
    expect(Record::onlyTrashed()->count())->toBe(1)->and($balance($account))->toBe(1000.0);
});

test('a due recurring transaction is added once for every time it was missed', function () use ($balance) {
    $this->travelTo('2026-05-10 12:00:00');
    [$user, $account, $category] = wallet();
    $item = recurring($user, $account, $category, ['next_occurrence' => '2026-01-31']);
    $this->actingAs($user)->get('/wallet/recurring')->assertOk();
    $this->get('/wallet/recurring');

    expect(Record::orderBy('transaction_date')->pluck('transaction_date')->all())->toBe(['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30'])
        ->and($balance($account))->toBe(800.0)
        ->and($item->fresh()->next_occurrence->toDateString())->toBe('2026-05-31');
});

test('one that asks first waits, and a second click adds nothing', function () use ($balance) {
    [$user, $account, $category] = wallet();
    $item = recurring($user, $account, $category, ['auto_create' => false, 'frequency' => 'weekly']);
    $this->actingAs($user)->get('/dashboard')->assertOk();
    expect(Record::count())->toBe(0);

    $due = ['due' => today()->toDateString()];
    $this->post("/wallet/recurring/{$item->id}/add", $due);
    $this->post("/wallet/recurring/{$item->id}/add", $due)->assertSessionHas('error');
    expect(Record::count())->toBe(1)->and($balance($account))->toBe(950.0);

    $this->post("/wallet/recurring/{$item->id}/skip", ['due' => today()->addWeek()->toDateString()]);
    expect(Record::count())->toBe(1)->and($item->fresh()->next_occurrence->toDateString())->toBe(today()->addWeeks(2)->toDateString());
});

test('it stops at the last day, while paused, and for an account no longer used', function () {
    [$user, $account, $category] = wallet();
    $ending = recurring($user, $account, $category, ['end_date' => today()->toDateString(), 'frequency' => 'daily']);
    $paused = recurring($user, $account, $category, ['status' => 'paused', 'next_occurrence' => today()->subDays(9)->toDateString(), 'frequency' => 'daily', 'frequency_interval' => 5]);
    expect(app(RecurringService::class)->addDue($user->id))->toBe(1)->and($ending->fresh()->status)->toBe('completed');

    $this->actingAs($user)->put("/wallet/recurring/{$paused->id}/status", ['status' => 'active']);
    expect($paused->fresh()->next_occurrence->toDateString())->toBe(today()->addDay()->toDateString());

    recurring($user, $account, $category);
    $account->update(['status' => 'archive']);
    expect(app(RecurringService::class)->addDue($user->id))->toBe(0);
});

test('bills still to come this month are not safe to spend, and paying one changes nothing', function () {
    $this->travelTo('2026-06-21 12:00:00');
    [$user, $account, $category] = wallet();
    $account->update(['amount' => 5000]);
    Record::create(['user_id' => $user->id, 'account_id' => $account->id, 'category_id' => $category->id, 'type' => 'income', 'amount' => 3000, 'transaction_date' => '2026-06-01', 'transaction_time' => '09:00:00', 'status' => 'completed']);
    $rent = recurring($user, $account, $category, ['amount' => 1000, 'auto_create' => false]);
    recurring($user, $account, $category, ['next_occurrence' => '2026-06-23', 'frequency' => 'weekly']);
    recurring($user, $account, $category, ['next_occurrence' => '2026-07-01']);

    $safe = fn (int $bills) => $this->actingAs($user)->get('/dashboard')->assertInertia(fn ($page) => $page->where('safeToSpend.bills', fn ($value) => (int) $value === $bills)
        ->where('safeToSpend.per_day', fn ($value) => (int) $value === 190)->where('safeToSpend.spent_today', fn ($value) => (int) $value === 0));
    $safe(1100);
    $this->post("/wallet/recurring/{$rent->id}/add", ['due' => '2026-06-21']);
    $safe(100);
});

test('the pages open, also with dates and filters that make no sense', function (string $url) {
    [$user] = wallet();
    $this->actingAs($user)->get($url)->assertOk();
})->with(['/dashboard', '/dashboard?start_date=abc&end_date=abc', '/dashboard?start_date=0001-01-01&end_date=9999-12-31', '/wallet/records', '/wallet/records?search[]=x&start_date=abc&amount_min=abc&type[a][b]=1',
    '/wallet/analytics', '/wallets', '/account/index', '/wallet/budgets', '/wallet/goals', '/wallet/recurring', '/wallet/records/deleted', '/wallet/records/import', '/wallet/rules',
    '/transactions', '/walletcat', '/walletsubcat', '/wallettags', '/colors/all', '/wallets/templates', '/tasklists', '/tasks', '/settings/profile']);

test('a false forwarded address does not get around the sign-in limit', function () {
    $user = User::factory()->create();
    foreach (range(1, 6) as $try) {
        $response = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.9'])->withHeaders(['X-Forwarded-For' => "198.51.100.{$try}"])->post('/login', ['email' => $user->email, 'password' => 'wrong']);
    }
    expect(session('errors')->first('email'))->toContain('Too many');
});

test('an address without a page shows the error page', function () {
    $this->actingAs(User::factory()->create())->get('/walletcat/5')->assertNotFound();
    $this->get('/nothing-here')->assertNotFound()->assertInertia(fn ($page) => $page->component('Error')->where('status', 404));
});

test('the link of a record opens its details, only for its owner', function () {
    [$user, $account, $category] = wallet();
    $this->actingAs($user)->post('/wallet/records', recordData($account, $category));
    $record = Record::first();

    $this->get("/wallet/records/{$record->id}")->assertRedirect('/wallet/records');
    $this->get('/wallet/records')->assertInertia(fn ($page) => $page->component('wallets/Records/Index')->where('shown.id', $record->id)->where('shown.category.name', 'Rent'));
    // Only once.
    $this->get('/wallet/records')->assertInertia(fn ($page) => $page->where('shown', null));
    $this->get('/wallet/records/999')->assertNotFound();

    $this->actingAs(User::factory()->create())->get("/wallet/records/{$record->id}")->assertForbidden();
});

test('a record keeps a photo of its bill, which only its owner can open', function () {
    Storage::fake('local');
    $photo = fn () => UploadedFile::fake()->image('bill.jpg', 600, 900);
    $files = fn () => Storage::disk('local')->allFiles();
    [$user, $account, $category] = wallet();
    $tag = App\Models\Tag::create(['user_id' => $user->id, 'name' => 'Home', 'slug' => 'home', 'color' => '#336699', 'status' => 'active']);
    $this->actingAs($user);

    // Only pictures, and nothing is saved with a wrong one.
    $this->post('/wallet/records', recordData($account, $category, ['receipt' => UploadedFile::fake()->create('bill.php', 5)]))->assertSessionHasErrors('receipt');
    expect(Record::count())->toBe(0)->and($files())->toBe([]);

    $this->post('/wallet/records', recordData($account, $category, ['receipt' => $photo(), 'tags' => [$tag->id]]))->assertSessionHasNoErrors();
    $record = Record::first();
    $url = "/wallet/records/{$record->id}/receipt";
    expect($files())->toBe([$record->receipt_path])->and($record->receipt)->toStartWith($url)->and($record->toArray())->not->toHaveKey('receipt_path');
    $this->get($record->receipt)->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');

    // Editing leaves it, a new one takes its place. Null tags are no tags.
    $this->put("/wallet/records/{$record->id}", recordData($account, $category, ['amount' => 50]))->assertSessionHasNoErrors();
    expect($files())->toBe([$record->receipt_path])->and($record->tags()->count())->toBe(1);
    $this->post("/wallet/records/{$record->id}", recordData($account, $category, ['_method' => 'put', 'tags' => '', 'receipt' => $photo()]))->assertSessionHasNoErrors();
    expect($files())->toBe([$record->fresh()->receipt_path])->not->toBe([$record->receipt_path])->and($record->tags()->count())->toBe(0);

    $this->actingAs(User::factory()->create())->get($url)->assertForbidden();
    auth()->logout();
    $this->get($url)->assertRedirect('/login');
    $this->actingAs($user);

    $this->put("/wallet/records/{$record->id}", recordData($account, $category, ['remove_receipt' => true]))->assertSessionHasNoErrors();
    expect($files())->toBe([]);
    $this->get($url)->assertNotFound();
});

test('the photo stays while a deleted record can be restored, and goes with it for good', function () {
    Storage::fake('local');
    [$user, $account, $category] = wallet();
    $this->actingAs($user);
    $add = function () use ($account, $category) {
        $this->post('/wallet/records', recordData($account, $category, ['receipt' => UploadedFile::fake()->image('bill.png')]))->assertSessionHasNoErrors();

        return Record::latest('id')->first();
    };
    $count = fn () => count(Storage::disk('local')->allFiles());

    [$one, $two, $three, $kept] = [$add(), $add(), $add(), $add()];
    foreach ([$one, $two, $three] as $record) {
        $this->delete("/wallet/records/{$record->id}");
    }
    expect($count())->toBe(4);
    $this->post("/wallet/records/deleted/{$three->id}/restore");
    $this->get($three->receipt)->assertOk();
    $this->delete("/wallet/records/deleted/{$one->id}");
    expect($count())->toBe(3);
    $this->delete('/wallet/records/deleted');
    expect($count())->toBe(2);

    // An account that is deleted for good takes its transactions along.
    $this->delete(route('account.destroy', $account->slug));
    expect($count())->toBe(2);
    $this->delete(route('account.destroy', $account->slug));
    expect(Record::withTrashed()->count())->toBe(0)->and($count())->toBe(0);
});
