<?php

use App\Models\Account;
use App\Models\Goal;
use App\Models\GoalEntry;
use App\Models\Record;
use App\Models\User;
use App\Models\WalletCat;
use App\Services\GoalService;

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->actingAs($this->user);
});

function savingsAccount(User $user, string $name = 'bKash', float $amount = 10000, array $more = []): Account
{
    return Account::create(['user_id' => $user->id, 'name' => $name, 'slug' => strtolower($name) . $user->id, 'amount' => $amount, 'account_type' => 'mobile', 'currency' => 'BDT', 'status' => 'active', ...$more]);
}

function goal(User $user, string $name, array $more = []): Goal
{
    return Goal::create(['user_id' => $user->id, 'name' => $name, 'status' => 'active', ...$more]);
}

function split($test, Account $account, float $amount, array $shares)
{
    return $test->post('/wallet/goals/split', [
        'amount' => $amount, 'account_id' => $account->id, 'entry_date' => today()->toDateString(),
        'shares' => collect($shares)->map(fn ($share, $id) => ['id' => $id, 'share' => $share])->values()->all(),
    ]);
}

function free(User $user, Account $account): float
{
    return GoalService::accounts($user->id)->firstWhere('id', $account->id)['free'];
}

test('dividing never loses or adds a paisa', function () {
    foreach ([[100, [33.33, 33.33, 33.34]], [0.01, [50, 50]], [0.05, [33.3, 33.3, 33.4]], [9999999999, [12.5, 37.5, 50]], [1234.57, array_fill(0, 8, 12.5)]] as [$amount, $shares]) {
        $parts = GoalService::divide($amount, $shares);
        expect(array_sum(array_map(fn ($part) => (int) round($part * 100), $parts)))->toBe((int) round($amount * 100))
            ->and(min($parts))->toBeGreaterThanOrEqual(0.0);
    }
    expect(GoalService::divide(10000, [1 => 40, 2 => 20, 3 => 30, 4 => 10]))->toBe([1 => 4000, 2 => 2000, 3 => 3000, 4 => 1000]);
});

test('one amount goes to goals by percent, stays in the account balance and is not free there', function () {
    $account = savingsAccount($this->user);
    [$eid, $laptop] = [goal($this->user, 'Eid'), goal($this->user, 'Laptop', ['target' => 6000])];

    split($this, $account, 5000, [$eid->id => 40, $laptop->id => 60])->assertSessionHasNoErrors();

    expect((float) $eid->entries()->sum('amount'))->toBe(2000.0)
        ->and((float) $laptop->entries()->sum('amount'))->toBe(3000.0)
        ->and((float) $account->fresh()->amount)->toBe(10000.0)
        ->and(free($this->user, $account))->toBe(5000.0)
        ->and((float) $eid->fresh()->share)->toBe(40.0);

    $props = $this->get('/wallet/goals')->assertOk()->viewData('page')['props'];
    expect($props['lastSplit'])->toMatchArray(['amount' => 5000.0, 'goals' => 2]);
    $goals = collect($props['goals'])->keyBy('name');
    expect($goals['Eid'])->toMatchArray(['target' => null, 'remaining' => null, 'state' => 'open'])
        ->and($goals['Laptop'])->toMatchArray(['percentage' => 50.0, 'remaining' => 3000.0]);

    $shown = $this->get('/account/index')->assertOk()->viewData('page')['props']['accounts'][0];
    expect($shown)->toMatchArray(['amount' => 10000.0, 'saved' => 5000.0]);
    $this->get('/account/activity/' . $account->slug)->assertOk();
    $this->get('/wallet/goals/' . $eid->id)->assertOk();
});

test('percentages have to be 100 together, and all goals have to be your own and active', function () {
    $account = savingsAccount($this->user);
    $mine = goal($this->user, 'Mine');
    $paused = goal($this->user, 'Paused', ['status' => 'paused']);
    $foreign = goal(User::factory()->create(), 'Foreign');

    split($this, $account, 100, [$mine->id => 90])->assertSessionHasErrors('shares');
    split($this, $account, 100, [$mine->id => 50, $paused->id => 50])->assertSessionHasErrors('shares');
    split($this, $account, 100, [$mine->id => 50, $foreign->id => 50])->assertSessionHasErrors('shares');
    split($this, savingsAccount(User::factory()->create()), 100, [$mine->id => 100])->assertSessionHasErrors('account_id');
    split($this, savingsAccount($this->user, 'Dollar', 500, ['currency' => 'USD']), 100, [$mine->id => 100])->assertSessionHasErrors('account_id');
    expect(GoalEntry::count())->toBe(0);
});

