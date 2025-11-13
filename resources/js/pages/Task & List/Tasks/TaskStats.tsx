// resources/js/pages/Task & List/Tasks/TaskStats.tsx
// VERSION: 1.0 - Statistics display
// LAST UPDATED: 2025-01-13

import { CheckCircle, ClipboardList, ListChecks, OctagonX } from 'lucide-react';

interface TaskStatsProps {
    stats: {
        totalLists: number;
        totalTasks: number;
        completedTasks: number;
        pendingTasks: number;
    };
}

export default function TaskStats({ stats }: TaskStatsProps) {
    return (
        <>
            {/* Total Lists */}
            <div
                className="animate-fadeIn rounded-lg border border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50 p-3 shadow-sm dark:border-yellow-800 dark:from-yellow-950 dark:to-amber-950"
                style={{ animationDelay: '0.1s' }}
            >
                <div className="flex items-center gap-2">
                    <div className="animate-pulse rounded-full bg-yellow-600 p-2 dark:bg-yellow-500">
                        <ListChecks className="h-4 w-4 text-white" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Task Lists</p>
                        <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.totalLists}</p>
                    </div>
                </div>
            </div>

            {/* Total Tasks */}
            <div
                className="animate-fadeIn rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-3 shadow-sm dark:border-blue-800 dark:from-blue-950 dark:to-indigo-950"
                style={{ animationDelay: '0.2s' }}
            >
                <div className="flex items-center gap-2">
                    <div className="animate-pulse rounded-full bg-blue-600 p-2 dark:bg-blue-500">
                        <ClipboardList className="h-4 w-4 text-white" />
                    </div>
                    <div>
                        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Total Tasks</p>
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalTasks}</p>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-2">
                {/* Completed */}
                <div
                    className="animate-fadeIn rounded-lg border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-2.5 shadow-sm dark:border-green-900 dark:from-green-950 dark:to-emerald-950"
                    style={{ animationDelay: '0.3s' }}
                >
                    <div className="flex items-center gap-1.5">
                        <div className="rounded-full bg-green-600 p-1.5">
                            <CheckCircle className="h-3 w-3 text-white" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-green-700 dark:text-green-400">Done</p>
                            <p className="text-lg font-bold text-green-600 dark:text-green-400">{stats.completedTasks}</p>
                        </div>
                    </div>
                </div>

                {/* Pending */}
                <div
                    className="animate-fadeIn rounded-lg border border-red-200 bg-gradient-to-br from-red-50 to-rose-50 p-2.5 shadow-sm dark:border-red-900 dark:from-red-950 dark:to-rose-950"
                    style={{ animationDelay: '0.4s' }}
                >
                    <div className="flex items-center gap-1.5">
                        <div className="rounded-full bg-red-600 p-1.5">
                            <OctagonX className="h-3 w-3 text-white" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-red-700 dark:text-red-400">Pending</p>
                            <p className="text-lg font-bold text-red-600 dark:text-red-400">{stats.pendingTasks}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
