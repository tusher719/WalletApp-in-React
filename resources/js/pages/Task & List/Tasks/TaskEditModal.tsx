// resources/js/pages/Task & List/Tasks/TaskEditModal.tsx
// VERSION: 1.0 - Beautiful edit modal
// LAST UPDATED: 2025-01-13

import { useForm } from '@inertiajs/react';
import { toastMixin } from '../../../utils/toast';
import { Pencil, Save, X } from 'lucide-react';
import { useEffect } from 'react';

interface Task {
    id: number;
    title: string;
    description: string | null;
    is_completed: boolean;
    due_date: string | null;
    task_list_id: number;
}

interface List {
    id: number;
    title: string;
}

interface TaskEditModalProps {
    task: Task | null;
    onClose: () => void;
    lists: List[];
}

export default function TaskEditModal({ task, onClose, lists }: TaskEditModalProps) {
    const { data, setData, put, processing, errors, reset } = useForm<{
        title: string;
        description: string;
        due_date: string;
        task_list_id: string;
        is_completed: boolean;
    }>({
        title: '',
        description: '',
        due_date: '',
        task_list_id: '',
        is_completed: false,
    });

    useEffect(() => {
        if (task) {
            setData({
                title: task.title || '',
                description: task.description || '',
                due_date: task.due_date || '',
                task_list_id: task.task_list_id.toString(),
                is_completed: task.is_completed,
            });
        }
    }, [task]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!task) return;

        put(`/tasks/${task.id}`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                onClose();
                toastMixin.fire({
                    icon: 'success',
                    title: 'Task updated successfully',
                    animation: false,
                });
            },
            onError: (errors) => {
                toastMixin.fire({
                    icon: 'error',
                    title: 'Failed to update task',
                    animation: false,
                    text: Object.values(errors).join(', '),
                });
            },
        });
    };

    if (!task) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 p-6">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-12 -translate-y-12 rounded-full bg-white/10"></div>
                    <div className="absolute bottom-0 left-0 h-24 w-24 -translate-x-10 translate-y-10 rounded-full bg-white/10"></div>

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Pencil className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Edit Task</h3>
                                <p className="text-sm text-orange-100">Update task details</p>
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
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="space-y-4 p-6">
                    {/* Title */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                            Task Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            className="block w-full cursor-text rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                        />
                        {errors.title && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.title}</p>}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                            Description
                        </label>
                        <textarea
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            rows={3}
                            className="block w-full cursor-text rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                        />
                        {errors.description && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.description}</p>}
                    </div>

                    {/* List Selection */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                            Task List <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={data.task_list_id}
                            onChange={(e) => setData('task_list_id', e.target.value)}
                            className="block w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                        >
                            <option value="">Select a list</option>
                            {lists.map((list) => (
                                <option key={list.id} value={list.id}>
                                    {list.title}
                                </option>
                            ))}
                        </select>
                        {errors.task_list_id && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.task_list_id}</p>}
                    </div>

                    {/* Due Date */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                            Due Date
                        </label>
                        <input
                            type="date"
                            value={data.due_date}
                            onChange={(e) => setData('due_date', e.target.value)}
                            className="block w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                        />
                        {errors.due_date && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.due_date}</p>}
                    </div>

                    {/* Completed Checkbox */}
                    <div className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800/50">
                        <input
                            type="checkbox"
                            id="is_completed_edit"
                            checked={data.is_completed}
                            onChange={(e) => setData('is_completed', e.target.checked)}
                            className="h-4 w-4 cursor-pointer rounded border-neutral-300 text-amber-600 focus:ring-2 focus:ring-amber-500 focus:ring-offset-0"
                        />
                        <label htmlFor="is_completed_edit" className="cursor-pointer text-sm font-medium text-neutral-900 dark:text-white">
                            Mark as completed
                        </label>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-700">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-500 dark:border-neutral-600 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-amber-500/30 transition-all hover:from-amber-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Save className="h-4 w-4" />
                                    Update Task
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
