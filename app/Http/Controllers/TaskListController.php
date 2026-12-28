<?php

namespace App\Http\Controllers;

use App\Http\Resources\TaskResource;
use App\Models\TaskList;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaskListController extends Controller
{
    public function index(Request $request)
    {
        $lists = TaskList::where('user_id', auth()->id())
            ->with(['tasks' => fn ($query) => $query->inOrder()])
            ->orderByDesc('is_starred')
            ->orderByRaw("CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END")
            ->latest()
            ->latest('id')
            ->get();

        return Inertia::render('Task & List/Lists/Index', [
            'lists' => $lists->map(fn (TaskList $list) => [
                'id' => $list->id,
                'title' => $list->title,
                'description' => $list->description,
                'is_starred' => $list->is_starred,
                'priority' => $list->priority,
                'tasks' => $list->tasks->map(fn ($task) => (new TaskResource($task))->resolve($request)),
            ]),
        ]);
    }

    public function store(Request $request)
    {
        TaskList::create([...$request->validate($this->rules()), 'user_id' => auth()->id()]);

        return redirect()->back();
    }

    public function update(Request $request, TaskList $tasklist)
    {
        $this->authorizeOwner($tasklist);
        $tasklist->update($request->validate($this->rules()));

        return redirect()->back();
    }

    public function toggleStar(TaskList $tasklist)
    {
        $this->authorizeOwner($tasklist);
        $tasklist->update(['is_starred' => ! $tasklist->is_starred]);

        return redirect()->back();
    }

    /** The tasks of the list are deleted with it, by the foreign key. */
    public function destroy(TaskList $tasklist)
    {
        $this->authorizeOwner($tasklist);
        $tasklist->delete();

        return redirect()->back();
    }

    private function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:5000',
            'priority' => 'sometimes|in:low,medium,high',
            'is_starred' => 'sometimes|boolean',
        ];
    }

    private function authorizeOwner(TaskList $list): void
    {
        abort_unless($list->user_id === auth()->id(), 403);
    }
}
