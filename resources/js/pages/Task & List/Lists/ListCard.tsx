import { Pencil, Trash2 } from 'lucide-react';
import { ItemIcon, plural } from '../../wallets/WalletCollection';
import { PriorityLabel, Progress, StarButton, TaskCheck, listLook, starList, type TaskList } from '../tasks';

const SHOWN = 3;

/** The title opens the details, and its click area covers the whole card. */
export default function ListCard({ list, onView, onAddTask, onEdit, onDelete }: {
    list: TaskList; onView: () => void; onAddTask: () => void; onEdit: () => void; onDelete: () => void;
}) {
    const { title, description, tasks, priority } = list;
    const more = tasks.length - SHOWN;
    return <article className="col-item list-card">
        <div className="col-item-main">
            <ItemIcon {...listLook(list)} />
            <div className="col-item-text">
                <div className="col-item-name"><button type="button" onClick={onView} title={title}>{title}</button></div>
                <p>{tasks.length ? plural(tasks.length, 'task') : 'No tasks yet'}{priority !== 'medium' && <>, <PriorityLabel value={priority} /> priority</>}</p>
            </div>
            <div className="col-item-actions">
                <StarButton name={title} starred={list.is_starred} onToggle={() => starList(list)} />
                <button type="button" aria-label={`Edit ${title}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${title}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </div>
        {description && <p className="list-card-text">{description}</p>}

        {tasks.length > 0 ? <>
            <Progress done={tasks.filter((task) => task.is_completed).length} total={tasks.length} label={`${title} done`} />
            <ul className="list-card-tasks">
                {tasks.slice(0, SHOWN).map((task) => <li key={task.id} data-done={task.is_completed || undefined}>
                    <label><TaskCheck task={task} /><span title={task.title}>{task.title}</span></label>
                </li>)}
            </ul>
            <button type="button" className="list-card-button" onClick={onView}>{more > 0 ? `View details, ${more} more` : 'View details'}</button>
        </> : <button type="button" className="list-card-button" onClick={onAddTask}>Add the first task</button>}
    </article>;
}
