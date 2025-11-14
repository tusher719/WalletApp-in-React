<?php
// app/Http/Controllers/TaskListController.php

namespace App\Http\Controllers;

use App\Models\TaskList;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaskListController extends Controller
{
    /**
     * Display a listing of task lists
     */
    public function index()
    {
        $lists = TaskList::where('user_id', auth()->id())
            ->with(['tasks' => function ($query) {
                $query->select('id', 'title', 'description', 'is_completed', 'is_starred', 'priority', 'task_list_id')
                    ->orderByRaw("CASE
                        WHEN is_starred = 1 THEN 0
                        ELSE 1
                    END")
                    ->orderByRaw("CASE
                        WHEN priority = 'high' THEN 0
                        WHEN priority = 'medium' THEN 1
                        WHEN priority = 'low' THEN 2
                    END")
                    ->orderBy('created_at', 'desc');
            }])
            ->withCount('tasks')
            ->orderBy('is_starred', 'desc')
            ->orderByRaw("CASE
                WHEN priority = 'high' THEN 0
                WHEN priority = 'medium' THEN 1
                WHEN priority = 'low' THEN 2
            END")
            ->latest()
            ->get();

        $transformedLists = $lists->map(function ($list) {
            return [
                'id' => $list->id,
                'title' => $list->title,
                'description' => $list->description,
                'is_starred' => $list->is_starred,
                'priority' => $list->priority,
                'tasks_count' => $list->tasks_count,
                'tasks' => $list->tasks->map(function ($task) {
                    return [
                        'id' => $task->id,
                        'title' => $task->title,
                        'description' => $task->description,
                        'is_completed' => (bool) $task->is_completed,
                        'is_starred' => (bool) $task->is_starred,
                        'priority' => $task->priority,
                    ];
                })->values()->toArray(),
            ];
        })->values()->toArray();

        return Inertia::render('Task & List/Lists/Index', [
            'lists' => $transformedLists,
            'flash' => [
                'success' => session('success'),
                'error' => session('error')
            ]
        ]);
    }

    /**
     * Store a newly created task list
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high',
            'is_starred' => 'nullable|boolean',
        ]);

        TaskList::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'priority' => $validated['priority'] ?? 'medium',
            'is_starred' => $validated['is_starred'] ?? false,
            'user_id' => auth()->id(),
        ]);

        return redirect()->back()->with('success', 'List created successfully');
    }

    /**
     * Update the specified task list
     */
    public function update(Request $request, TaskList $tasklist)
    {
        if ($tasklist->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action');
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|in:low,medium,high',
            'is_starred' => 'nullable|boolean',
        ]);

        $tasklist->update($validated);

        return redirect()->back()->with('success', 'List updated successfully');
    }

    /**
     * Toggle star status
     */
    public function toggleStar(TaskList $tasklist)
    {
        if ($tasklist->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action');
        }

        $tasklist->update([
            'is_starred' => !$tasklist->is_starred
        ]);

        return redirect()->back()->with('success', $tasklist->is_starred ? 'List starred' : 'List unstarred');
    }

    /**
     * Remove the specified task list
     */
    public function destroy(TaskList $tasklist)
    {
        if ($tasklist->user_id !== auth()->id()) {
            abort(403, 'Unauthorized action');
        }

        $tasklist->delete();

        return redirect()->back()->with('success', 'List deleted successfully');
    }
}
