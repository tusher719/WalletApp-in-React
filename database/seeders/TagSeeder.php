<?php

namespace Database\Seeders;

use App\Models\Tag;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TagSeeder extends Seeder
{
    public function run(): void
    {
        $userId = 1; // Change this to your user ID

        $tags = [
            ['name' => 'Work', 'icon' => 'Briefcase', 'color' => '#3b82f6'],
            ['name' => 'Personal', 'icon' => 'User', 'color' => '#10b981'],
            ['name' => 'Family', 'icon' => 'Users', 'color' => '#ec4899'],
            ['name' => 'Emergency', 'icon' => 'AlertCircle', 'color' => '#ef4444'],
            ['name' => 'Investment', 'icon' => 'TrendingUp', 'color' => '#8b5cf6'],
            ['name' => 'Savings', 'icon' => 'PiggyBank', 'color' => '#f59e0b'],
            ['name' => 'Vacation', 'icon' => 'Plane', 'color' => '#14b8a6'],
            ['name' => 'Project', 'icon' => 'FolderKanban', 'color' => '#6366f1'],
        ];

        foreach ($tags as $tag) {
            Tag::create([
                'user_id' => $userId,
                'name' => $tag['name'],
                'slug' => Str::slug($tag['name'] . '-' . $userId),
                'icon' => $tag['icon'],
                'color' => $tag['color'],
                'status' => 'active',
            ]);
        }
    }
}
