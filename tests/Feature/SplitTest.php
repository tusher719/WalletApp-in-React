<?php

use App\Models\Account;
use App\Models\Record;
use App\Models\SplitEvent;
use App\Models\SplitItem;
use App\Models\SplitPayment;
use App\Models\Transaction;
use App\Models\TransactionHistory;
use App\Models\User;
use App\Models\WalletCat;
use App\Services\SplitService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->user = User::factory()->create(['name' => 'Tuli']);
    $this->actingAs($this->user);
});

function tour($test, array $friends = ['Rafi', 'Sumon', 'Nila']): SplitEvent
{
    $test->post('/wallet/split', ['name' => 'Tour', 'event_date' => today()->toDateString(), 'friends' => array_map(fn ($name) => ['name' => $name], $friends)])->assertSessionHasNoErrors();

    return SplitEvent::latest('id')->first();
}

/** Member ids by name. */
function people(SplitEvent $event): array
{
    return $event->members()->pluck('id', 'name')->all();
}

/** `$shares`: names, or values by name. */
function spend($test, SplitEvent $event, string $by, float $amount, array $shares, string $method = 'equal', string $title = 'Food')
{
    $ids = people($event);
    $rows = $method === 'equal' ? array_map(fn ($name) => ['member_id' => $ids[$name]], $shares)
        : array_map(fn ($name, $value) => ['member_id' => $ids[$name], 'value' => $value], array_keys($shares), $shares);

    return $test->post("/wallet/split/{$event->id}/expenses", ['title' => $title, 'amount' => $amount, 'spent_on' => today()->toDateString(), 'paid_by' => $ids[$by], 'method' => $method, 'shares' => $rows]);
}

function pay($test, SplitEvent $event, string $from, string $to, float $amount)
{
    $ids = people($event);

    return $test->post("/wallet/split/{$event->id}/payments", ['from_id' => $ids[$from], 'to_id' => $ids[$to], 'amount' => $amount, 'paid_on' => today()->toDateString()]);
}

function shown($test, SplitEvent $event): array
{
    return $test->get("/wallet/split/{$event->id}")->assertOk()->viewData('page')['props']['event'];
}

function balancesOf($test, SplitEvent $event): array
{
    return collect(shown($test, $event)['members'])->pluck('balance', 'name')->map(fn ($value) => (float) $value)->all();
}

function wholeTour($test): SplitEvent
{
    $event = tour($test);
    $all = ['Tuli', 'Rafi', 'Sumon', 'Nila'];
    spend($test, $event, 'Tuli', 6000, $all)->assertSessionHasNoErrors();
    spend($test, $event, 'Rafi', 3000, $all)->assertSessionHasNoErrors();
    spend($test, $event, 'Sumon', 1000, $all)->assertSessionHasNoErrors();

    return $event;
}

test('a tour is settled with the fewest payments and ends even', function () {
    $event = wholeTour($this);
    $names = array_flip(people($event));

    $now = shown($this, $event);
    expect(balancesOf($this, $event))->toBe(['Tuli' => 3500.0, 'Rafi' => 500.0, 'Sumon' => -1500.0, 'Nila' => -2500.0])
        ->and($now['total'])->toEqual(10000)->and($now['my_share'])->toEqual(2500)->and($now['settled'])->toBeFalse();
    expect(array_map(fn ($row) => [$names[$row['from']], $names[$row['to']], (float) $row['amount']], $now['transfers']))
        ->toBe([['Nila', 'Tuli', 2500.0], ['Sumon', 'Tuli', 1000.0], ['Sumon', 'Rafi', 500.0]]);

    pay($this, $event, 'Nila', 'Tuli', 2500)->assertSessionHasNoErrors();
    pay($this, $event, 'Nila', 'Tuli', 2500)->assertSessionHasErrors('amount');
    pay($this, $event, 'Sumon', 'Tuli', 1000.01)->assertSessionHasErrors('amount');
    pay($this, $event, 'Sumon', 'Tuli', 400)->assertSessionHasNoErrors();
    pay($this, $event, 'Sumon', 'Tuli', 600)->assertSessionHasNoErrors();
    pay($this, $event, 'Sumon', 'Rafi', 500)->assertSessionHasNoErrors();
    expect(shown($this, $event))->toMatchArray(['settled' => true, 'transfers' => []]);

    $this->delete("/wallet/split/{$event->id}/payments/" . $event->payments()->first()->id);
    expect(shown($this, $event)['settled'])->toBeFalse();
    $this->get('/wallet/split')->assertOk();
});

test('dividing and settling never loses a paisa', function () {
    foreach ([[100, 3], [0.01, 4], [9999999999, 7], [1234.57, 8]] as [$amount, $count]) {
        $parts = SplitService::divideEqually($amount, range(1, $count));
        expect(array_sum(array_map(SplitService::paisa(...), $parts)))->toBe(SplitService::paisa($amount));
    }
    foreach ([[1 => 1, 2 => 1, 3 => -2], [1 => 0], [1 => 335, 2 => -100, 3 => -200, 4 => -35], [1 => -500, 2 => 300, 3 => 199, 4 => 1]] as $balances) {
        $transfers = (new SplitService)->transfers($balances);
        expect(count($transfers))->toBeLessThan(count($balances));
        foreach ($transfers as $row) {
            $balances[$row['from']] += $row['amount'];
            $balances[$row['to']] -= $row['amount'];
        }
        expect(array_filter($balances))->toBe([]);
    }
});

