import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, Loader, OctagonX, Pencil, Plus, Trash2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

interface Task {
    id: number;
    title: string;
    description: string;
    is_completed: true | false;
}

interface List {
    id: number;
    title: string;
    description: string | null;
    tasks_count?: number;
    tasks: Task[];
}

interface Props {
    lists: List[];
    flash?: {
        success?: string;
        error?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Lists',
        href: '/lists',
    },
];

export default function ListsIndex({ lists, flash }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [editingList, setEditingList] = useState<List | null>(null);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState<'success' | 'error'>('success');

    useEffect(() => {
        if (flash?.success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: flash.success,
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                animation: false,
            });
        } else if (flash?.error) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: flash.error,
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
                animation: false,
            });
        }
    }, [flash]);

    useEffect(() => {
        if (showToast) {
            const timer = setTimeout(() => {
                setShowToast(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [showToast]);

    const {
        data,
        setData,
        post,
        put,
        processing,
        reset,
        delete: destroy,
        errors,
    } = useForm({
        title: '',
        description: '',
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (editingList) {
            put(route('tasklists.update', editingList.id), {
                onSuccess: () => {
                    setIsOpen(false);
                    reset();
                    setEditingList(null);
                    setToastMessage('List updated successfully');
                    setToastType('success');
                    setShowToast(true);
                },
            });
        } else {
            post(route('tasklists.store'), {
                onSuccess: () => {
                    setIsOpen(false);
                    reset();
                    setToastMessage('List created successfully');
                    setToastType('success');
                    setShowToast(true);
                },
            });
        }
    };

    const handleEdit = (list: List) => {
        setEditingList(list);
        setData({
            title: list.title,
            description: list.description || '',
        });
        setIsOpen(true);
    };

    const handleDelete = (list: List) => {
        // Replaced: Previous browser confirm dialog
        // New: SweetAlert2 confirmation dialog with list title and description, smaller font size for title
        Swal.fire({
            icon: 'warning',
            title: `Are you sure?<br><span style="font-size: 0.9rem;">Delete "${list.title}"?</span>`,
            text: list.description || 'No description provided',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                destroy(route('tasklists.destroy', list.id), {
                    onSuccess: () => {
                        setToastMessage('List deleted successfully');
                        setToastType('success');
                        setShowToast(true);
                    },
                });
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Lists" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {showToast && (
                    <div
                        className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-lg p-4 shadow-lg ${
                            toastType === 'success' ? 'bg-green-500' : 'bg-red-500'
                        } animate-in fade-in slide-in-from-top-5 text-white`}
                    >
                        {toastType === 'success' ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                        <span>{toastMessage}</span>
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Lists</h1>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New List
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingList ? 'Edit List' : 'Create New List'}</DialogTitle>
                                <DialogDescription>
                                    {editingList
                                        ? 'Update the title and description of your list.'
                                        : 'Enter a title and optional description to create a new list.'}
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} required />
                                    {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea id="description" value={data.description} onChange={(e) => setData('description', e.target.value)} />
                                    {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
                                </div>
                                <Button type="submit" disabled={processing}>
                                    {editingList ? 'Update' : 'Create'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {lists.length === 0 ? (
                    <div className="text-muted-foreground text-center">No lists found. Create one to get started!</div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {lists.map((list) => (
                            <Card key={list.id} className="hover:bg-accent/50 transition-colors">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-lg font-medium">{list.title}</CardTitle>
                                    <div className="flex gap-2">
                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(list)} title="Edit list">
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDelete(list)}
                                            className="text-destructive hover:text-destructive/90"
                                            title="Delete list"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground mb-2 text-sm">{list.description || 'No description'}</p>

                                    <div className="mt-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                                        <div
                                            className="rounded-full bg-blue-600/80 text-center text-xs leading-none font-medium text-blue-100"
                                            style={{
                                                width:
                                                    list.tasks && list.tasks.length > 0
                                                        ? `${(list.tasks.filter((task) => task.is_completed).length / list.tasks.length) * 100}%`
                                                        : '0%',
                                            }}
                                        >
                                            {list.tasks.length > 0
                                                ? ((list.tasks.filter((task) => task.is_completed).length / list.tasks.length) * 100).toFixed(0)
                                                : 0}
                                            %
                                        </div>
                                    </div>
                                    <p className="text-muted-foreground mb-3 text-sm">
                                        {list.tasks.filter((task) => task.is_completed).length} out of task{list.tasks_count !== 1 ? 's' : ''}{' '}
                                        {list.tasks_count} completed
                                    </p>

                                    {/* Gauge Component */}
                                    {(() => {
                                        const completed = list.tasks.filter((task) => task.is_completed).length;
                                        const total = list.tasks.length;
                                        const percent = total > 0 ? completed / total : 0;
                                        const dash = percent * 50;
                                        return (
                                            <div className="relative size-40">
                                                <svg className="size-full rotate-180" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
                                                    {/* Background Circle (Gauge) */}
                                                    <circle
                                                        cx="18"
                                                        cy="18"
                                                        r="16"
                                                        fill="none"
                                                        className="stroke-current text-orange-100 dark:text-neutral-700"
                                                        strokeWidth="3"
                                                        strokeDasharray="50 100"
                                                        strokeLinecap="round"
                                                    ></circle>

                                                    {/* Gauge Progress */}
                                                    <circle
                                                        cx="18"
                                                        cy="18"
                                                        r="16"
                                                        fill="none"
                                                        className="stroke-current text-green-600 dark:text-green-500"
                                                        strokeWidth="1"
                                                        strokeDasharray={`${dash} 100`}
                                                        strokeLinecap="round"
                                                    ></circle>
                                                </svg>

                                                {/* Value Text */}
                                                <div className="absolute start-1/2 top-9 -translate-x-1/2 transform text-center">
                                                    <span className="text-2xl font-bold text-orange-600 dark:text-orange-500">
                                                        {total > 0 ? (percent * 100).toFixed(0) : 0}%
                                                    </span>
                                                    <span className="block text-xs text-green-600 dark:text-green-500">Completed</span>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                    {/* End Gauge Component */}

                                    <div className="mt-2">
                                        <span className="me-2 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-white dark:bg-green-900/50 dark:text-white">
                                            Task{list.tasks_count !== 1 ? 's' : ''}: {list.tasks_count}
                                        </span>
                                        {list.tasks.length === 0 ? (
                                            <p className="text-muted-foreground text-sm">No tasks</p>
                                        ) : (
                                            <ul className="text-muted-foreground mt-1 list-disc pl-2 text-sm">
                                                {list.tasks.map((task) => (
                                                    <li key={task.id} className="flex items-center">
                                                        {task.is_completed ? (
                                                            <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                                                        ) : (
                                                            <OctagonX className="mr-1 h-4 w-4 text-yellow-500" />
                                                        )}
                                                        <span className="font-sm">{task.title || 'N/A'}</span>
                                                        {task.description && (
                                                            <>
                                                                {' '}
                                                                <span className="px-2 font-bold text-gray-600">|</span>{' '}
                                                                <span>{task.description}</span>
                                                            </>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
