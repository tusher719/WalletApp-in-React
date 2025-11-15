<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Make sure you have a user first
        // You can create one manually or add UserSeeder here

        $this->call([
            WalletCatSeeder::class,
            WalletSubCatSeeder::class,
            AccountSeeder::class,
            TagSeeder::class,
        ]);
    }
}