test('an expense is divided equally over some, by amount or by percent', function () {
    $event = tour($this);
    spend($this, $event, 'Tuli', 100, ['Tuli', 'Rafi', 'Nila'])->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toBe(['Tuli' => 66.66, 'Rafi' => -33.33, 'Sumon' => 0.0, 'Nila' => -33.33]);

    spend($this, $event, 'Rafi', 100, ['Tuli' => 70, 'Rafi' => 20], 'amount')->assertSessionHasErrors('shares');
    spend($this, $event, 'Rafi', 100, ['Tuli' => 70, 'Rafi' => 20], 'percent')->assertSessionHasErrors('shares');
    spend($this, $event, 'Rafi', 100, ['Tuli' => 70, 'Rafi' => 0, 'Nila' => 30], 'amount')->assertSessionHasErrors('shares.1.value');
    spend($this, $event, 'Rafi', 100, [])->assertSessionHasErrors('shares');
    expect($event->expenses()->count())->toBe(1);

    spend($this, $event, 'Rafi', 500, ['Tuli' => 120.5, 'Sumon' => 379.5], 'amount')->assertSessionHasNoErrors();
    spend($this, $event, 'Rafi', 200, ['Tuli' => 25, 'Nila' => 75], 'percent')->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toBe(['Tuli' => -103.84, 'Rafi' => 666.67, 'Sumon' => -379.5, 'Nila' => -183.33]);

    $expense = $event->expenses()->where('amount', 200)->first();
    $this->put("/wallet/split/{$event->id}/expenses/{$expense->id}", ['title' => 'Bus', 'amount' => 10, 'spent_on' => today()->toDateString(), 'paid_by' => people($event)['Nila'], 'method' => 'equal',
        'shares' => [['member_id' => people($event)['Nila']]]])->assertSessionHasNoErrors();
    expect($expense->shares()->count())->toBe(1)->and(balancesOf($this, $event)['Nila'])->toBe(-33.33);
});

test('my share goes to records once, and only when everyone is even', function () {
    $event = wholeTour($this);
    $account = Account::create(['user_id' => $this->user->id, 'name' => 'Cash', 'slug' => 'cash', 'amount' => 5000, 'account_type' => 'cash', 'currency' => 'BDT', 'status' => 'active']);
    $category = WalletCat::create(['user_id' => $this->user->id, 'name' => 'Travel', 'category_slug' => 'travel', 'type' => 'expense', 'status' => 'active']);
    $income = WalletCat::create(['user_id' => $this->user->id, 'name' => 'Salary', 'category_slug' => 'salary', 'type' => 'income', 'status' => 'active']);
    $add = fn (array $more = []) => $this->post("/wallet/split/{$event->id}/record", ['account_id' => $account->id, 'category_id' => $category->id, 'transaction_date' => today()->toDateString(), ...$more]);

    $add()->assertSessionHasErrors('record');
    pay($this, $event, 'Nila', 'Tuli', 2500);
    pay($this, $event, 'Sumon', 'Tuli', 1000);
    pay($this, $event, 'Sumon', 'Rafi', 500);
    $add(['category_id' => $income->id])->assertSessionHasErrors('category_id');
    $add()->assertSessionHasNoErrors();
    $add()->assertSessionHasNoErrors();

    expect(Record::count())->toBe(1)->and(Record::first()->only(['type', 'amount', 'note', 'status']))->toBe(['type' => 'expense', 'amount' => '2500.00', 'note' => 'Tour (my share)', 'status' => 'completed'])
        ->and((float) $account->fresh()->amount)->toBe(2500.0);

    // One more expense that changes the share: the same record follows.
    spend($this, $event, 'Tuli', 100, ['Tuli'])->assertSessionHasNoErrors();
    $add()->assertSessionHasNoErrors();
    expect(Record::count())->toBe(1)->and((float) Record::first()->amount)->toBe(2600.0)->and((float) $account->fresh()->amount)->toBe(2400.0);

    $this->delete('/wallet/records/' . Record::first()->id);
    expect(shown($this, $event)['record'])->toBeNull();
    $add()->assertSessionHasNoErrors();
    expect(Record::count())->toBe(1)->and((float) $account->fresh()->amount)->toBe(2400.0);

    $this->delete("/wallet/split/{$event->id}")->assertRedirect('/wallet/split');
    expect(SplitEvent::count())->toBe(0)->and(Record::count())->toBe(1);
});

