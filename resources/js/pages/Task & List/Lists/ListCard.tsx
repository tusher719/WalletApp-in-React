// resources/js/pages/Task & List/Lists/ListCard.tsx
// VERSION: 2.4 - Fixed calculation with proper task isolation
// LAST UPDATED: 2025-01-13

import { CheckCircle2, Eye, OctagonX, Pencil, Trash2 } from 'lucide-react';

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
    is_starred?: boolean;
    priority?: 'low' | 'medium' | 'high';
    [key: string]: any;
}

interface ListCardProps {
    list: any;
    onView: (list: any) => void;
    onEdit: (list: any) => void;
    onDelete: (list: any) => void;
    index: number;
}

export default function ListCard({ list, onView, onEdit, onDelete, index }: ListCardProps) {
    // ✅ Safety: Ensure tasks is always an array and create a new reference
    const tasksList = Array.isArray(list.tasks) ? [...list.tasks] : [];

    // ✅ Calculate from the isolated tasks array
    const completedCount = tasksList.filter((task) => task.is_completed === true).length;
    const totalCount = tasksList.length;
    const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return (
        <div
            className="animate-fadeIn group relative overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
            style={{ animationDelay: `${index * 0.1}s` }}
        >
            {/* Header - Increased height for bigger badge */}
            <div className="relative h-28 overflow-hidden bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-500">
                {/* Animated Shine */}
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/15 to-transparent"></div>

                {/* Decorative Circles */}
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10"></div>
                <div className="absolute -left-6 bottom-0 h-16 w-16 rounded-full bg-white/10"></div>

                {/* Action Buttons */}
                <div className="absolute right-2 top-2 flex gap-1">
                    <button
                        onClick={() => onEdit(list)}
                        className="cursor-pointer rounded-lg bg-white/20 p-1.5 backdrop-blur-sm transition-all hover:scale-110 hover:bg-amber-500/90"
                        title="Edit list"
                    >
                        <Pencil className="h-3.5 w-3.5 text-white" />
                    </button>
                    <button
                        onClick={() => onDelete(list)}
                        className="cursor-pointer rounded-lg bg-white/20 p-1.5 backdrop-blur-sm transition-all hover:scale-110 hover:bg-red-500/90"
                        title="Delete list"
                    >
                        <Trash2 className="h-3.5 w-3.5 text-white" />
                    </button>
                </div>

                {/* Circular Progress Badge */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
                    <div className="relative h-24 w-24">
                        <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                            {/* Background Circle */}
                            <circle
                                cx="18"
                                cy="18"
                                r="15.5"
                                fill="none"
                                className="stroke-white/30"
                                strokeWidth="3"
                            />
                            {/* Progress Circle */}
                            <circle
                                cx="18"
                                cy="18"
                                r="15.5"
                                fill="none"
                                className="stroke-white"
                                strokeWidth="3"
                                strokeDasharray={`${completionPercent * 0.974} 100`}
                                strokeLinecap="round"
                            />
                        </svg>
                        {/* Percentage Text */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="rounded-full bg-white px-2.5 py-1.5 shadow-lg">
                                <span className="text-base font-bold text-teal-600">{completionPercent}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className="p-4 pt-14">
                {/* Title */}
                <h3 className="mb-2 text-lg font-bold text-neutral-900 dark:text-white">
                    {list.title}
                </h3>

                {/* Description */}
                <p className="mb-4 line-clamp-2 text-sm text-neutral-600 dark:text-neutral-400">
                    {list.description || 'No description'}
                </p>

                {/* Stats */}
                <div className="mb-3 flex items-center justify-between rounded-lg bg-neutral-50 p-3 dark:bg-neutral-800/50">
                    <div className="text-center">
                        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Total</p>
                        <p className="text-lg font-bold text-neutral-900 dark:text-white">{totalCount}</p>
                    </div>
                    <div className="h-8 w-px bg-neutral-200 dark:bg-neutral-700"></div>
                    <div className="text-center">
                        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Done</p>
                        <p className="text-lg font-bold text-green-600 dark:text-green-400">{completedCount}</p>
                    </div>
                    <div className="h-8 w-px bg-neutral-200 dark:bg-neutral-700"></div>
                    <div className="text-center">
                        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Left</p>
                        <p className="text-lg font-bold text-yellow-600 dark:text-yellow-400">{totalCount - completedCount}</p>
                    </div>
                </div>

                {/* Progress Section */}
                <div className="mb-4 rounded-lg bg-gradient-to-r from-teal-50 to-cyan-50 p-3 dark:from-teal-950/30 dark:to-cyan-950/30">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">Progress</span>
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                                {completedCount}/{totalCount}
                            </span>
                            <span className="rounded-full bg-teal-600 px-2 py-0.5 text-xs font-bold text-white shadow-sm">
                                {completionPercent}%
                            </span>
                        </div>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/50 dark:bg-neutral-800/50">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-600 to-cyan-600 shadow-sm transition-all duration-500"
                            style={{ width: `${completionPercent}%` }}
                        />
                    </div>
                </div>

                {/* Tasks Preview */}
                <div className="mb-4 space-y-2">
                    <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Recent Tasks:</p>
                    {tasksList.length > 0 ? (
                        <div className="space-y-1.5">
                            {tasksList.slice(0, 3).map((task) => (
                                <div
                                    key={task.id}
                                    className="flex items-start gap-2 rounded-lg bg-neutral-50 p-2 dark:bg-neutral-800/50"
                                >
                                    {task.is_completed ? (
                                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                                    ) : (
                                        <OctagonX className="mt-0.5 h-4 w-4 flex-shrink-0 text-yellow-500" />
                                    )}
                                    <div className="flex-1 overflow-hidden">
                                        <p className={`truncate text-xs font-medium ${
                                            task.is_completed
                                                ? 'text-neutral-500 line-through dark:text-neutral-500'
                                                : 'text-neutral-700 dark:text-neutral-300'
                                        }`}>
                                            {task.title}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            {tasksList.length > 3 && (
                                <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
                                    +{tasksList.length - 3} more tasks
                                </p>
                            )}
                        </div>
                    ) : (
                        <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">No tasks yet</p>
                    )}
                </div>

                {/* View Details Button */}
                <button
                    onClick={() => onView(list)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-700 transition-all hover:border-teal-300 hover:bg-teal-100 hover:shadow-md dark:border-teal-800 dark:bg-teal-900/30 dark:text-teal-400 dark:hover:bg-teal-900/50"
                >
                    <Eye className="h-4 w-4" />
                    View Full Details
                </button>
            </div>

            {/* Hover Glow */}
            <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 bg-[radial-gradient(circle_at_50%_0%,theme(colors.emerald.500/10),transparent_70%)]" />
        </div>
    );
}