test('no more can be saved than is free, and money goes back to the account it lies in', function () {
    [$bkash, $cash] = [savingsAccount($this->user, 'bKash', 1000), savingsAccount($this->user, 'Cash', 500)];
    $goal = goal($this->user, 'Eid');
    $send = fn (string $kind, float $amount, ?Account $account) => $this->post("/wallet/goals/{$goal->id}/entries", [
        'kind' => $kind, 'amount' => $amount, 'account_id' => $account?->id, 'entry_date' => today()->toDateString(),
    ]);

    $send('add', 100, null)->assertSessionHasErrors('account_id');
    $send('add', 1000.01, $bkash)->assertSessionHasErrors('amount');
    split($this, $bkash, 1000.01, [$goal->id => 100])->assertSessionHasErrors('amount');
    $send('add', 800, $bkash)->assertSessionHasNoErrors();
    $send('add', 201, $bkash)->assertSessionHasErrors('amount');
    $send('add', 300, $cash)->assertSessionHasNoErrors();

    // 1,100 is saved, but only 300 of it lies in Cash.
    $send('take', 400, $cash)->assertSessionHasErrors('amount');
    $send('take', 500, $bkash)->assertSessionHasNoErrors();
    expect(free($this->user, $bkash))->toBe(700.0)->and(free($this->user, $cash))->toBe(200.0);

    $held = collect($this->get('/wallet/goals')->viewData('page')['props']['goals'][0]['held'])->pluck('amount', 'account_id');
    expect($held->all())->toBe([$bkash->id => 300.0, $cash->id => 300.0]);
});

test('a divided amount is taken back at once, but not when a part of it is gone', function () {
    $account = savingsAccount($this->user);
    [$eid, $trip] = [goal($this->user, 'Eid'), goal($this->user, 'Trip')];

    split($this, $account, 1000, [$eid->id => 50, $trip->id => 50]);
    $first = GoalEntry::first()->split_id;
    $this->actingAs(User::factory()->create())->delete("/wallet/goals/split/$first")->assertNotFound();
    $this->actingAs($this->user)->delete("/wallet/goals/split/$first")->assertSessionHasNoErrors();
    expect(GoalEntry::count())->toBe(0)->and(free($this->user, $account))->toBe(10000.0);

    split($this, $account, 1000, [$eid->id => 50, $trip->id => 50]);
    $this->post("/wallet/goals/{$trip->id}/entries", ['kind' => 'take', 'amount' => 100, 'account_id' => $account->id, 'entry_date' => today()->toDateString()]);
    $this->delete('/wallet/goals/split/' . GoalEntry::first()->split_id)->assertSessionHasErrors('split');
    expect(GoalEntry::count())->toBe(3);
});

test('a goal can do without a target, get one later, and keep money from before accounts were linked', function () {
    $this->post('/wallet/goals', ['name' => 'Emergency', 'target' => null])->assertSessionHasNoErrors();
    $goal = Goal::sole();
    $goal->entries()->create(['amount' => 300, 'entry_date' => today()]);
    savingsAccount($this->user);

    $this->put("/wallet/goals/{$goal->id}", ['name' => 'Emergency', 'target' => 600, 'target_date' => today()->addDays(29)->toDateString()])->assertSessionHasNoErrors();
    $shown = $this->get('/wallet/goals')->viewData('page')['props']['goals'][0];
    expect($shown)->toMatchArray(['percentage' => 50.0, 'remaining' => 300.0, 'per_day' => 10.0])
        ->and($shown['held'][0])->toBe(['account_id' => null, 'amount' => 300.0]);

    $this->post("/wallet/goals/{$goal->id}/entries", ['kind' => 'take', 'amount' => 300, 'account_id' => null, 'entry_date' => today()->toDateString()])->assertSessionHasNoErrors();
    expect((float) $goal->entries()->sum('amount'))->toBe(0.0);
});

test('money already saved on a new goal comes out of what is free, or the goal is not made', function () {
    $account = savingsAccount($this->user, 'Cash', 400);

    $this->post('/wallet/goals', ['name' => 'Phone', 'target' => 900, 'saved' => 500, 'account_id' => $account->id])->assertSessionHasErrors('saved');
    expect(Goal::count())->toBe(0);
    $this->post('/wallet/goals', ['name' => 'Phone', 'target' => 900, 'saved' => 150, 'account_id' => $account->id])->assertSessionHasNoErrors();
    expect(free($this->user, $account))->toBe(250.0);
});