test('friends can be renamed and added, but not removed while they take part', function () {
    $event = tour($this, ['Rafi', 'Nila']);
    spend($this, $event, 'Tuli', 100, ['Tuli', 'Rafi']);
    $ids = people($event);
    $save = fn (array $friends) => $this->put("/wallet/split/{$event->id}", ['name' => 'Tour', 'event_date' => today()->toDateString(), 'friends' => $friends]);

    $save([['id' => $ids['Nila'], 'name' => 'Nila']])->assertSessionHasErrors('friends');
    $save([['id' => $ids['Rafi'], 'name' => 'Rafi'], ['name' => 'rafi']])->assertSessionHasErrors('friends');
    $save([['id' => $ids['Tuli'], 'name' => 'Someone']])->assertSessionHasErrors('friends');
    expect(people($event))->toBe($ids);

    $save([['id' => $ids['Rafi'], 'name' => 'Rafiq'], ['name' => 'Mim']])->assertSessionHasNoErrors();
    expect(array_keys(people($event)))->toBe(['Tuli', 'Rafiq', 'Mim']);
});

test('nobody reaches the events of someone else', function () {
    $event = wholeTour($this);
    $mine = people($event);
    $expense = $event->expenses()->first();
    $this->actingAs(User::factory()->create());
    $own = tour($this);

    $this->get("/wallet/split/{$event->id}")->assertForbidden();
    $this->delete("/wallet/split/{$event->id}")->assertForbidden();
    spend($this, $event, 'Tuli', 5, ['Tuli'])->assertForbidden();
    pay($this, $event, 'Nila', 'Tuli', 5)->assertForbidden();
    $this->post("/wallet/split/{$event->id}/record")->assertForbidden();
    $this->delete("/wallet/split/{$own->id}/expenses/{$expense->id}")->assertNotFound();
    $this->post("/wallet/split/{$own->id}/expenses", ['title' => 'x', 'amount' => 5, 'spent_on' => today()->toDateString(), 'paid_by' => $mine['Tuli'], 'method' => 'equal', 'shares' => [['member_id' => $mine['Tuli']]]])
        ->assertSessionHasErrors('shares');
});

test('an event can go without the user, who can join or leave it later', function () {
    $save = fn (string $method, string $url, array $friends, bool $withMe) => $this->{$method}($url, ['name' => 'Office', 'event_date' => today()->toDateString(), 'with_me' => $withMe,
        'friends' => array_map(fn ($friend) => is_array($friend) ? $friend : ['name' => $friend], $friends)]);

    $save('post', '/wallet/split', ['Rafi'], false)->assertSessionHasErrors('friends');
    $save('post', '/wallet/split', ['Rafi', 'Nila'], false)->assertSessionHasNoErrors();
    $event = SplitEvent::latest('id')->first();
    expect(array_keys(people($event)))->toBe(['Rafi', 'Nila']);

    spend($this, $event, 'Rafi', 100, ['Rafi', 'Nila'])->assertSessionHasNoErrors();
    expect(shown($this, $event))->toMatchArray(['my_share' => 0, 'my_balance' => 0, 'settled' => false]);
    $this->get('/wallet/split')->assertOk();
    pay($this, $event, 'Nila', 'Rafi', 50)->assertSessionHasNoErrors();
    expect(shown($this, $event)['settled'])->toBeTrue();
    $this->post("/wallet/split/{$event->id}/record")->assertSessionHasErrors('record');

    $known = fn () => array_column($this->get("/wallet/split/{$event->id}")->viewData('page')['props']['known'], 'name');
    tour($this, ['Mim', 'rafi']);
    expect($known())->toBe(['Rafi', 'Mim', 'Nila']);
    $this->actingAs(User::factory()->create());
    tour($this, ['Stranger']);
    $this->actingAs($this->user);
    expect($known())->not->toContain('Stranger');

    $ids = people($event);
    $friends = [['id' => $ids['Rafi'], 'name' => 'Rafi'], ['id' => $ids['Nila'], 'name' => 'Nila']];
    $url = "/wallet/split/{$event->id}";
    $save('put', $url, $friends, true)->assertSessionHasNoErrors();
    expect(array_keys(people($event)))->toBe(['Tuli', 'Rafi', 'Nila']);
    $save('put', $url, $friends, false)->assertSessionHasNoErrors();
    expect(people($event))->toBe($ids);

    $save('put', $url, $friends, true);
    spend($this, $event, 'Tuli', 30, ['Tuli', 'Nila'])->assertSessionHasNoErrors();
    $save('put', $url, $friends, false)->assertSessionHasErrors('friends');
    expect(people($event))->toHaveKey('Tuli');
});

