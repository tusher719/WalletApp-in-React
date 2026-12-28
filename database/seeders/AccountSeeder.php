<?php

namespace Database\Seeders;

use App\Models\Account;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AccountSeeder extends Seeder
{
    public function run(): void
    {
        $userId = 1; // Change this to your user ID

        $accounts = [
            [
                'name' => 'Cash Wallet',
                'account_type' => 'cash',
                'amount' => 5000.00,
                'icon' => 'Wallet',
                'color' => '#10b981',
            ],
            [
                'name' => 'DBBL Savings',
                'account_type' => 'bank',
                'amount' => 50000.00,
                'icon' => 'Building2',
                'color' => '#3b82f6',
            ],
            [
                'name' => 'bKash',
                'account_type' => 'mobile',
                'amount' => 2500.00,
                'icon' => 'Smartphone',
                'color' => '#ec4899',
            ],
            [
                'name' => 'City Credit Card',
                'account_type' => 'card',
                'amount' => 0.00,
                'icon' => 'CreditCard',
                'color' => '#f59e0b',
            ],
            [
                'name' => 'Investment Portfolio',
                'account_type' => 'investment',
                'amount' => 100000.00,
                'icon' => 'TrendingUp',
                'color' => '#8b5cf6',
            ],
        ];

        foreach ($accounts as $account) {
            Account::create([
                'user_id' => $userId,
                'name' => $account['name'],
                'slug' => Str::slug($account['name']),
                'account_type' => $account['account_type'],
                'amount' => $account['amount'],
                'currency' => 'BDT',
                'icon' => $account['icon'],
                'color' => $account['color'],
                'status' => 'active',
            ]);
        }
    }
}
