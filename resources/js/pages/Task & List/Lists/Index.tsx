// resources/js/pages/Task & List/Lists/Index.tsx
// VERSION: 2.1 - Fixed data mapping issue
// LAST UPDATED: 2025-01-13

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { ListChecks, Plus, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import ListCreateModal from './ListCreateModal';
import ListEditModal from './ListEditModal';
import ListCard from './ListCard';
import ListStats from './ListStats';
import ListShowModal from './ListShowModal';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Task Lists', href: '/tasklists' },
];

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
    created_at?: string;
}

interface Props {
    lists: List[];
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function ListsIndex({ lists, flash }: Props) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingList, setEditingList] = useState<List | null>(null);
    const [viewingList, setViewingList] = useState<List | null>(null);

    // Calculate statistics
    const stats = useMemo(() => {
        const totalLists = lists.length;
        const totalTasks = lists.reduce((sum, list) => {
            const taskCount = Array.isArray(list.tasks) ? list.tasks.length : 0;
            return sum + taskCount;
        }, 0);
        const completedTasks = lists.reduce((sum, list) => {
            const tasks = Array.isArray(list.tasks) ? list.tasks : [];
            return sum + tasks.filter(t => t.is_completed).length;
        }, 0);
        const pendingTasks = totalTasks - completedTasks;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
            totalLists,
            totalTasks,
            completedTasks,
            pendingTasks,
            completionRate,
        };
    }, [lists]);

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

    const handleDelete = (list: List) => {
        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            html: `<span style="font-size: 16px;">Delete list</span> <span style="font-size: 14px; color: red; font-weight: bold;">"${list.title}"?</span>`,
            text: list.description || 'This will also delete all tasks in this list!',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/tasklists/${list.id}`, {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        toastMixin.fire({
                            icon: 'success',
                            title: 'List deleted successfully',
                            animation: false,
                        });
                    },
                });
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Task Lists" />

            <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-neutral-50 via-teal-50/30 to-cyan-50/30 dark:from-neutral-950 dark:via-teal-950/50 dark:to-cyan-950/50">
                {/* Animated Background */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-4 top-0 h-64 w-64 animate-blob rounded-full bg-teal-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-teal-500 dark:opacity-30"></div>
                    <div className="animation-delay-2000 absolute -right-4 top-0 h-64 w-64 animate-blob rounded-full bg-cyan-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-cyan-500 dark:opacity-30"></div>
                    <div className="animation-delay-4000 absolute left-1/2 top-20 h-64 w-64 animate-blob rounded-full bg-blue-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-blue-500 dark:opacity-30"></div>
                </div>

                <div className="relative z-10 mx-auto max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        {/* Sidebar */}
                        <div className="lg:col-span-3">
                            <div className="space-y-3 lg:sticky lg:top-4">
                                {/* Header Card */}
                                <div className="animate-fadeIn group relative overflow-hidden rounded-lg border border-neutral-200 bg-white/80 p-3 shadow-sm backdrop-blur-xl transition-all hover:shadow-md dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-4">
                                    <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                        <Sparkles className="h-4 w-4 animate-pulse text-teal-400" />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-gradient-to-br from-teal-100 to-cyan-100 p-1.5 dark:from-teal-900 dark:to-cyan-900">
                                            <ListChecks className="h-5 w-5 text-teal-600 dark:text-teal-300" />
                                        </div>
                                        <div>
                                            <h1 className="text-base font-bold text-neutral-900 dark:text-white sm:text-lg">
                                                Task Lists
                                            </h1>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                                Organize your tasks
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Stats */}
                                <ListStats stats={stats} />

                                {/* Create Button */}
                                <button
                                    onClick={() => setShowCreateModal(true)}
                                    className="animate-fadeIn group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 px-3 py-2.5 text-sm font-medium text-white shadow-lg shadow-teal-500/50 transition-all hover:scale-105 hover:from-teal-700 hover:to-cyan-700 hover:shadow-xl sm:py-3"
                                    style={{ animationDelay: '0.4s' }}
                                >
                                    <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                    Create New List
                                </button>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-9">
                            {lists.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {lists.map((list, index) => (
                                        <ListCard
                                            key={`list-${list.id}`}
                                            list={list}
                                            onView={(l) => setViewingList(l)}
                                            onEdit={(l) => setEditingList(l)}
                                            onDelete={handleDelete}
                                            index={index}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="animate-fadeIn rounded-lg border-2 border-dashed border-neutral-300 bg-white/80 p-8 text-center backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-12">
                                    <ListChecks className="mx-auto h-10 w-10 animate-bounce text-neutral-400 sm:h-12 sm:w-12" />
                                    <h3 className="mt-3 text-base font-semibold text-neutral-900 dark:text-white sm:text-lg">
                                        No lists yet
                                    </h3>
                                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                                        Get started by creating your first task list
                                    </p>
                                    <button
                                        onClick={() => setShowCreateModal(true)}
                                        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-teal-700"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Create First List
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <ListCreateModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
            />

            {editingList && (
                <ListEditModal
                    list={editingList}
                    onClose={() => setEditingList(null)}
                />
            )}

            {viewingList && (
                <ListShowModal
                    list={viewingList}
                    onClose={() => setViewingList(null)}
                />
            )}
        </AppLayout>
    );
}
