<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\TaskList;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Resources\TaskResource;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function TasksIndex()
    {
        $query = Task::with('taskList')
            ->whereHas('taskList', function ($query) {
                $query->where('user_id', auth()->id());
            })->orderBy('created_at', 'desc');

        if (request()->has('search')) {
            $search = request('search');
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $filter = request('filter', 'all');
        if ($filter === 'completed') {
            $query->where('is_completed', true);
        } elseif ($filter === 'pending') {
            $query->where('is_completed', false);
        }

        $tasks = $query->paginate(10);
        // Fix: Calculate taskCount correctly as an integer
        $taskCount = Task::whereHas('taskList', function ($query) {
            $query->where('user_id', auth()->id());
        })->paginate(10);
        $lists = TaskList::where('user_id', auth()->id())->get();
        return Inertia::render('Task & List/Tasks/Index', [
            'tasks' => TaskResource::collection($tasks),
            'taskCount' => $taskCount, // Send the actual count
            'lists' => $lists,
            'filters' => [
                'search' => request('search', ''),
                'filter' => request('filter', 'all'),
            ],
            'flash' => [
                'success' => session('success'),
                'error' => session('error')
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function TasksStore(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'due_date' => 'nullable|date',
            'task_list_id' => 'required|exists:task_lists,id',
            'is_completed' => 'boolean',
        ]);

        Task::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'due_date' => $validated['due_date'],
            'is_completed' => $validated['is_completed'] ?? false,
            'task_list_id' => $validated['task_list_id'],
            'user_id' => auth()->user()->id,
        ]);
        return redirect()->route('tasks.index')->with('success', 'Task created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $task = Task::with('taskList')->findOrFail($id);
        if ($task->taskList->user_id !== auth()->id()) {
            return redirect()->route('tasks.index')->with('error', 'Unauthorized access to this task.');
        }

        return Inertia::render('Task & List/Tasks/Show', [
            'task' => new TaskResource($task),
            'flash' => [
                'success' => session('success'),
                'error' => session('error')
            ]
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function TasksUpdate(Request $request, Task $id)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'due_date' => 'nullable|date',
            'task_list_id' => 'required|exists:task_lists,id',
            'is_completed' => 'boolean',
    ]);

    $id->update($validated);

    return redirect()->route('tasks.index')->with('success', 'Task updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function TasksDestroy(string $id)
    {
        $task = Task::findOrFail($id);
        $task->delete();
        return redirect()->route('tasks.index')->with('success', 'Task deleted successfully!');
    }
}