test('the items of an expense are kept, replaced and have to come to the amount', function () {
    $event = tour($this);
    $ids = people($event);
    $chicken = ['name' => 'Chicken', 'qty' => '2.125', 'unit' => 'kg', 'rate' => '210', 'amount' => '446.25', 'is_cost' => false];
    $travel = ['name' => 'Travel', 'amount' => '53.75', 'is_cost' => true];
    $save = fn (array $items, float $amount = 500, string $method = 'post', string $end = '') => $this->{$method}("/wallet/split/{$event->id}/expenses{$end}", ['title' => 'Bazar', 'amount' => $amount, 'spent_on' => today()->toDateString(),
        'paid_by' => $ids['Tuli'], 'method' => 'equal', 'shares' => [['member_id' => $ids['Tuli']], ['member_id' => $ids['Nila']]], 'items' => $items]);
    $items = fn () => $this->get("/wallet/split/{$event->id}")->viewData('page')['props']['expenses'][0]['items'];

    $save([$chicken, $travel], 501)->assertSessionHasErrors('items');
    $save([['name' => ''] + $chicken, $travel])->assertSessionHasErrors('items.0.name');
    $save([$chicken, ['amount' => 0] + $travel])->assertSessionHasErrors('items.1.amount');
    expect($event->expenses()->count())->toBe(0);

    // A cost has no quantity, whatever is sent.
    $save([$chicken, $travel + ['qty' => 3, 'rate' => 5]])->assertSessionHasNoErrors();
    expect($items())->toBe([
        ['name' => 'Chicken', 'qty' => 2.125, 'unit' => 'kg', 'rate' => 210.0, 'amount' => 446.25, 'is_cost' => false],
        ['name' => 'Travel', 'qty' => null, 'unit' => null, 'rate' => null, 'amount' => 53.75, 'is_cost' => true],
    ])->and(balancesOf($this, $event)['Nila'])->toBe(-250.0);

    $expense = $event->expenses()->first();
    $save([$travel], 60, 'put', "/{$expense->id}")->assertSessionHasErrors('items');
    expect($expense->items()->count())->toBe(2);
    $save([$travel], 53.75, 'put', "/{$expense->id}")->assertSessionHasNoErrors();
    expect(array_column($items(), 'name'))->toBe(['Travel']);
    $save([], 60, 'put', "/{$expense->id}")->assertSessionHasNoErrors();
    expect($items())->toBe([]);

    $save([$chicken], 446.25, 'put', "/{$expense->id}");
    $this->delete("/wallet/split/{$event->id}/expenses/{$expense->id}");
    expect(SplitItem::count())->toBe(0);
});

test('what is open can go to loans, and comes back until it is paid back there', function () {
    $event = wholeTour($this);
    $ids = people($event);
    $url = "/wallet/split/{$event->id}";
    $old = Transaction::create(['user_id' => $this->user->id, 'name' => 'Sumon vai', 'status' => 'inactive']);
    $row = fn (string $from, string $to, float $amount, ?int $person = null) => ['from_id' => $ids[$from], 'to_id' => $ids[$to], 'amount' => $amount, 'person_id' => $person];
    $move = fn (array $moves, array $more = []) => $this->post("{$url}/loans", ['moves' => $moves, ...$more]);
    $loans = fn () => collect($this->get('/transactions')->assertOk()->viewData('page')['props']['people'])->keyBy('name');

    $move([$row('Sumon', 'Rafi', 500)])->assertSessionHasErrors('moves');
    $move([])->assertSessionHasErrors('moves');
    $stranger = Transaction::create(['user_id' => User::factory()->create()->id, 'name' => 'Stranger']);
    $move([$row('Nila', 'Tuli', 5, $stranger->id)])->assertSessionHasErrors('moves.0.person_id');
    // One that is wrong, and none is moved.
    $move([$row('Nila', 'Tuli', 2500), $row('Sumon', 'Tuli', 1000.01)])->assertSessionHasErrors('amount');
    expect(TransactionHistory::count())->toBe(0)->and(Transaction::count())->toBe(2);

    $due = today()->addWeek()->toDateString();
    $move([$row('Nila', 'Tuli', 2500), $row('Sumon', 'Tuli', 1000, $old->id)], ['due_date' => $due])->assertSessionHasNoErrors();
    expect($loans()['Nila'])->toMatchArray(['balance' => 2500.0, 'due_date' => $due])
        ->and($loans()['Nila']['entries'][0]['split'])->toBe(['id' => $event->id, 'name' => 'Tour'])
        ->and($loans()['Sumon vai'])->toMatchArray(['balance' => 1000.0, 'status' => 'active']);
    pay($this, $event, 'Sumon', 'Rafi', 500)->assertSessionHasNoErrors();
    expect(shown($this, $event))->toMatchArray(['settled' => true, 'in_loans' => 3500]);

    // In Loans only the amount and the direction are fixed.
    $nila = Transaction::firstWhere('name', 'Nila');
    $entry = $nila->histories()->first();
    $values = ['type' => 'expense', 'amount' => 2500, 'date' => today()->toDateString(), 'payment_method' => 'other', 'note' => 'In January'];
    $this->put("/transactions/history/{$entry->id}", ['amount' => 2000] + $values)->assertSessionHasErrors('amount');
    $this->put("/transactions/history/{$entry->id}", ['type' => 'income'] + $values)->assertSessionHasErrors('amount');
    $this->put("/transactions/history/{$entry->id}", $values)->assertSessionHasNoErrors();

    // Paid back in part: it can't be taken back from either side.
    $this->post('/transactions/history', ['transaction_id' => $nila->id, 'type' => 'income', 'amount' => 100] + $values)->assertSessionHasNoErrors();
    $payment = SplitPayment::firstWhere('loan_entry_id', $entry->id);
    $this->delete("{$url}/payments/{$payment->id}")->assertSessionHasErrors('loan');
    $this->delete("/transactions/history/{$entry->id}")->assertSessionHasErrors('loan');
    expect($payment->fresh())->not->toBeNull();

    $this->delete('/transactions/history/' . $nila->histories()->where('type', 'income')->first()->id)->assertSessionHasNoErrors();
    $this->delete("{$url}/payments/{$payment->id}")->assertSessionHasNoErrors();
    expect($entry->fresh())->toBeNull()->and(balancesOf($this, $event)['Nila'])->toBe(-2500.0);

    // Deleted in Loans, the entry or the whole person: open in Split again.
    $move([$row('Nila', 'Tuli', 2000, $nila->id)])->assertSessionHasNoErrors();
    $this->delete('/transactions/history/' . $nila->histories()->first()->id)->assertSessionHasNoErrors();
    $this->delete("/transactions/{$old->id}")->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toMatchArray(['Nila' => -2500.0, 'Sumon' => -1000.0])->and($event->payments()->count())->toBe(1);

    // The debt stays when the event goes, and can be changed then.
    $move([$row('Nila', 'Tuli', 2500, $nila->id)]);
    $this->delete($url);
    expect($loans()['Nila'])->toMatchArray(['balance' => 2500.0])->and($loans()['Nila']['entries'][0]['split'])->toBeNull();
    $this->put('/transactions/history/' . $nila->histories()->first()->id, ['amount' => 2000] + $values)->assertSessionHasNoErrors();
});

