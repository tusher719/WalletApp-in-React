<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\Budget;
use App\Models\Record;
use App\Models\WalletCat;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DashboardDemoSeeder extends Seeder
{
    // Run explicitly with DASHBOARD_DEMO_USER_ID set to the intended user ID.
    public function run(): void
    {
        $userId = (int) env('DASHBOARD_DEMO_USER_ID');
        if (!$userId || !DB::table('users')->where('id', $userId)->exists()) {
            throw new \RuntimeException('Set DASHBOARD_DEMO_USER_ID to an existing user ID.');
        }

        DB::transaction(function () use ($userId) {
            $slug = 'dashboard-demo-'.$userId;
            if (Account::where('slug', $slug)->exists()) {
                return;
            }

            $categories = [];
            foreach ([
                ['Salary', 'income', 'Wallet', '#16a34a'],
                ['Groceries', 'expense', 'ShoppingCart', '#e06b55'],
                ['Transport', 'expense', 'Car', '#2697b5'],
                ['Utilities', 'expense', 'Zap', '#d69a34'],
                ['Entertainment', 'expense', 'Film', '#9670d5'],
                ['Shopping', 'expense', 'ShoppingBag', '#d05d91'],
            ] as [$name, $type, $icon, $color]) {
                $category = WalletCat::where('user_id', $userId)->where('name', $name)->where('type', $type)->first()
                    ?? WalletCat::create(['user_id' => $userId, 'name' => $name, 'category_slug' => 'demo-'.$userId.'-'.strtolower($name),
                        'type' => $type, 'category_nature' => 'none', 'category_icon' => $icon, 'color' => $color, 'status' => 'active']);
                $categories[$name] = $category->id;
            }

            $account = Account::create(['user_id' => $userId, 'name' => 'Dashboard Demo', 'slug' => $slug,
                'account_type' => 'bank', 'amount' => 0, 'currency' => 'BDT', 'color' => '#16856b', 'icon' => 'Wallet', 'status' => 'active']);
            $entries = [
                [20, 'Salary', 48000], [19, 'Groceries', 1850], [17, 'Transport', 420],
                [15, 'Utilities', 2400], [13, 'Groceries', 1250], [11, 'Entertainment', 650],
                [9, 'Shopping', 2200], [7, 'Transport', 360], [5, 'Groceries', 1680],
                [3, 'Utilities', 900], [1, 'Transport', 280], [0, 'Groceries', 740],
            ];
            $net = 10000;
            foreach ($entries as [$daysAgo, $name, $amount]) {
                $date = now()->subDays($daysAgo)->max(now()->startOfMonth())->toDateString();
                $type = $name === 'Salary' ? 'income' : 'expense';
                Record::create(['user_id' => $userId, 'account_id' => $account->id, 'category_id' => $categories[$name],
                    'type' => $type, 'amount' => $amount, 'transaction_date' => $date, 'transaction_time' => '12:00:00',
                    'note' => 'Dashboard demo · '.$name, 'status' => 'completed']);
                $net += $type === 'income' ? $amount : -$amount;
            }
            foreach ([['Salary', 42000], ['Groceries', 3900], ['Transport', 1200], ['Utilities', 2800]] as [$name, $amount]) {
                Record::create(['user_id' => $userId, 'account_id' => $account->id, 'category_id' => $categories[$name],
                    'type' => $name === 'Salary' ? 'income' : 'expense', 'amount' => $amount,
                    'transaction_date' => now()->subMonthNoOverflow()->startOfMonth()->addDays(10)->toDateString(),
                    'transaction_time' => '12:00:00', 'note' => 'Dashboard demo · '.$name, 'status' => 'completed']);
                $net += $name === 'Salary' ? $amount : -$amount;
            }
            $account->update(['amount' => $net]);
            foreach ([['Demo groceries', 'Groceries', 5500], ['Demo transport', 'Transport', 2000], ['Demo shopping', 'Shopping', 2500]] as [$label, $name, $amount]) {
                $budget = Budget::create(['user_id' => $userId, 'name' => $label, 'amount' => $amount,
                    'period' => 'monthly', 'alert_threshold' => 80, 'status' => 'active']);
                $budget->categories()->attach($categories[$name]);
                $budget->accounts()->attach($account->id);
            }
        });
    }
}
