import { ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { DueDate, PriorityLabel, StarButton, TaskCheck, listLook, starTask, type Task } from '../tasks';

/** Goes from A to Z, to Z to A, and back to the usual order. A minus means the last ones first. */
function SortHead({ name, column, sort, onSort }: { name: string; column: string; sort: string; onSort: (sort: string) => void }) {
    const order = sort === column ? 'ascending' : sort === `-${column}` ? 'descending' : undefined;
    return <th aria-sort={order}>
        <button type="button" className="ui-sort" onClick={() => onSort(!order ? column : order === 'ascending' ? `-${column}` : '')}>{name}<ArrowUp aria-hidden="true" /></button>
    </th>;
}

/** On a narrow page each row becomes two lines, see tasks.css. */
export default function TaskTable({ tasks, sort, onSort, onEdit, onDelete }: { tasks: Task[]; sort: string; onSort: (sort: string) => void; onEdit: (task: Task) => void; onDelete: (task: Task) => void }) {
    return <table className="task-table ui-table">
        <thead><tr>
            <th><span className="sr-only">Done</span></th>{[['title', 'Title'], ['list', 'List'], ['due', 'Due date'], ['priority', 'Priority']].map(([column, name]) => <SortHead key={column} column={column} name={name} sort={sort} onSort={onSort} />)}<th><span className="sr-only">Actions</span></th>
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