test('savings are left out of what is safe to spend', function () {
    $account = savingsAccount($this->user, 'Cash', 1000);
    $goal = goal($this->user, 'Eid');
    $safe = fn () => $this->get('/dashboard')->assertOk()->viewData('page')['props'];
    $category = WalletCat::create(['user_id' => $this->user->id, 'name' => 'Salary', 'category_slug' => 'salary', 'category_nature' => 'none', 'type' => 'income', 'category_icon' => 'Tag', 'color' => '#222222', 'status' => 'active']);
    Record::create(['category_id' => $category->id, 'user_id' => $this->user->id, 'account_id' => $account->id, 'type' => 'income', 'amount' => 5000, 'transaction_date' => today(), 'transaction_time' => '00:00', 'status' => 'completed']);

    expect($safe()['safeToSpend']['available'])->toEqual(1000);
    split($this, $account, 600, [$goal->id => 100]);
    expect($safe()['safeToSpend'])->toMatchArray(['available' => 400.0, 'saved' => 600.0])
        ->and($safe()['summary'])->toMatchArray(['total_balance' => 1000.0, 'in_savings' => 600.0]);
});

test('deleting savings gives the money back to its account', function () {
    [$bkash, $cash] = [savingsAccount($this->user, 'bKash', 1000), savingsAccount($this->user, 'Cash', 500)];
    [$eid, $trip] = [goal($this->user, 'Eid', ['target' => 900]), goal($this->user, 'Trip')];
    $free = fn () => [free($this->user, $bkash), free($this->user, $cash)];
    $send = fn (string $kind, float $amount, Account $account) => $this->post("/wallet/goals/{$eid->id}/entries", ['kind' => $kind, 'amount' => $amount, 'account_id' => $account->id, 'entry_date' => today()->toDateString()])->assertSessionHasNoErrors();
    $delete = fn (GoalEntry $entry) => $this->delete("/wallet/goals/{$entry->goal_id}/entries/{$entry->id}");

    $send('add', 300, $bkash);
    $send('add', 200, $cash);
    split($this, $bkash, 400, [$eid->id => 25, $trip->id => 75])->assertSessionHasNoErrors();
    expect($free())->toBe([300.0, 300.0]);

    // One entry, and one part of a divided amount.
    $delete(GoalEntry::where('amount', 200)->sole())->assertSessionHasNoErrors();
    expect($free())->toBe([300.0, 500.0]);
    $delete($trip->entries()->sole())->assertSessionHasNoErrors();
    expect($free())->toBe([600.0, 500.0]);

    // Money taken out is saved again without its entry, so it has to be free.
    $send('take', 400, $bkash);
    expect($free())->toBe([1000.0, 500.0]);
    $bkash->update(['amount' => 100]);
    $delete(GoalEntry::where('amount', '<', 0)->sole())->assertSessionHasErrors('entry');
    $bkash->update(['amount' => 1000]);
    $delete(GoalEntry::where('amount', '<', 0)->sole())->assertSessionHasNoErrors();
    expect($free())->toBe([600.0, 500.0]);

    // The whole goal, and never the entry of someone else.
    $this->actingAs(User::factory()->create())->delete("/wallet/goals/{$eid->id}")->assertForbidden();
    $this->actingAs($this->user)->delete("/wallet/goals/{$trip->id}/entries/{$eid->entries()->first()->id}")->assertNotFound();
    $this->delete("/wallet/goals/{$eid->id}")->assertRedirect('/wallet/goals');
    expect($free())->toBe([1000.0, 500.0])->and(GoalEntry::count())->toBe(0)
        ->and((float) $bkash->fresh()->amount)->toBe(1000.0);
});

test('the saved amount was never below zero, on any day', function () {
    $account = savingsAccount($this->user);
    $goal = goal($this->user, 'Eid');
    $send = fn (string $kind, float $amount, int $daysAgo) => $this->post("/wallet/goals/{$goal->id}/entries", ['kind' => $kind, 'amount' => $amount, 'account_id' => $account->id, 'entry_date' => today()->subDays($daysAgo)->toDateString()]);

    $send('add', 100, 10)->assertSessionHasNoErrors();
    $send('add', 500, 2)->assertSessionHasNoErrors();
    $send('take', 300, 5)->assertSessionHasErrors('entry_date');
    $send('take', 100, 12)->assertSessionHasErrors('entry_date');
    $send('take', 100, 5)->assertSessionHasNoErrors();
    $send('take', 601, 0)->assertSessionHasErrors('amount');

    // The first 100 went out before the 500 came in.
    $this->delete("/wallet/goals/{$goal->id}/entries/" . $goal->entries()->where('amount', 100)->value('id'))->assertSessionHasErrors('entry');
    $this->delete("/wallet/goals/{$goal->id}/entries/" . $goal->entries()->where('amount', 500)->value('id'))->assertSessionHasNoErrors();
    expect(free($this->user, $account))->toBe(10000.0);
});