test('what the user owes goes to loans as received', function () {
    $event = tour($this, ['Rafi']);
    spend($this, $event, 'Rafi', 100, ['Tuli', 'Rafi']);
    $ids = people($event);
    $this->post("/wallet/split/{$event->id}/loans", ['moves' => [['from_id' => $ids['Tuli'], 'to_id' => $ids['Rafi'], 'amount' => 50]]])->assertSessionHasNoErrors();
    expect(TransactionHistory::first()->only(['type', 'amount', 'note']))->toBe(['type' => 'income', 'amount' => '50.00', 'note' => 'Tour'])->and(shown($this, $event)['settled'])->toBeTrue();

    $this->actingAs(User::factory()->create());
    $this->post("/wallet/split/{$event->id}/loans", ['moves' => [['from_id' => $ids['Tuli'], 'to_id' => $ids['Rafi'], 'amount' => 50]]])->assertForbidden();
});

test('the rest of a payment can be forgiven, and counts as cost of who forgave it', function () {
    $event = tour($this, ['Rafi']);
    spend($this, $event, 'Tuli', 970, ['Tuli', 'Rafi']);
    $ids = people($event);
    $give = fn (float $amount, float $waived, string $from = 'Rafi', string $to = 'Tuli') => $this->post("/wallet/split/{$event->id}/payments",
        ['from_id' => $ids[$from], 'to_id' => $ids[$to], 'amount' => $amount, 'waived' => $waived, 'paid_on' => today()->toDateString()]);

    $give(450, 35.01)->assertSessionHasErrors('amount');
    $give(0, 0)->assertSessionHasErrors('amount');
    $give(450, -5)->assertSessionHasErrors('waived');
    $give(450, 35)->assertSessionHasNoErrors();
    expect(shown($this, $event))->toMatchArray(['settled' => true, 'my_share' => 485, 'my_cost' => 520]);

    $account = Account::create(['user_id' => $this->user->id, 'name' => 'Cash', 'slug' => 'cash', 'amount' => 5000, 'account_type' => 'cash', 'currency' => 'BDT', 'status' => 'active']);
    $category = WalletCat::create(['user_id' => $this->user->id, 'name' => 'Travel', 'category_slug' => 'travel', 'type' => 'expense', 'status' => 'active']);
    $this->post("/wallet/split/{$event->id}/record", ['account_id' => $account->id, 'category_id' => $category->id, 'transaction_date' => today()->toDateString()])->assertSessionHasNoErrors();
    expect((float) Record::first()->amount)->toBe(520.0);

    // Deleting the payment opens all of it again. Then all of it is forgiven.
    $this->delete("/wallet/split/{$event->id}/payments/" . $event->payments()->first()->id);
    expect(balancesOf($this, $event)['Rafi'])->toBe(-485.0);
    $give(0, 485)->assertSessionHasNoErrors();
    expect(shown($this, $event))->toMatchArray(['settled' => true, 'my_cost' => 970]);

    // The other way round it comes off the user's cost.
    spend($this, $event, 'Rafi', 200, ['Tuli', 'Rafi']);
    $give(60, 40, 'Tuli', 'Rafi')->assertSessionHasNoErrors();
    expect(shown($this, $event))->toMatchArray(['settled' => true, 'my_share' => 585, 'my_cost' => 1030]);
});

