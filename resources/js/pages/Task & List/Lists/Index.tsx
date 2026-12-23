import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { CircleCheck, CircleDashed, ListChecks, Plus } from 'lucide-react';
import { useState } from 'react';
import Masonry from 'react-masonry-css';
import { ItemIcon, plural } from '../../wallets/WalletCollection';
import TaskForm from '../Tasks/TaskForm';
import { DeleteDialog, STARTERS, TaskEmpty, TaskPanel, type TaskList } from '../tasks';
import ListCard from './ListCard';
import ListDetails from './ListDetails';
import ListForm from './ListForm';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Task Lists', href: '/tasklists' }];

/** With fewer lists than this, the page still suggests some. */
const FEW = 4;

/** `from` is true when it was opened from the details, which come back afterwards. */
type Open = { kind: 'new'; start?: (typeof STARTERS)[number] } | { kind: 'view'; id: number } | { kind: 'edit' | 'delete' | 'task'; id: number; from?: boolean };

export default function ListsIndex({ lists }: { lists: TaskList[] }) {
    const [open, setOpen] = useState<Open | null>(null);
    // Looked up each time, so that the details follow a task being checked.
    const list = open && 'id' in open ? lists.find((item) => item.id === open.id) : undefined;
    const close = () => setOpen(open && 'from' in open && open.from ? { kind: 'view', id: open.id } : null);

    const tasks = lists.flatMap((item) => item.tasks);
    const done = tasks.filter((task) => task.is_completed).length;
    const ideas = STARTERS.filter(({ words }) => !lists.some((item) => words.test(item.title))).slice(0, lists.length ? 3 : undefined);
    const starters = <ul className="task-starters">
        {ideas.map((start) => <li key={start.title}><button type="button" onClick={() => setOpen({ kind: 'new', start })}>
            <ItemIcon icon={start.icon} color={start.color} />
            <span><strong>{start.title}</strong>{start.description}</span>
            <Plus aria-hidden="true" />
        </button></li>)}
    </ul>;
    const add = () => setOpen({ kind: 'new' });

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Task Lists" />

        <div className="task-page"><div className="task-layout">
            <TaskPanel title="Task Lists" description="Organize your tasks" done={done} total={tasks.length} addLabel="Add list" onAdd={add}
                stats={[{ label: 'Lists', value: lists.length, icon: ListChecks, tone: 'plain' }, { label: 'Pending', value: tasks.length - done, icon: CircleDashed, tone: 'open' }, { label: 'Done', value: done, icon: CircleCheck, tone: 'done' }]} />

            <div className="task-main">
                {lists.length === 0 ? <TaskEmpty icon="ListTodo" title="Make your first list" text="A list keeps tasks that belong together. Start with an empty one, or pick an idea below." button="New empty list" onClick={add}>
                    {starters}
                </TaskEmpty>
                    : <><Masonry breakpointCols={{ default: 3, 1500: 2, 700: 1 }} className="list-columns" columnClassName="">
                        {lists.map((item) => <ListCard key={item.id} list={item} onView={() => setOpen({ kind: 'view', id: item.id })} onAddTask={() => setOpen({ kind: 'task', id: item.id })}
                            onEdit={() => setOpen({ kind: 'edit', id: item.id })} onDelete={() => setOpen({ kind: 'delete', id: item.id })} />)}
                    </Masonry>
                    {lists.length < FEW && ideas.length > 0 && <section className="task-ideas"><h2>More ideas</h2>{starters}</section>}
                </>}
            </div>
        </div></div>

        {open?.kind === 'new' && <ListForm start={open.start} onClose={close} />}
        {list && open?.kind === 'view' && <ListDetails list={list} onClose={close} onAddTask={() => setOpen({ kind: 'task', id: list.id, from: true })}
            onEdit={() => setOpen({ kind: 'edit', id: list.id, from: true })} onDelete={() => setOpen({ kind: 'delete', id: list.id, from: true })} />}
        {list && open?.kind === 'edit' && <ListForm list={list} onClose={close} />}
        {list && open?.kind === 'task' && <TaskForm lists={lists} listId={list.id} onClose={close} />}
        {list && open?.kind === 'delete' && <DeleteDialog name={list.title} url={`/tasklists/${list.id}`} onClose={close} onDeleted={() => setOpen(null)}>
            {list.tasks.length ? `Its ${plural(list.tasks.length, 'task')} will be deleted too. ` : 'The list is empty. '}This can’t be undone.
        </DeleteDialog>}
    </AppLayout>;
}
