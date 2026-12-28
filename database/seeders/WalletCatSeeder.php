<?php

namespace Database\Seeders;

use App\Models\WalletCat;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class WalletCatSeeder extends Seeder
{
    public function run(): void
    {
        $userId = 1; // Change this to your user ID

        $categories = [
            // INCOME Categories
            [
                'name' => 'Salary',
                'type' => 'income',
                'category_nature' => 'none',
                'category_icon' => 'Briefcase',
                'color' => '#10b981',
            ],
            [
                'name' => 'Freelance',
                'type' => 'income',
                'category_nature' => 'none',
                'category_icon' => 'Laptop',
                'color' => '#3b82f6',
            ],
            [
                'name' => 'Investment',
                'type' => 'income',
                'category_nature' => 'none',
                'category_icon' => 'TrendingUp',
                'color' => '#8b5cf6',
            ],
            [
                'name' => 'Business',
                'type' => 'income',
                'category_nature' => 'none',
                'category_icon' => 'Store',
                'color' => '#f59e0b',
            ],

            // EXPENSE Categories - NEEDS
            [
                'name' => 'Food & Groceries',
                'type' => 'expense',
                'category_nature' => 'need',
                'category_icon' => 'ShoppingCart',
                'color' => '#ef4444',
            ],
            [
                'name' => 'Transportation',
                'type' => 'expense',
                'category_nature' => 'need',
                'category_icon' => 'Car',
                'color' => '#06b6d4',
            ],
            [
                'name' => 'Healthcare',
                'type' => 'expense',
                'category_nature' => 'need',
                'category_icon' => 'Heart',
                'color' => '#ec4899',
            ],
            [
                'name' => 'Utilities',
                'type' => 'expense',
                'category_nature' => 'must',
                'category_icon' => 'Zap',
                'color' => '#f97316',
            ],
            [
                'name' => 'Rent',
                'type' => 'expense',
                'category_nature' => 'must',
                'category_icon' => 'Home',
                'color' => '#84cc16',
            ],

            // EXPENSE Categories - WANTS
            [
                'name' => 'Entertainment',
                'type' => 'expense',
                'category_nature' => 'want',
                'category_icon' => 'Film',
                'color' => '#a855f7',
            ],
            [
                'name' => 'Shopping',
                'type' => 'expense',
                'category_nature' => 'want',
                'category_icon' => 'ShoppingBag',
                'color' => '#ec4899',
            ],
            [
                'name' => 'Travel',
                'type' => 'expense',
                'category_nature' => 'want',
                'category_icon' => 'Plane',
                'color' => '#14b8a6',
            ],
            [
                'name' => 'Education',
                'type' => 'expense',
                'category_nature' => 'need',
                'category_icon' => 'BookOpen',
                'color' => '#3b82f6',
            ],
        ];

        foreach ($categories as $category) {
            WalletCat::create([
                'user_id' => $userId,
                'name' => $category['name'],
                'category_slug' => Str::slug($category['name']),
                'type' => $category['type'],
                'category_nature' => $category['category_nature'],
                'category_icon' => $category['category_icon'],
                'color' => $category['color'],
                'status' => 'active',
            ]);
        }
    }
}