/** Turns the guest page on and gives its address. */
function guestUrl($test, SplitEvent $event, bool $canAdd = false): string
{
    $test->put("/wallet/split/{$event->id}/guests", ['on' => true, 'can_add' => $canAdd])->assertSessionHasNoErrors();

    return "/s/{$event->fresh()->guest_token}";
}

test('who has the link sees the event, but nothing private and can change nothing', function () {
    $event = wholeTour($this);
    $event->update(['note' => 'Secret note']);
    $ids = people($event);
    $loan = Transaction::create(['user_id' => $this->user->id, 'name' => 'Secret name']);
    $this->post("/wallet/split/{$event->id}/loans", ['moves' => [['from_id' => $ids['Nila'], 'to_id' => $ids['Tuli'], 'amount' => 2500, 'person_id' => $loan->id]]])->assertSessionHasNoErrors();
    $this->post("/wallet/split/{$event->id}/payments", ['from_id' => $ids['Sumon'], 'to_id' => $ids['Tuli'], 'amount' => 900, 'waived' => 100, 'paid_on' => today()->toDateString()])->assertSessionHasNoErrors();
    $url = guestUrl($this, $event);
    expect(strlen($event->fresh()->guest_token))->toBe(40);
    $props = fn () => $this->get($url)->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow')->viewData('page')['props'];

    auth()->logout();
    $page = $props();
    expect($page['canAdd'])->toBeFalse()->and($page['event']['total'])->toEqual(10000)->and($page['expenses'])->toHaveCount(3)
        ->and(collect($page['event']['members'])->pluck('is_me')->unique()->all())->toBe([false])
        // What was forgiven is not told: it is settled.
        ->and(collect($page['payments'])->pluck('amount')->map(fn ($amount) => (float) $amount)->sort()->values()->all())->toBe([1000.0, 2500.0])
        ->and($page['auth']['user'])->toBeNull();
    expect(json_encode($page))->not->toContain('Secret')->not->toContain($this->user->email);

    $expense = ['title' => 'Tea', 'amount' => 40, 'spent_on' => today()->toDateString(), 'paid_by' => $ids['Rafi'], 'method' => 'equal', 'shares' => [['member_id' => $ids['Rafi']], ['member_id' => $ids['Nila']]]];
    $this->post($url, [...$expense, 'sent_by' => $ids['Rafi']])->assertForbidden();
    $this->post("/wallet/split/{$event->id}/expenses", $expense)->assertRedirect('/login');
    $this->get('/s/' . str_repeat('x', 40))->assertNotFound();

    // Turned off, the old link is gone for good.
    $this->actingAs($this->user);
    $this->put("/wallet/split/{$event->id}/guests", ['on' => false, 'can_add' => true]);
    $this->get($url)->assertNotFound();
    expect(guestUrl($this, $event))->not->toBe($url);
    $this->actingAs(User::factory()->create());
    $this->put("/wallet/split/{$event->id}/guests", ['on' => true, 'can_add' => true])->assertForbidden();
});

test('an expense from a guest counts only once the user approves it', function () {
    $event = tour($this, ['Rafi', 'Nila']);
    $ids = people($event);
    $url = guestUrl($this, $event, true);
    $tea = ['sent_by' => $ids['Rafi'], 'title' => 'Tea', 'amount' => 40, 'spent_on' => today()->toDateString(), 'paid_by' => $ids['Rafi'], 'method' => 'equal',
        'shares' => [['member_id' => $ids['Rafi'], 'value' => null], ['member_id' => $ids['Nila'], 'value' => null]], 'items' => [['name' => 'Milk tea', 'qty' => 4, 'unit' => 'pcs', 'rate' => 10, 'amount' => 40, 'is_cost' => false]]];
    $stranger = people(tour($this, ['Stranger']));

    auth()->logout();
    $this->post($url, ['sent_by' => $stranger['Stranger']] + $tea)->assertSessionHasErrors('sent_by');
    $this->post($url, ['paid_by' => $stranger['Stranger']] + $tea)->assertSessionHasErrors('shares');
    $this->post($url, ['amount' => 50] + $tea)->assertSessionHasErrors('items');
    $this->post($url, $tea)->assertSessionHasNoErrors()->assertRedirect($url);
    $this->post($url, ['title' => 'Bus', 'amount' => 90, 'items' => []] + $tea)->assertSessionHasNoErrors();
    expect($this->get($url)->viewData('page')['props']['suggestions'])->toHaveCount(2);

    $this->actingAs($this->user);
    $page = fn () => $this->get("/wallet/split/{$event->id}")->assertOk()->viewData('page')['props'];
    expect($page()['event']['total'])->toEqual(0)->and($page()['notices']['split'][0])->toMatchArray(['id' => $event->id, 'suggestions_count' => 2])
        ->and($page()['suggestions'][0])->toMatchArray(['title' => 'Tea', 'sent_by' => $ids['Rafi'], 'amount' => 40.0]);
    [$first, $second] = collect($page()['suggestions'])->pluck('id')->all();

    // Nobody who is part of it can leave the event meanwhile.
    $this->put("/wallet/split/{$event->id}", ['name' => 'Tour', 'event_date' => today()->toDateString(), 'friends' => [['id' => $ids['Rafi'], 'name' => 'Rafi']]])->assertSessionHasErrors('friends');

    $approve = fn (int $id, array $changed = []) => $this->post("/wallet/split/{$event->id}/suggestions/{$id}/approve", $changed);
    $approve($first)->assertSessionHasNoErrors();
    $approve($first)->assertNotFound();
    expect($page()['event']['total'])->toEqual(40)->and(SplitItem::first()->name)->toBe('Milk tea')
        ->and(balancesOf($this, $event))->toMatchArray(['Rafi' => 20.0, 'Nila' => -20.0]);

    // With a mistake nothing is lost, and then with the changes of the user.
    $bus = collect($tea)->except('sent_by', 'items')->all();
    $approve($second, ['title' => 'Bus', 'amount' => 0] + $bus)->assertSessionHasErrors('amount');
    $approve($second, ['title' => 'Bus to town', 'amount' => 60] + $bus)->assertSessionHasNoErrors();
    expect($page()['event']['total'])->toEqual(100)->and($page()['suggestions'])->toHaveCount(0)->and($page()['notices']['split'])->toHaveCount(0);

    // Rejected, and by nobody else.
    $this->post($url, $tea);
    $third = $page()['suggestions'][0]['id'];
    $this->actingAs(User::factory()->create());
    $approve($third)->assertForbidden();
    $this->delete("/wallet/split/{$event->id}/suggestions/{$third}")->assertForbidden();
    $this->actingAs($this->user);
    $this->delete("/wallet/split/{$event->id}/suggestions/{$third}")->assertSessionHasNoErrors();
    expect($page()['event']['total'])->toEqual(100)->and($page()['suggestions'])->toHaveCount(0);
});

