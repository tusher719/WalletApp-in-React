import { useDebounce } from '@/hooks/useDebounce';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, CircleAlert, CircleCheck, CircleDashed, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CollectionDropdown, WalletEmpty } from '../../wallets/WalletCollection';
import { DeleteDialog, TaskEmpty, TaskPanel, type Task } from '../tasks';
import TaskForm from './TaskForm';
import TaskTable from './TaskTable';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Tasks', href: '/tasks' }];

interface Props {
    tasks: { data: Task[]; meta: { current_page: number; last_page: number; total: number; from: number | null; to: number | null } };
    stats: { total: number; completed: number; pending: number; overdue: number };
    lists: { id: number; title: string }[];
    filters: { search: string; filter: string; list: number | null; sort: string };
}

export default function TasksIndex({ tasks, stats, lists, filters }: Props) {
    const [open, setOpen] = useState<{ kind: 'new' } | { kind: 'edit' | 'delete'; task: Task } | null>(null);
    const [search, setSearch] = useState(filters.search);
    const debounced = useDebounce(search, 350);
    const { current_page: page, last_page: pages, from, to, total } = tasks.meta;

    /** Without `page` it starts at the first one again. Defaults are left out of the address. */
    const show = (values: Partial<Props['filters']> & { page?: number }) => {
        const next = { ...filters, search: search.trim(), ...values };
        router.get('/tasks', {
            ...(next.search && { search: next.search }), ...(next.filter !== 'all' && { filter: next.filter }),
            ...(next.list && { list: next.list }), ...(next.sort && { sort: next.sort }), ...(values.page && values.page > 1 && { page: values.page }),
        }, { preserveState: true, preserveScroll: true, replace: true });
    };
    useEffect(() => {
        if (debounced.trim() !== filters.search) show({ search: debounced.trim() });
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the typing stops
    }, [debounced]);

    const add = lists.length ? () => setOpen({ kind: 'new' }) : undefined;

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Tasks" />

        <div className="task-page"><div className="task-layout">
            <TaskPanel title="Tasks" description="Manage your tasks" done={stats.completed} total={stats.total} addLabel="Add task" onAdd={add}
                stats={[{ label: 'Pending', value: stats.pending, icon: CircleDashed, tone: 'open' }, { label: 'Overdue', value: stats.overdue, icon: CircleAlert, tone: 'late' }, { label: 'Done', value: stats.completed, icon: CircleCheck, tone: 'done' }]} />

            <div className="task-main">
                {stats.total === 0 ? (add
                    ? <TaskEmpty icon="ClipboardCheck" title="Nothing to do yet" text="Add a task with a due date and a priority, and the most important ones come first." button="Add your first task" onClick={add} />
                    : <TaskEmpty icon="ListTodo" title="Start with a list" text="Every task belongs to a list, such as Shopping or Work. Make one, then add its tasks." button="Go to Task Lists" onClick={() => router.visit('/tasklists')} />
                ) : <>
                    <div className="task-filters">
                        <label className="col-search">
                            <Search aria-hidden="true" />
                            <input type="search" value={search} maxLength={255} onChange={(event) => setSearch(event.target.value)} placeholder="Search" aria-label="Search tasks" />
                        </label>
                        <CollectionDropdown label="List" prefix="List" value={String(filters.list ?? 'all')} onChange={(value) => show({ list: value === 'all' ? null : Number(value) })}
                            options={[{ value: 'all', label: 'Any' }, ...lists.map(({ id, title }) => ({ value: String(id), label: title }))]} />
                        <CollectionDropdown label="Status" prefix="Status" value={filters.filter} onChange={(filter) => show({ filter })} options={[
                            { value: 'all', label: 'Any' }, { value: 'pending', label: 'Pending' }, { value: 'overdue', label: 'Overdue' }, { value: 'completed', label: 'Done' },
                        ]} />
                    </div>

                    {tasks.data.length === 0 ? <WalletEmpty label="No tasks match these filters." />
                        : <TaskTable tasks={tasks.data} sort={filters.sort} onSort={(sort) => show({ sort })} onEdit={(task) => setOpen({ kind: 'edit', task })} onDelete={(task) => setOpen({ kind: 'delete', task })} />}

                    {pages > 1 && <nav className="task-pages" aria-label="Pages">
                        <span>{from}–{to} of {total}</span>
                        <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => show({ page: page - 1 })}><ChevronLeft aria-hidden="true" /></button>
                        <span>Page {page} of {pages}</span>
                        <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => show({ page: page + 1 })}><ChevronRight aria-hidden="true" /></button>
                    </nav>}
                </>}
            </div>
        </div></div>

        {open?.kind === 'new' && <TaskForm lists={lists} listId={filters.list} onClose={() => setOpen(null)} />}
        {open?.kind === 'edit' && <TaskForm task={open.task} lists={lists} onClose={() => setOpen(null)} />}
        {open?.kind === 'delete' && <DeleteDialog name={open.task.title} url={`/tasks/${open.task.id}`} onClose={() => setOpen(null)}>This can’t be undone.</DeleteDialog>}
    </AppLayout>;
}
