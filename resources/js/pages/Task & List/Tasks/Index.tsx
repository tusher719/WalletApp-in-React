// resources/js/pages/Task & List/Tasks/Index.tsx
// VERSION: 2.0 - Beautiful redesign with proper structure
// LAST UPDATED: 2025-01-13

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, ClipboardList, Plus, Search, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import TaskCreateModal from './TaskCreateModal';
import TaskEditModal from './TaskEditModal';
import TaskTable from './TaskTable';
import TaskStats from './TaskStats';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tasks', href: '/tasks' },
];

interface Task {
    id: number;
    title: string;
    description: string | null;
    is_completed: boolean;
    due_date: string | null;
    task_list_id: number;
    taskList: {
        id: number;
        title: string;
    };
}

interface List {
    id: number;
    title: string;
}

interface Props {
    tasks: {
        data: Task[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    taskCount: {
        data: Task[];
        total: number;
    };
    lists: List[];
    filters: {
        search: string;
        filter: 'all' | 'completed' | 'pending';
    };
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function TasksIndex({ tasks, taskCount, lists, filters, flash }: Props) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [searchTerm, setSearchTerm] = useState(filters.search);
    const [completionFilter, setCompletionFilter] = useState<'all' | 'completed' | 'pending'>(filters.filter);

    // Calculate statistics
    const stats = useMemo(() => {
        const totalLists = lists.length;
        const totalTasks = taskCount.total;
        const completedTasks = taskCount.data?.filter(t => t.is_completed).length || 0;
        const pendingTasks = taskCount.data?.filter(t => !t.is_completed).length || 0;

        return {
            totalLists,
            totalTasks,
            completedTasks,
            pendingTasks,
        };
    }, [taskCount, lists]);

    // Show flash messages
    useMemo(() => {
        if (flash?.success) {
            toastMixin.fire({
                icon: 'success',
                title: flash.success,
                animation: false,
            });
        } else if (flash?.error) {
            toastMixin.fire({
                icon: 'error',
                title: flash.error,
                animation: false,
            });
        }
    }, [flash]);

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get(
            '/tasks',
            { search: searchTerm, filter: completionFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleFilterChange = (value: 'all' | 'completed' | 'pending') => {
        setCompletionFilter(value);
        router.get(
            '/tasks',
            { search: searchTerm, filter: value },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handlePageChange = (page: number) => {
        router.get(
            '/tasks',
            { page, search: searchTerm, filter: completionFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleDelete = (task: Task) => {
        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            html: `<span style="font-size: 16px;">Delete task</span> <span style="font-size: 14px; color: red; font-weight: bold;">"${task.title}"?</span>`,
            text: task.description || 'No description provided',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/tasks/${task.id}`, {
                    preserveScroll: true,
                    preserveState: true,
                });
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tasks" />

            <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-neutral-50 via-blue-50/30 to-indigo-50/30 dark:from-neutral-950 dark:via-blue-950/50 dark:to-indigo-950/50">
                {/* Animated Background */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-4 top-0 h-64 w-64 animate-blob rounded-full bg-blue-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-blue-500 dark:opacity-30"></div>
                    <div className="animation-delay-2000 absolute -right-4 top-0 h-64 w-64 animate-blob rounded-full bg-indigo-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-indigo-500 dark:opacity-30"></div>
                    <div className="animation-delay-4000 absolute left-1/2 top-20 h-64 w-64 animate-blob rounded-full bg-purple-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-purple-500 dark:opacity-30"></div>
                </div>

                <div className="relative z-10 mx-auto max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        {/* Sidebar */}
                        <div className="lg:col-span-3">
                            <div className="space-y-3 lg:sticky lg:top-4">
                                {/* Header Card */}
                                <div className="animate-fadeIn group relative overflow-hidden rounded-lg border border-neutral-200 bg-white/80 p-3 shadow-sm backdrop-blur-xl transition-all hover:shadow-md dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-4">
                                    <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                        <Sparkles className="h-4 w-4 animate-pulse text-blue-400" />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 p-1.5 dark:from-blue-900 dark:to-indigo-900">
                                            <ClipboardList className="h-5 w-5 text-blue-600 dark:text-blue-300" />
                                        </div>
                                        <div>
                                            <h1 className="text-base font-bold text-neutral-900 dark:text-white sm:text-lg">
                                                Tasks
                                            </h1>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                                Manage your tasks
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Stats */}
                                <TaskStats stats={stats} />

                                {/* Create Button */}
                                <button
                                    onClick={() => setShowCreateModal(true)}
                                    className="animate-fadeIn group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-500/50 transition-all hover:scale-105 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl sm:py-3"
                                    style={{ animationDelay: '0.5s' }}
                                >
                                    <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                    Create New Task
                                </button>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-9">
                            {/* Search & Filter */}
                            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                                <form onSubmit={handleSearch} className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type="text"
                                        placeholder="Search tasks..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full cursor-text rounded-lg border border-neutral-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
                                    />
                                </form>

                                <select
                                    value={completionFilter}
                                    onChange={(e) => handleFilterChange(e.target.value as any)}
                                    className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
                                >
                                    <option value="all">All Tasks</option>
                                    <option value="completed">Completed</option>
                                    <option value="pending">Pending</option>
                                </select>
                            </div>

                            {/* Tasks Table */}
                            <TaskTable
                                tasks={tasks.data}
                                onEdit={(task) => setEditingTask(task)}
                                onDelete={handleDelete}
                            />

                            {/* Pagination */}
                            {tasks.last_page > 1 && (
                                <div className="mt-4 flex items-center justify-between rounded-lg border border-neutral-200 bg-white/80 p-4 backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80">
                                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                                        Showing {tasks.from} to {tasks.to} of {tasks.total} results
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handlePageChange(tasks.current_page - 1)}
                                            disabled={tasks.current_page === 1}
                                            className="cursor-pointer rounded-lg border border-neutral-300 p-2 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-600 dark:hover:bg-neutral-800"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>

                                        <div className="flex gap-1">
                                            {Array.from({ length: Math.min(5, tasks.last_page) }, (_, i) => {
                                                let page = i + 1;
                                                if (tasks.last_page > 5) {
                                                    if (tasks.current_page > 3) {
                                                        page = tasks.current_page - 2 + i;
                                                    }
                                                }
                                                if (page > tasks.last_page) return null;

                                                return (
                                                    <button
                                                        key={page}
                                                        onClick={() => handlePageChange(page)}
                                                        className={`cursor-pointer rounded-lg px-3 py-1 text-sm font-medium transition-colors ${
                                                            page === tasks.current_page
                                                                ? 'bg-blue-600 text-white'
                                                                : 'border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-600 dark:hover:bg-neutral-800'
                                                        }`}
                                                    >
                                                        {page}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <button
                                            onClick={() => handlePageChange(tasks.current_page + 1)}
                                            disabled={tasks.current_page === tasks.last_page}
                                            className="cursor-pointer rounded-lg border border-neutral-300 p-2 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-600 dark:hover:bg-neutral-800"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <TaskCreateModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                lists={lists}
            />

            {editingTask && (
                <TaskEditModal
                    task={editingTask}
                    onClose={() => setEditingTask(null)}
                    lists={lists}
                />
            )}
        </AppLayout>
    );
}
