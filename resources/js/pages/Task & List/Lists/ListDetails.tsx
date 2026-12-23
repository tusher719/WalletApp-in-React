import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Link } from '@inertiajs/react';
import { ArrowRight, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ItemIcon } from '../../wallets/WalletCollection';
import { DueDate, PriorityLabel, Progress, TaskCheck, listLook, type TaskList } from '../tasks';

export default function ListDetails({ list, onAddTask, onEdit, onDelete, onClose }: {
    list: TaskList; onAddTask: () => void; onEdit: () => void; onDelete: () => void; onClose: () => void;
}) {
    const { title, description, tasks } = list;
    return <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent showCloseButton={false} className="col-details list-details">
            <header>
                <ItemIcon {...listLook(list)} />
                <div>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description || 'No description'}</DialogDescription>
                </div>
                <button type="button" className="col-details-close" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
            </header>
            <div className="col-details-body">
                {tasks.length > 0 ? <>
                    <Progress done={tasks.filter((task) => task.is_completed).length} total={tasks.length} label={`${title} done`} />
                    <ul className="list-details-tasks">
                        {tasks.map((task) => <li key={task.id} data-done={task.is_completed || undefined}>
                            <TaskCheck task={task} />
                            <div>
                                <strong>{task.title}</strong>
                                {task.description && <p>{task.description}</p>}
                                {(task.due_date || task.priority !== 'medium') && <p className="list-details-meta">
                                    {task.due_date && <DueDate task={task} />}
                                    {task.priority !== 'medium' && <PriorityLabel value={task.priority} />}
                                </p>}
                            </div>
                        </li>)}
                    </ul>
                </> : <p className="list-details-empty">No tasks on this list yet.</p>}
            </div>
            <footer>
                {tasks.length > 0 && <Link href={`/tasks?list=${list.id}`}>Open in Tasks<ArrowRight aria-hidden="true" /></Link>}
                <button type="button" data-danger onClick={onDelete}><Trash2 aria-hidden="true" />Delete</button>
                <button type="button" onClick={onEdit}><Pencil aria-hidden="true" />Edit</button>
                <button type="button" data-primary onClick={onAddTask}><Plus aria-hidden="true" />Add task</button>
            </footer>
        </DialogContent>
    </Dialog>;
}
