<?php

namespace App\Http\Controllers;

use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Models\TaskList;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TaskController extends Controller
{
    private const PER_PAGE = 10;

    public function index(Request $request)
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:255',
            'filter' => 'nullable|string',
            'list' => 'nullable|integer',
        ]);
        $search = $filters['search'] ?? '';
        $status = in_array($filters['filter'] ?? '', ['pending', 'overdue', 'completed'], true) ? $filters['filter'] : 'all';

        $lists = TaskList::where('user_id', auth()->id())->orderBy('title')->get(['id', 'title']);
        $list = $lists->firstWhere('id', $filters['list'] ?? null)?->id;

        $query = $this->ownTasks()
            ->with('taskList')
            ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                ->where('title', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%")))
            ->when($list, fn ($query) => $query->where('task_list_id', $list))
            ->when($status === 'completed', fn ($query) => $query->where('is_completed', true))
            ->when($status === 'pending', fn ($query) => $query->where('is_completed', false))
            ->when($status === 'overdue', fn ($query) => $query->overdue())
            ->inOrder();

        $tasks = (clone $query)->paginate(self::PER_PAGE);
        // Deleting or completing the last task of the last page would otherwise leave an empty page.
        if ($tasks->currentPage() > $tasks->lastPage()) {
            $tasks = $query->paginate(self::PER_PAGE, page: $tasks->lastPage());
        }

        $total = $this->ownTasks()->count();
        $completed = $this->ownTasks()->where('is_completed', true)->count();

        return Inertia::render('Task & List/Tasks/Index', [
            'tasks' => TaskResource::collection($tasks),
            'stats' => [
                'total' => $total,
                'completed' => $completed,
                'pending' => $total - $completed,
                'overdue' => $this->ownTasks()->overdue()->count(),
            ],
            'lists' => $lists,
            'filters' => ['search' => $search, 'filter' => $status, 'list' => $list],
        ]);
    }

    public function store(Request $request)
    {
        Task::create($request->validate($this->rules()));

        return redirect()->back();
    }

    public function update(Request $request, Task $task)
    {
        $this->authorizeOwner($task);
        $task->update($request->validate($this->rules()));

        return redirect()->back();
    }

    /** The checkbox and the star, without the rest of the form. */
    public function mark(Request $request, Task $task)
    {
        $this->authorizeOwner($task);
        $task->update($request->validate([
            'is_completed' => 'sometimes|boolean',
            'is_starred' => 'sometimes|boolean',
        ]));

        return redirect()->back();
    }

    public function destroy(Task $task)
    {
        $this->authorizeOwner($task);
        $task->delete();

        return redirect()->back();
    }

    private function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:5000',
            'due_date' => 'nullable|date_format:Y-m-d',
            'task_list_id' => ['required', Rule::exists('task_lists', 'id')->where('user_id', auth()->id())],
            'priority' => 'sometimes|in:low,medium,high',
            'is_completed' => 'sometimes|boolean',
            'is_starred' => 'sometimes|boolean',
        ];
    }

    private function ownTasks(): Builder
    {
        return Task::whereHas('taskList', fn ($query) => $query->where('user_id', auth()->id()));
    }

    private function authorizeOwner(Task $task): void
    {
        abort_unless($task->taskList->user_id === auth()->id(), 403);
    }
}
