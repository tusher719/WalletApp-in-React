<?php
// app/Http/Controllers/TaskController.php
namespace App\Http\Controllers;
use App\Models\Task;
use App\Models\TaskList;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Resources\TaskResource;
class TaskController extends Controller
{
/**
* Display a listing of tasks
*/
public function index()
{
// ✅ Removed 'tags' from with()
$query = Task::with(['taskList'])
->whereHas('taskList', function ($query) {
$query->where('user_id', auth()->id());
})
->orderBy('is_starred', 'desc')
->orderByRaw("CASE
WHEN priority = 'high' THEN 0
WHEN priority = 'medium' THEN 1
WHEN priority = 'low' THEN 2
END")
->orderBy('created_at', 'desc');
    // Search filter
    if (request()->has('search') && request('search')) {
        $search = request('search');
        $query->where(function($q) use ($search) {
            $q->where('title', 'like', "%{$search}%")
              ->orWhere('description', 'like', "%{$search}%");
        });
    }

    // Completion filter
    $filter = request('filter', 'all');
    if ($filter === 'completed') {
        $query->where('is_completed', true);
    } elseif ($filter === 'pending') {
        $query->where('is_completed', false);
    }

    $tasks = $query->paginate(10);

    // Get task count for stats
    $taskCount = Task::whereHas('taskList', function ($query) {
        $query->where('user_id', auth()->id());
    })->get();

    $lists = TaskList::where('user_id', auth()->id())->get();

    return Inertia::render('Task & List/Tasks/Index', [
        'tasks' => TaskResource::collection($tasks),
        'taskCount' => [
            'data' => $taskCount,
            'total' => $taskCount->count(),
        ],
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
 * Store a newly created task
 */
public function store(Request $request)
{
    $validated = $request->validate([
        'title' => 'required|string|max:255',
        'description' => 'nullable|string',
        'due_date' => 'nullable|date',
        'task_list_id' => 'required|exists:task_lists,id',
        'is_completed' => 'nullable|boolean',
        'priority' => 'nullable|in:low,medium,high',
        'is_starred' => 'nullable|boolean',
    ]);

    // Verify task list belongs to user
    $taskList = TaskList::findOrFail($validated['task_list_id']);
    if ($taskList->user_id !== auth()->id()) {
        abort(403, 'Unauthorized action');
    }

    Task::create([
        'title' => $validated['title'],
        'description' => $validated['description'],
        'due_date' => $validated['due_date'],
        'is_completed' => $validated['is_completed'] ?? false,
        'task_list_id' => $validated['task_list_id'],
        'priority' => $validated['priority'] ?? 'medium',
        'is_starred' => $validated['is_starred'] ?? false,
    ]);

    return redirect()->back()->with('success', 'Task created successfully');
}

/**
 * Update the specified task
 */
public function update(Request $request, Task $task)
{
    // Verify ownership
    if ($task->taskList->user_id !== auth()->id()) {
        abort(403, 'Unauthorized action');
    }

    $validated = $request->validate([
        'title' => 'required|string|max:255',
        'description' => 'nullable|string',
        'due_date' => 'nullable|date',
        'task_list_id' => 'required|exists:task_lists,id',
        'is_completed' => 'nullable|boolean',
        'priority' => 'nullable|in:low,medium,high',
        'is_starred' => 'nullable|boolean',
    ]);

    // Verify new task list belongs to user
    $taskList = TaskList::findOrFail($validated['task_list_id']);
    if ($taskList->user_id !== auth()->id()) {
        abort(403, 'Unauthorized action');
    }

    $task->update($validated);

    return redirect()->back()->with('success', 'Task updated successfully');
}

/**
 * Remove the specified task
 */
public function destroy(Task $task)
{
    // Verify ownership
    if ($task->taskList->user_id !== auth()->id()) {
        abort(403, 'Unauthorized action');
    }

    $task->delete();

    return redirect()->back()->with('success', 'Task deleted successfully');
}
}
