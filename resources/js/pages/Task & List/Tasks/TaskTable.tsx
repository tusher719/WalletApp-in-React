import { Pencil, Trash2 } from 'lucide-react';
import { DueDate, PriorityLabel, StarButton, TaskCheck, listLook, starTask, type Task } from '../tasks';

/** On a narrow page each row becomes two lines, see tasks.css. */
export default function TaskTable({ tasks, onEdit, onDelete }: { tasks: Task[]; onEdit: (task: Task) => void; onDelete: (task: Task) => void }) {
    return <table className="task-table">
        <thead><tr>
            <th><span className="sr-only">Done</span></th><th>Title</th><th>List</th><th>Due date</th><th>Priority</th><th><span className="sr-only">Actions</span></th>
        </tr></thead>
        <tbody>
            {tasks.map((task) => <tr key={task.id} data-done={task.is_completed || undefined}>
                <td><TaskCheck task={task} /></td>
                <td>
                    <button type="button" className="task-title" title={task.title} onClick={() => onEdit(task)}>{task.title}</button>
                    {task.description && <p title={task.description}>{task.description}</p>}
                </td>
                <td><span className="task-list-name" title={task.list_title}><i style={{ background: listLook({ id: task.task_list_id, title: task.list_title ?? '' }).color }} />{task.list_title}</span></td>
                <td><DueDate task={task} /></td>
                <td><PriorityLabel value={task.priority} /></td>
                <td><div className="col-item-actions">
                    <StarButton name={task.title} starred={task.is_starred} onToggle={() => starTask(task)} />
                    <button type="button" aria-label={`Edit ${task.title}`} title="Edit" onClick={() => onEdit(task)}><Pencil aria-hidden="true" /></button>
                    <button type="button" aria-label={`Delete ${task.title}`} title="Delete" data-danger onClick={() => onDelete(task)}><Trash2 aria-hidden="true" /></button>
                </div></td>
            </tr>)}
        </tbody>
    </table>;
}
