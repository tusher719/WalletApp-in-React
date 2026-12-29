<?php

use App\Models\Account;
use App\Models\Budget;
use App\Models\Record;
use App\Models\SupportMessage;
use App\Models\User;
use App\Models\WalletCat;

function notices($test, User $user): array
{
    return $test->actingAs($user)->get('/settings/appearance')->assertOk()->viewData('page')['props']['notices'];
}

test('a message from Help is saved, and only the owner reads it', function () {
    $owner = User::factory()->create();
    $user = User::factory()->create();

    $this->actingAs($user)->post('/messages', ['message' => 'The date is wrong'])->assertRedirect();
    $this->post('/messages', ['message' => ''])->assertSessionHasErrors('message');
    expect(SupportMessage::sole())->user_id->toBe($user->id)->message->toBe('The date is wrong');

    $this->get('/messages')->assertForbidden();
    $this->delete('/messages/' . SupportMessage::sole()->id)->assertForbidden();
    expect(notices($this, $user)['messages'])->toBeNull()
        ->and(notices($this, $owner)['messages'])->toBe(1);

    $list = $this->actingAs($owner)->get('/messages')->assertOk()->viewData('page')['props']['messages']['data'];
    expect($list)->toHaveCount(1)->and($list[0])->toMatchArray(['email' => $user->email, 'message' => 'The date is wrong', 'unread' => true])
        ->and(notices($this, $owner)['messages'])->toBe(0);

    $this->delete('/messages/' . SupportMessage::sole()->id)->assertRedirect();
    expect(SupportMessage::count())->toBe(0);
});

test('a budget tells when it is close to its limit, then over it, and stops when the money is back', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();
    $account = Account::create(['user_id' => $user->id, 'name' => 'Cash', 'slug' => 'cash', 'amount' => 9000, 'account_type' => 'cash', 'currency' => 'BDT', 'status' => 'active']);
    $category = WalletCat::create(['user_id' => $user->id, 'name' => 'Food', 'category_slug' => 'food', 'category_nature' => 'must', 'type' => 'expense', 'category_icon' => 'Tag', 'color' => '#222222', 'status' => 'active']);
    Budget::create(['user_id' => $user->id, 'name' => 'Food', 'amount' => 1000, 'period' => 'monthly', 'risk_alert' => true, 'overspent_alert' => true, 'alert_threshold' => 80, 'status' => 'active']);
    $spend = fn (int $amount) => $this->actingAs($user)->post('/wallet/records', [
        'type' => 'expense', 'account_id' => $account->id, 'category_id' => $category->id, 'amount' => $amount,
        'transaction_date' => today()->toDateString(), 'transaction_time' => '00:00', 'status' => 'completed',
    ])->assertSessionHasNoErrors();

    $spend(500);
    expect(notices($this, $user)['budgets'])->toBe([]);

    $spend(350);
    expect(notices($this, $user)['budgets'][0])->toMatchArray(['name' => 'Food', 'state' => 'near', 'spent' => 850.0, 'unread' => true])
        ->and(notices($this, $other)['budgets'])->toBe([]);

    $this->actingAs($user)->post('/notices/read')->assertRedirect();
    expect(notices($this, $user)['budgets'][0]['unread'])->toBeFalse();

    $spend(50);
    expect(notices($this, $user)['budgets'][0])->toMatchArray(['state' => 'near', 'unread' => false]);

    $spend(200);
    expect(notices($this, $user)['budgets'][0])->toMatchArray(['state' => 'over', 'spent' => 1100.0, 'unread' => true]);

    foreach (Record::where('user_id', $user->id)->get() as $record) {
        $this->actingAs($user)->delete("/wallet/records/{$record->id}");
    }
    expect(notices($this, $user)['budgets'])->toBe([]);
});