test('an expense keeps a photo of its bill, also one that a guest sent', function () {
    Storage::fake('local');
    $photo = fn () => UploadedFile::fake()->image('bill.jpg', 600, 900);
    $files = fn () => count(Storage::disk('local')->allFiles());
    $event = tour($this, ['Rafi']);
    $ids = people($event);
    $food = ['title' => 'Food', 'amount' => 100, 'spent_on' => today()->toDateString(), 'paid_by' => $ids['Rafi'], 'method' => 'equal', 'shares' => [['member_id' => $ids['Rafi']], ['member_id' => $ids['Tuli']]]];
    $page = fn () => $this->get("/wallet/split/{$event->id}")->assertOk()->viewData('page')['props'];
    $base = "/wallet/split/{$event->id}";

    $this->post("{$base}/expenses", ['receipt' => UploadedFile::fake()->create('bill.pdf', 5)] + $food)->assertSessionHasErrors('receipt');
    $this->post("{$base}/expenses", ['receipt' => $photo()] + $food)->assertSessionHasNoErrors();
    $expense = $page()['expenses'][0];
    $this->get($expense['receipt'])->assertOk();
    // Changed without a word about the photo, and then with another one.
    $this->put("{$base}/expenses/{$expense['id']}", ['amount' => 120] + $food)->assertSessionHasNoErrors();
    expect($page()['expenses'][0]['receipt'])->toBe($expense['receipt']);
    $this->post("{$base}/expenses/{$expense['id']}", ['_method' => 'put', 'receipt' => $photo()] + $food)->assertSessionHasNoErrors();
    expect($page()['expenses'][0]['receipt'])->not->toBe($expense['receipt'])->and($files())->toBe(1);

    // Two from a guest: who has the link sees the photos, and only those of this event.
    $url = guestUrl($this, $event, true);
    $other = guestUrl($this, tour($this, ['Nila']));
    auth()->logout();
    foreach ([1, 2, 3] as $_) {
        $this->post($url, ['sent_by' => $ids['Rafi'], 'receipt' => $photo()] + $food)->assertSessionHasNoErrors();
    }
    $guest = $this->get($url)->viewData('page')['props'];
    $this->get($guest['expenses'][0]['receipt'])->assertOk();
    $this->get($guest['suggestions'][0]['receipt'])->assertOk();
    $this->get("{$other}/receipt/expense/{$expense['id']}")->assertNotFound();
    $this->get("{$base}/expenses/{$expense['id']}/receipt")->assertRedirect('/login');

    // Approved it moves along, with a new one the old one goes, and rejected it goes too.
    $this->actingAs($this->user);
    [$first, $second, $third] = collect($page()['suggestions'])->pluck('id')->all();
    expect($files())->toBe(4);
    $this->post("{$base}/suggestions/{$first}/approve")->assertSessionHasNoErrors();
    $this->post("{$base}/suggestions/{$second}/approve", ['receipt' => $photo()] + $food)->assertSessionHasNoErrors();
    expect($files())->toBe(4)->and(collect($page()['expenses'])->pluck('receipt')->filter())->toHaveCount(3);
    $this->get($page()['expenses'][0]['receipt'])->assertOk();
    $this->delete("{$base}/suggestions/{$third}");
    expect($files())->toBe(3);

    $this->actingAs(User::factory()->create())->get("{$base}/expenses/{$expense['id']}/receipt")->assertForbidden();
    $this->actingAs($this->user)->put("{$base}/expenses/{$expense['id']}", ['remove_receipt' => true] + $food);
    expect($files())->toBe(2);
    $this->delete($base);
    expect($files())->toBe(0);
});

