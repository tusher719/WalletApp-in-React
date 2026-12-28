import { formatDate } from '@/lib/preferences';
import { Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import { TaskCheck, listLook, type Task } from '../../Task & List/tasks';
import { plural } from '../WalletCollection';

export interface TodayTasks {
    /** Open tasks that are late, and everything due today. At most six. */
    tasks: Task[];
    late: number;
    /** Due today and still open. */
    today: number;
    /** The first open task after today. */
    next: Task | null;
}

export default function TodayTasksPanel({ data: { tasks, late, today, next } }: { data: TodayTasks }) {
    const more = late + today - tasks.filter((task) => !task.is_completed).length;
    const summary = [late > 0 && `${late} late`, today > 0 && `${today} for today`].filter(Boolean).join(', ') || (tasks.length > 0 && 'All done for today');
    return (
        <section className="dash-panel dash-tasks">
            <header className="dash-head">
                <h2>Today&rsquo;s tasks {summary && <small>{summary}</small>}</h2>
                <Link href="/tasks">{more > 0 ? `See ${more} more` : 'All tasks'}</Link>
            </header>

            {tasks.length > 0 ? (
                <ul>
                    {tasks.map((task) => {
                        const days = dayjs().startOf('day').diff(dayjs(task.due_date), 'day');
                        return (
                            <li key={task.id} data-done={task.is_completed || undefined}>
                                <label>
                                    <TaskCheck task={task} />
                                    <span className="dash-row-name" title={task.title}>
                                        <span>{task.title}</span>
                                        <small>
                                            <i style={{ background: listLook({ id: task.task_list_id, title: task.list_title ?? '' }).color }} />
                                            {task.list_title}
                                        </small>
                                    </span>
                                    <span className="dash-task-due" data-late={days > 0 || undefined}>{days > 0 ? `${plural(days, 'day')} late` : 'Today'}</span>
                                </label>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p>
                    Nothing is due today.
                    {next && <> Next is <strong>{next.title}</strong>, {formatDate(next.due_date)}.</>}
                </p>
            )}
        </section>
    );
}
