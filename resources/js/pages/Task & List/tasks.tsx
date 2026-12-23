import { formatDate } from '@/lib/preferences';
import { Checkbox } from '@/components/ui/checkbox';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { Plus, Star, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import '../../../css/tasks.css';
import { ItemIcon, plural } from '../wallets/WalletCollection';

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
    id: number;
    title: string;
    description: string | null;
    is_completed: boolean;
    is_starred: boolean;
    priority: Priority;
    /** YYYY-MM-DD */
    due_date: string | null;
    task_list_id: number;
    list_title?: string;
}

export interface TaskList {
    id: number;
    title: string;
    description: string | null;
    is_starred: boolean;
    priority: Priority;
    tasks: Task[];
}

export const PRIORITIES: { value: Priority; label: string }[] = [
    { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' },
];

/** Suggestions for a first list. A list with one of the words in its title gets the same icon and color. */
export const STARTERS = [
    { title: 'Shopping', description: 'Groceries and things for the home', icon: 'ShoppingCart', color: '#e0694f', words: /shop|grocer|bazar|market/i },
    { title: 'Bills', description: 'Electricity, internet and rent', icon: 'ReceiptText', color: '#2f9e79', words: /bill|rent|payment/i },
    { title: 'Work', description: 'Projects, meetings and deadlines', icon: 'BriefcaseBusiness', color: '#3f7fc4', words: /work|office|project|meeting/i },
    { title: 'Study', description: 'Classes, reading and exams', icon: 'BookOpen', color: '#c98a1b', words: /study|class|exam|course|book/i },
    { title: 'Health', description: 'Exercise, check-ups and medicine', icon: 'HeartPulse', color: '#cf5582', words: /health|gym|exercise|doctor|medicine/i },
    { title: 'Travel', description: 'Tickets, bookings and packing', icon: 'Plane', color: '#2592a8', words: /travel|trip|tour|flight/i },
];

/** Lists have no icon or color of their own in the database. */
export function listLook({ id, title }: { id: number; title: string }) {
    const { icon, color } = STARTERS.find(({ words }) => words.test(title)) ?? { icon: 'ListChecks', color: STARTERS[id % STARTERS.length].color };
    return { icon, color };
}

const failed = () => notify.error('That did not work', 'Please try again.');

export function PriorityLabel({ value }: { value: Priority }) {
    return <span className="task-priority" data-priority={value}>{PRIORITIES.find((item) => item.value === value)?.label}</span>;
}

/** Shows the new state at once, and goes back when saving fails. */
export function TaskCheck({ task }: { task: Task }) {
    const [next, setNext] = useState<boolean | null>(null);
    return <Checkbox className="task-check" aria-label={`${task.title} is done`} checked={next ?? task.is_completed} disabled={next !== null}
        onCheckedChange={(checked) => {
            setNext(checked === true);
            router.patch(`/tasks/${task.id}`, { is_completed: checked === true }, { preserveScroll: true, preserveState: true, onError: failed, onFinish: () => setNext(null) });
        }} />;
}

export function StarButton({ name, starred, onToggle }: { name: string; starred: boolean; onToggle: () => void }) {
    return <button type="button" className="task-star" aria-label={`Star ${name}`} title={starred ? 'Remove star' : 'Star, to keep it on top'} aria-pressed={starred} onClick={onToggle}>
        <Star aria-hidden="true" />
    </button>;
}

export const starTask = (task: Task) => router.patch(`/tasks/${task.id}`, { is_starred: !task.is_starred }, { preserveScroll: true, preserveState: true, onError: failed });
export const starList = (list: TaskList) => router.post(`/tasklists/${list.id}/toggle-star`, {}, { preserveScroll: true, preserveState: true, onError: failed });

export function DueDate({ task }: { task: Task }) {
    if (!task.due_date) return <span className="task-due">No date</span>;
    const date = dayjs(task.due_date);
    const days = date.diff(dayjs().startOf('day'), 'day');
    const state = task.is_completed ? undefined : days < 0 ? 'late' : days === 0 ? 'today' : undefined;
    const text = task.is_completed ? null : days < 0 ? `${plural(-days, 'day')} late` : days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
    return <span className="task-due" data-state={state}>
        <span>{formatDate(date)}</span>
        {text && <small>{text}</small>}
    </span>;
}

export function Progress({ done, total, label }: { done: number; total: number; label: string }) {
    const percent = total ? Math.round((done / total) * 100) : 0;
    return <div className="task-progress">
        <p><span>{done} of {total} done</span><span>{percent}%</span></p>
        <span role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></span>
    </div>;
}

/** The panel beside both pages. */
export function TaskPanel({ title, description, stats, done, total, addLabel, onAdd }: {
    title: string; description: string; stats: { label: string; value: number; icon: LucideIcon; tone: 'plain' | 'open' | 'done' | 'late' }[]; done: number; total: number; addLabel: string; onAdd?: () => void;
}) {
    const percent = total ? Math.round((done / total) * 100) : 0;
    return <aside className="task-panel">
        <div className="task-panel-title">
            <h1>{title}</h1>
            <p>{description}</p>
        </div>
        <dl>{stats.map(({ label, value, icon: Icon, tone }) => <div key={label} data-tone={value > 0 ? tone : undefined}><dt><Icon aria-hidden="true" />{label}</dt><dd>{value}</dd></div>)}</dl>
        {total > 0 && <div className="task-ring">
            <svg viewBox="0 0 36 36" role="img" aria-label={`${percent}% done`}>
                <circle cx="18" cy="18" r="15.5" pathLength="100" />
                {percent > 0 && <circle cx="18" cy="18" r="15.5" pathLength="100" strokeDasharray={`${percent} 100`} />}
                <text x="18" y="18">{percent}%</text>
            </svg>
            <p><strong>{done === total ? 'All done' : `${total - done} to go`}</strong>{done} of {total} done</p>
        </div>}
        {onAdd && <button type="button" className="col-create bg-primary hover:bg-primary/90" onClick={onAdd}><Plus className="h-4 w-4" aria-hidden="true" />{addLabel}</button>}
    </aside>;
}

/** Fills the space beside the panel while there is nothing to show. */
export function TaskEmpty({ icon, title, text, button, onClick, children }: { icon: string; title: string; text: string; button: string; onClick: () => void; children?: ReactNode }) {
    return <section className="task-empty">
        <ItemIcon icon={icon} color="#2f9e79" />
        <h2>{title}</h2>
        <p>{text}</p>
        <button type="button" className="col-create bg-primary hover:bg-primary/90" onClick={onClick}>{button}</button>
        {children}
    </section>;
}

export function DeleteDialog({ name, url, children, onClose, onDeleted = onClose }: { name: string; url: string; children: ReactNode; onClose: () => void; onDeleted?: () => void }) {
    const [processing, setProcessing] = useState(false);
    const remove = () => router.delete(url, {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(`${name} deleted`); onDeleted(); },
        onError: failed,
    });
    return <ConfirmDialog title={`Delete ${name}?`} confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={onClose}>
        <p>{children}</p>
    </ConfirmDialog>;
}