test('money can go between any two, also through someone else', function () {
    $event = wholeTour($this);
    $ids = people($event);
    $give = fn (string $from, string $to, float $amount, array $more = []) => $this->post("/wallet/split/{$event->id}/payments", ['from_id' => $ids[$from], 'to_id' => $ids[$to], 'amount' => $amount, 'paid_on' => today()->toDateString(), 'free' => true, ...$more]);
    expect(balancesOf($this, $event))->toBe(['Tuli' => 3500.0, 'Rafi' => 500.0, 'Sumon' => -1500.0, 'Nila' => -2500.0]);

    // Both owe, so nothing is open between them. Nila now has to give the money of Sumon too.
    pay($this, $event, 'Sumon', 'Nila', 1500)->assertSessionHasErrors('amount');
    $give('Sumon', 'Nila', 1500)->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toBe(['Tuli' => 3500.0, 'Rafi' => 500.0, 'Sumon' => 0.0, 'Nila' => -4000.0]);

    // Rafi only passes on what Nila owes.
    $give('Nila', 'Tuli', 1000, ['via_id' => $ids['Rafi']])->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toBe(['Tuli' => 2500.0, 'Rafi' => 500.0, 'Sumon' => 0.0, 'Nila' => -3000.0])
        ->and(SplitPayment::latest('id')->first()->via_id)->toBe($ids['Rafi']);

    // More than is open turns it around.
    $give('Nila', 'Tuli', 3100)->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toBe(['Tuli' => -600.0, 'Rafi' => 500.0, 'Sumon' => 0.0, 'Nila' => 100.0]);

    // Never to oneself, through one of the two, to a stranger, or with more forgiven than is open.
    $other = tour($this, ['Mitu']);
    $give('Nila', 'Nila', 10)->assertSessionHasErrors('to_id');
    $give('Nila', 'Tuli', 10, ['via_id' => $ids['Nila']])->assertSessionHasErrors('via_id');
    $give('Nila', 'Tuli', 10, ['to_id' => people($other)['Mitu']])->assertSessionHasErrors('from_id');
    $give('Nila', 'Tuli', 10, ['via_id' => people($other)['Mitu']])->assertSessionHasErrors('from_id');
    $give('Nila', 'Tuli', 0, ['waived' => 50])->assertSessionHasErrors('amount');
    expect(SplitPayment::count())->toBe(3);
});

test('others can give a part of an expense to who pays it', function () {
    $event = tour($this, ['Rafi', 'Sumon']);
    $ids = people($event);
    $data = fn (array $more = []) => ['title' => 'Bazar', 'amount' => 3000, 'spent_on' => today()->toDateString(), 'paid_by' => $ids['Tuli'], 'method' => 'equal', 'shares' => array_map(fn ($id) => ['member_id' => $id], array_values($ids)), ...$more];
    $given = fn (float $amount, string $by = 'Rafi') => ['advances' => [['member_id' => $ids[$by], 'amount' => $amount]]];

    $this->post("/wallet/split/{$event->id}/expenses", $data($given(3001)))->assertSessionHasErrors('advances');
    expect($event->expenses()->count())->toBe(0);

    $this->post("/wallet/split/{$event->id}/expenses", $data($given(500)))->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toBe(['Tuli' => 1500.0, 'Rafi' => -500.0, 'Sumon' => -1000.0]);
    $url = "/wallet/split/{$event->id}/expenses/{$event->expenses()->value('id')}";

    // Left out, it stays. It follows who paid, and never goes to oneself.
    $this->put($url, $data(['title' => 'Market']))->assertSessionHasNoErrors();
    expect(balancesOf($this, $event)['Rafi'])->toBe(-500.0);
    $this->put($url, $data(['paid_by' => $ids['Sumon']]))->assertSessionHasNoErrors();
    expect(balancesOf($this, $event))->toBe(['Tuli' => -1000.0, 'Rafi' => -500.0, 'Sumon' => 1500.0]);
    $this->put($url, $data(['paid_by' => $ids['Rafi']]))->assertSessionHasNoErrors();
    expect(SplitPayment::count())->toBe(0);

    // Changed, emptied, and gone with its expense.
    $this->put($url, $data($given(700, 'Sumon')))->assertSessionHasNoErrors();
    expect(SplitPayment::count())->toBe(1)->and(balancesOf($this, $event)['Sumon'])->toBe(-300.0);
    $this->put($url, $data(['advances' => null]))->assertSessionHasNoErrors();
    expect(SplitPayment::count())->toBe(0);
    $this->put($url, $data($given(700)));
    $this->delete($url)->assertSessionHasNoErrors();
    expect(SplitPayment::count())->toBe(0);
});
