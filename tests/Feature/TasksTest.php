<?php

use App\Models\Task;
use App\Models\TaskList;
use App\Models\User;

test('tasks can be sorted, and an unknown order is ignored', function () {
    $user = User::factory()->create();
    foreach (['Work' => ['Bake', 'low', 3], 'Home' => ['Clean', 'high', 1], 'Shop' => ['Answer', 'medium', 2]] as $list => [$title, $priority, $days]) {
        Task::create(['title' => $title, 'priority' => $priority, 'due_date' => today()->addDays($days), 'is_completed' => false, 'task_list_id' => TaskList::create(['title' => $list, 'user_id' => $user->id])->id]);
    }
    $titles = fn (string $sort) => collect($this->actingAs($user)->get("/tasks?sort={$sort}")->assertOk()->viewData('page')['props']['tasks']['data'])->pluck('title')->all();

    expect($titles('title'))->toBe(['Answer', 'Bake', 'Clean'])
        ->and($titles('-title'))->toBe(['Clean', 'Bake', 'Answer'])
        ->and($titles('list'))->toBe(['Clean', 'Answer', 'Bake'])
        ->and($titles('-due'))->toBe(['Bake', 'Answer', 'Clean'])
        ->and($titles('priority'))->toBe(['Bake', 'Answer', 'Clean'])
        ->and($titles('password'))->toBe($titles(''));
});
