// resources/js/pages/Task & List/Tasks/TaskTable.tsx
// VERSION: 1.0 - Beautiful task table
// LAST UPDATED: 2025-01-13
import { Calendar, CheckCircle, List, Loader, Pencil, Trash2 } from 'lucide-react';
interface Task {
    id: number;
    title: string;
    description: string | null;
    is_completed: boolean;
    due_date: string | null;
    task_list_id?: number;
    taskList: {
        id: number;
        title: string;
    };
    [key: string]: any;
}
interface TaskTableProps {
    tasks: Task[];
    onEdit: (task: any) => void;
    onDelete: (task: any) => void;
}
export default function TaskTable({ tasks, onEdit, onDelete }: TaskTableProps) {
const getDaysLeft = (dueDate: string | null) => {
if (!dueDate) return null;
    const today = new Date();
    const due = new Date(dueDate);
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
};

return (
    <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white/80 shadow-sm backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80">
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800/50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                            Title
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                            Description
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                            List
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                            Due Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                            Status
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                            Actions
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                    {tasks.length > 0 ? (
                        tasks.map((task) => {
                            const daysLeft = getDaysLeft(task.due_date);

                            return (
                                <tr key={task.id} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-neutral-900 dark:text-white">{task.title}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="max-w-xs truncate text-sm text-neutral-600 dark:text-neutral-400">
                                            {task.description || 'No description'}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <List className="h-4 w-4 text-neutral-400" />
                                            <span className="text-sm text-neutral-600 dark:text-neutral-400">
                                                {task.taskList?.title || 'No list'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        {task.due_date ? (
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-neutral-400" />
                                                    <span className="text-sm text-neutral-600 dark:text-neutral-400">
                                                        {new Date(task.due_date).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })}
                                                    </span>
                                                </div>
                                                {daysLeft !== null && (
                                                    <span className={`text-xs font-medium ${
                                                        daysLeft > 0
                                                            ? 'text-green-600 dark:text-green-400'
                                                            : daysLeft === 0
                                                            ? 'text-yellow-600 dark:text-yellow-400'
                                                            : task.is_completed
                                                            ? 'text-green-600 dark:text-green-400'
                                                            : 'text-red-600 dark:text-red-400'
                                                    }`}>
                                                        {daysLeft > 0
                                                            ? `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`
                                                            : daysLeft === 0
                                                            ? 'Due today'
                                                            : task.is_completed
                                                            ? 'Completed'
                                                            : `${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? 's' : ''} overdue`
                                                        }
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="text-sm text-neutral-400">No due date</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        {task.is_completed ? (
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="h-4 w-4 text-green-500" />
                                                <span className="text-sm font-medium text-green-600 dark:text-green-400">
                                                    Completed
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Loader className="h-4 w-4 text-yellow-500" />
                                                <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
                                                    Pending
                                                </span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => onEdit(task)}
                                                className="cursor-pointer rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => onDelete(task)}
                                                className="cursor-pointer rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan={6} className="px-4 py-8 text-center text-neutral-500 dark:text-neutral-400">
                                No tasks found
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);
}
