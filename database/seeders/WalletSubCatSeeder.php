<?php

namespace Database\Seeders;

use App\Models\WalletCat;
use App\Models\WalletSubCat;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class WalletSubCatSeeder extends Seeder
{
    public function run(): void
    {
        $userId = 1; // Change this to your user ID

        $subcategories = [
            // Food & Groceries subcategories
            'Food & Groceries' => [
                ['name' => 'Restaurants', 'nature' => 'want', 'icon' => 'UtensilsCrossed', 'color' => '#ef4444'],
                ['name' => 'Groceries', 'nature' => 'need', 'icon' => 'ShoppingBasket', 'color' => '#f97316'],
                ['name' => 'Fast Food', 'nature' => 'want', 'icon' => 'Pizza', 'color' => '#f59e0b'],
                ['name' => 'Coffee & Tea', 'nature' => 'want', 'icon' => 'Coffee', 'color' => '#84cc16'],
            ],

            // Transportation subcategories
            'Transportation' => [
                ['name' => 'Fuel', 'nature' => 'need', 'icon' => 'Fuel', 'color' => '#06b6d4'],
                ['name' => 'Public Transport', 'nature' => 'need', 'icon' => 'Bus', 'color' => '#0ea5e9'],
                ['name' => 'Taxi/Ride Share', 'nature' => 'want', 'icon' => 'Car', 'color' => '#3b82f6'],
                ['name' => 'Vehicle Maintenance', 'nature' => 'need', 'icon' => 'Wrench', 'color' => '#6366f1'],
            ],

            // Healthcare subcategories
            'Healthcare' => [
                ['name' => 'Doctor Visits', 'nature' => 'need', 'icon' => 'Stethoscope', 'color' => '#ec4899'],
                ['name' => 'Medicines', 'nature' => 'need', 'icon' => 'Pill', 'color' => '#d946ef'],
                ['name' => 'Health Insurance', 'nature' => 'must', 'icon' => 'Shield', 'color' => '#c026d3'],
                ['name' => 'Gym/Fitness', 'nature' => 'want', 'icon' => 'Dumbbell', 'color' => '#a21caf'],
            ],

            // Entertainment subcategories
            'Entertainment' => [
                ['name' => 'Movies', 'nature' => 'want', 'icon' => 'Film', 'color' => '#a855f7'],
                ['name' => 'Gaming', 'nature' => 'want', 'icon' => 'Gamepad2', 'color' => '#9333ea'],
                ['name' => 'Streaming Services', 'nature' => 'want', 'icon' => 'Tv', 'color' => '#7c3aed'],
                ['name' => 'Events & Concerts', 'nature' => 'want', 'icon' => 'Ticket', 'color' => '#6d28d9'],
            ],

            // Utilities subcategories
            'Utilities' => [
                ['name' => 'Electricity', 'nature' => 'must', 'icon' => 'Zap', 'color' => '#f97316'],
                ['name' => 'Water', 'nature' => 'must', 'icon' => 'Droplet', 'color' => '#06b6d4'],
                ['name' => 'Internet', 'nature' => 'must', 'icon' => 'Wifi', 'color' => '#3b82f6'],
                ['name' => 'Phone Bill', 'nature' => 'must', 'icon' => 'Phone', 'color' => '#8b5cf6'],
            ],

            // Shopping subcategories
            'Shopping' => [
                ['name' => 'Clothing', 'nature' => 'want', 'icon' => 'Shirt', 'color' => '#ec4899'],
                ['name' => 'Electronics', 'nature' => 'want', 'icon' => 'Smartphone', 'color' => '#d946ef'],
                ['name' => 'Home & Garden', 'nature' => 'want', 'icon' => 'Home', 'color' => '#c026d3'],
                ['name' => 'Gifts', 'nature' => 'want', 'icon' => 'Gift', 'color' => '#a21caf'],
            ],

            // Education subcategories
            'Education' => [
                ['name' => 'Tuition', 'nature' => 'need', 'icon' => 'GraduationCap', 'color' => '#3b82f6'],
                ['name' => 'Books & Supplies', 'nature' => 'need', 'icon' => 'BookOpen', 'color' => '#2563eb'],
                ['name' => 'Online Courses', 'nature' => 'want', 'icon' => 'MonitorPlay', 'color' => '#1d4ed8'],
            ],
        ];

        foreach ($subcategories as $categoryName => $subs) {
            $category = WalletCat::where('name', $categoryName)->first();

            if ($category) {
                foreach ($subs as $sub) {
                    WalletSubCat::create([
                        'category_id' => $category->id,
                        'user_id' => $userId,
                        'name' => $sub['name'],
                        'subcat_slug' => Str::slug($categoryName . '-' . $sub['name']),
                        'nature' => $sub['nature'],
                        'subcat_icon' => $sub['icon'],
                        'color' => $sub['color'],
                        'status' => 'active',
                    ]);
                }
            }
        }
    }
}
