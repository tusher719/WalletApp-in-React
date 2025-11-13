// resources/js/pages/Task & List/Lists/ListShowModal.tsx
// VERSION: 1.1 - Fixed created_at optional
// LAST UPDATED: 2025-01-13

import { CheckCircle2, Eye, OctagonX, X } from 'lucide-react';

interface Task {
    id: number;
    title: string;
    description: string;
    is_completed: boolean;
}

interface List {
    id: number;
    title: string;
    description: string | null;
    tasks_count?: number;
    tasks: Task[];
    created_at?: string; // ✅ Made optional
}

interface ListShowModalProps {
    list: List | null;
    onClose: () => void;
}

export default function ListShowModal({ list, onClose }: ListShowModalProps) {
    if (!list) return null;

    const completedCount = list.tasks.filter(t => t.is_completed).length;
    const totalCount = list.tasks.length;
    const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-500 p-6">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-12 -translate-y-12 rounded-full bg-white/10"></div>
                    <div className="absolute bottom-0 left-0 h-24 w-24 -translate-x-10 translate-y-10 rounded-full bg-white/10"></div>

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Eye className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">List Details</h3>
                                <p className="text-sm text-cyan-100">Complete information</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Progress in Header */}
                    <div className="relative mt-4 rounded-lg border border-white/30 bg-white/10 p-4 backdrop-blur-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="text-2xl font-bold text-white">{list.title}</h4>
                                <p className="mt-1 text-sm text-cyan-100">{list.description || 'No description'}</p>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold text-white">{completionPercent}%</div>
                                <div className="text-xs text-cyan-100">Complete</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="max-h-[60vh] overflow-y-auto p-6">
                    {/* Stats Grid */}
                    <div className="mb-6 grid grid-cols-3 gap-4">
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-center dark:border-neutral-700 dark:bg-neutral-800/50">
                            <p className="text-2xl font-bold text-neutral-900 dark:text-white">{totalCount}</p>
                            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Total Tasks</p>
                        </div>
                        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center dark:border-green-800 dark:bg-green-900/30">
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{completedCount}</p>
                            <p className="text-xs font-medium text-green-700 dark:text-green-400">Completed</p>
                        </div>
                        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-center dark:border-yellow-800 dark:bg-yellow-900/30">
                            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{totalCount - completedCount}</p>
                            <p className="text-xs font-medium text-yellow-700 dark:text-yellow-400">Remaining</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Overall Progress</span>
                            <span className="rounded-full bg-teal-100 px-3 py-1 text-sm font-bold text-teal-700 dark:bg-teal-900 dark:text-teal-300">
                                {completionPercent}%
                            </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-teal-600 to-cyan-600 transition-all duration-500"
                                style={{ width: `${completionPercent}%` }}
                            />
                        </div>
                    </div>

                    {/* All Tasks */}
                    <div>
                        <h4 className="mb-3 text-lg font-bold text-neutral-900 dark:text-white">All Tasks</h4>
                        {list.tasks.length > 0 ? (
                            <div className="space-y-2">
                                {list.tasks.map((task) => (
                                    <div
                                        key={task.id}
                                        className="flex items-start gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800/50"
                                    >
                                        {task.is_completed ? (
                                            <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                                        ) : (
                                            <OctagonX className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-500" />
                                        )}
                                        <div className="flex-1">
                                            <p className={`font-medium ${
                                                task.is_completed
                                                    ? 'text-neutral-500 line-through dark:text-neutral-500'
                                                    : 'text-neutral-900 dark:text-white'
                                            }`}>
                                                {task.title}
                                            </p>
                                            {task.description && (
                                                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                                                    {task.description}
                                                </p>
                                            )}
                                        </div>
                                        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                            task.is_completed
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                                : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                                        }`}>
                                            {task.is_completed ? 'Done' : 'Pending'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-lg border-2 border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
                                <OctagonX className="mx-auto h-8 w-8 text-neutral-400" />
                                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">No tasks in this list</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end border-t border-neutral-200 p-4 dark:border-neutral-700">
                    <button
                        onClick={onClose}
                        className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-500 dark:border-neutral-600 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
