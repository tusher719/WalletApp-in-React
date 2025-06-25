import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Calendar, CheckCircle, ChevronLeft, ChevronRight, Cross, Grid, Layout, LayoutList, List, ListCheck, ListChecks, Loader, MoveRight, OctagonX, Pencil, Plus, Search, Trash2, Variable } from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

// Configure SweetAlert2 toast mixin
const toastMixin = Swal.mixin({
    toast: true,
    position: 'top-right',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
});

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
        // taskCount: number;
        // completedCount: number;
        // pendingCount: number;
        from: number;
        to: number;
    };
    taskCount: {
        data: Task[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        is_completed: true | false;
        from: number;
        to: number;
    }; // Fix: Use singular taskCount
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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tasks',
        href: '/tasks',
    },
];

export default function TasksIndex({ tasks, taskCount, lists, filters, flash }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [searchTerm, setSearchTerm] = useState(filters.search);
    const [completionFilter, setCompletionFilter] = useState<'all' | 'completed' | 'pending'>(
        filters.filter === 'completed' || filters.filter === 'pending' ? filters.filter : 'all',
    );

    useEffect(() => {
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

    const {
        data,
        setData,
        post,
        put,
        processing,
        reset,
        delete: destroy,
    } = useForm({
        title: '',
        description: '',
        due_date: '',
        task_list_id: '',
        is_completed: false as boolean,
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (editingTask) {
            put(route('tasks.update', editingTask.id), {
                onSuccess: () => {
                    setIsOpen(false);
                    reset();
                    setEditingTask(null);
                },
            });
        } else {
            post(route('tasks.store'), {
                onSuccess: () => {
                    setIsOpen(false);
                    reset();
                },
            });
        }
    };

    const handleEdit = (task: Task) => {
        setEditingTask(task);
        setData({
            title: task.title,
            description: task.description || '',
            due_date: task.due_date || '',
            task_list_id: task.task_list_id.toString(),
            is_completed: task.is_completed,
        });
        setIsOpen(true);
    };

    const handleDelete = (task: Task) => {
        // Replaced: Previous confirmation dialog title with plain text
        // New: Wrapped "Delete <task.title>?" in <h4> for styling, kept <br> for line break
        Swal.fire({
            icon: 'warning',
            title: `Are you sure?<br><span style="font-size: 20px; font-weight: bold">Delete</span> <span style="font-size: 18px; color: red">"${task.title}"?</span>`,
            text: task.description || 'No description provided',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                destroy(route('tasks.destroy', task.id));
            }
        });
    };

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get(
            route('tasks.index'),
            {
                search: searchTerm,
                filter: completionFilter,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleFilterChange = (value: 'all' | 'completed' | 'pending') => {
        console.log('Filter changed to:', value);
        setCompletionFilter(value);
        router.get(
            route('tasks.index'),
            {
                search: searchTerm,
                filter: value,
            },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => console.log('Filter request successful'),
            },
        );
    };

    const handlePageChange = (page: number) => {
        router.get(
            route('tasks.index'),
            {
                page,
                search: searchTerm,
                filter: completionFilter,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tasks" />
            <div className="from-background to-muted/20 flex h-full flex-1 flex-col gap-6 rounded-xl bg-gradient-to-br p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>

                        <div className="mb-2 grid grid-cols-4 gap-3 mt-2 ">

                            <dl className="flex h-[60px] w-[230px] d-flex items-center py-1 rounded-lg px-3 bg-yellow-50 dark:bg-yellow-600">
                                <dt className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-600 text-sm font-medium text-yellow-600 dark:bg-white dark:text-yellow-600">
                                    <ListChecks className="h-4 w-4" />
                                </dt>
                                <div className='flex flex-col ml-3'>
                                    <dt className="text-2xl font-medium text-text-white dark:text-white ml-3 mt-0">{lists.length}</dt>
                                    <dd className="text-sm font-medium text-text-white dark:text-white ml-3">Total Tasks Lists</dd>
                                </div>
                            </dl>
                            <dl className="flex h-[60px] w-[230px] d-flex items-center py-1 rounded-lg px-3 bg-yellow-50 dark:bg-blue-600">
                                <dt className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-600 text-sm font-medium text-yellow-600 dark:bg-white dark:text-yellow-600">
                                    <LayoutList className="h-4 w-4" />
                                </dt>
                                <div  className="flex flex-col ml-3">
                                    <dt className="text-2xl font-medium text-text-white dark:text-text-white">{taskCount.total}</dt>
                                    <dd className="text-sm font-medium text-text-white dark:text-text-white">Total Tasks</dd>
                                </div>
                            </dl>
                            <dl className="flex h-[60px] w-[230px] d-flex items-center py-1 rounded-lg px-3 bg-yellow-50 dark:bg-green-600">
                                <dt className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-green-600 dark:bg-white dark:text-green-300">
                                    <CheckCircle className="h-4 w-4" />
                                </dt>
                                <div  className="flex flex-col ml-3">
                                    <dt className="text-2xl font-medium text-white dark:text-white">
                                        {taskCount.data ? taskCount.data.filter((task) => task.is_completed).length : 'N/A'}
                                    </dt>
                                    <dd className="text-sm font-medium text-white dark:text-white">Total Completed</dd>
                                </div>
                            </dl>
                            <dl className="flex h-[60px] w-[230px] d-flex items-center py-1 rounded-lg px-3 bg-yellow-50 dark:bg-red-600">
                                <dt className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-medium text-red-600 dark:bg-white dark:text-red-300">
                                    <OctagonX className="h-4 w-4" />
                                </dt>
                                <div  className="flex flex-col ml-3">
                                    <dt className="text-2xl font-medium text-white dark:text-white">
                                        {taskCount.data ? taskCount.data.filter((task) => !task.is_completed).length : 'N/A'}
                                        </dt>
                                    <dd className="text-sm font-medium text-white dark:text-white">Total Pending</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Task
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle className="text-xl">{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        required
                                        className="focus:ring-primary focus:ring-2"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        className="focus:ring-primary focus:ring-2"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="task_list_id">List</Label>
                                    <Select value={data.task_list_id} onValueChange={(value) => setData('task_list_id', value)}>
                                        <SelectTrigger className="focus:ring-primary focus:ring-2">
                                            <SelectValue placeholder="Select a list" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {lists.map((list) => (
                                                <SelectItem key={list.id} value={list.id.toString()}>
                                                    {list.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="due_date">Due Date</Label>
                                    <Input
                                        id="due_date"
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) => setData('due_date', e.target.value)}
                                        className="focus:ring-primary focus:ring-2"
                                    />
                                </div>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        id="is_completed"
                                        checked={data.is_completed}
                                        onChange={(e) => setData('is_completed', e.target.checked)}
                                        className="focus:ring-primary h-4 w-4 rounded border-gray-300 focus:ring-2"
                                    />
                                    <Label htmlFor="is_completed">Completed</Label>
                                </div>
                                <Button type="submit" disabled={processing} className="bg-primary hover:bg-primary/90 w-full text-white shadow-lg">
                                    {editingTask ? 'Update' : 'Create'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="mb-4 flex gap-4">
                    <form onSubmit={handleSearch} className="relative flex-1">
                        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
                        <Input placeholder="Search tasks..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                    </form>
                    <Select value={completionFilter} onValueChange={handleFilterChange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Tasks</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="rounded-md border">
                    <div className="relative w-full overflow-auto">
                        <table className="w-full caption-bottom text-sm">
                            <thead className="[&_tr]:border-b">
                                <tr className="hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors">
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Title</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Description</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">List</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Due Date</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Status</th>
                                    <th className="text-muted-foreground h-12 px-4 text-right align-middle font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="[&_tr:last-child]:border-0">
                                {tasks.data.map((task) => (
                                    <tr key={task.id} className="hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors">
                                        <td className="p-4 align-middle font-medium">{task.title}</td>
                                        <td className="max-w-[200px] truncate p-4 align-middle">{task.description || 'No description'}</td>
                                        <td className="p-4 align-middle">
                                            <div className="flex items-center gap-2">
                                                <List className="text-muted-foreground h-4 w-4" />
                                                {task.taskList ? task.taskList.title : 'No list'}
                                            </div>
                                        </td>
                                        <td className="p-4 align-middle">
                                            {task.due_date ? (
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="text-muted-foreground h-4 w-4" />
                                                    <span className="text-muted-foreground">
                                                        {new Date(task.due_date).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric',
                                                        })}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground">No due date</span>
                                            )}

                                            {task.due_date &&
                                                (() => {
                                                    const today = new Date();
                                                    const due = new Date(task.due_date as string);
                                                    // Zero out the time for accurate day difference
                                                    today.setHours(0, 0, 0, 0);
                                                    due.setHours(0, 0, 0, 0);
                                                    const diffTime = due.getTime() - today.getTime();
                                                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                                    if (diffDays > 0) {
                                                        return (
                                                            <span className="ml-6 text-xs text-green-600">
                                                                {diffDays} day{diffDays !== 1 ? 's' : ''} left
                                                            </span>
                                                        );
                                                    } else if (diffDays === 0) {
                                                        // If the task is completed, show green, else yellow for due today
                                                        if (task.is_completed) {
                                                            return <span className="ml-6 text-xs text-green-600">Done</span>;
                                                        } else {
                                                            return <span className="ml-6 text-xs text-yellow-600">Due today</span>;
                                                        }
                                                    } else {
                                                        if (task.is_completed) {
                                                            return <span className="ml-6 text-xs text-green-600">
                                                                {Math.abs(diffDays)} day{Math.abs(diffDays) !== 1 ? 's' : ''} completed
                                                            </span>;
                                                        } else {
                                                            return (
                                                                <span className="ml-6 text-xs text-red-600">
                                                                    {Math.abs(diffDays)} day{Math.abs(diffDays) !== 1 ? 's' : ''} overdue
                                                                </span>
                                                            );
                                                        }
                                                    }
                                                })()
                                            }
                                        </td>
                                        <td className="p-4 align-middle">
                                            {task.is_completed ? (
                                                <div className="flex items-center gap-2 text-green-500">
                                                    <CheckCircle className="h-4 w-4" />
                                                    <span>Completed</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-yellow-500">
                                                    <Loader className="h-4 w-4" />
                                                    <span>Pending</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 text-right align-middle">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleEdit(task)}
                                                    className="hover:bg-primary/10 hover:text-primary"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(task)}
                                                    className="hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {tasks.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground p-4 text-center">
                                            No tasks found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="flex items-center justify-between px-2">
                    <div className="text-muted-foreground text-sm">
                        Showing {taskCount.from} to {taskCount.to} of {taskCount.total} results
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handlePageChange(taskCount.current_page - 1)}
                            disabled={taskCount.current_page === 1}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="flex items-center space-x-1">
                            {Array.from({ length: taskCount.last_page }, (_, i) => i + 1).map((page) => (
                                <Button
                                    key={page}
                                    variant={page === taskCount.current_page ? 'default' : 'outline'}
                                    size="icon"
                                    onClick={() => handlePageChange(page)}
                                >
                                    {page}
                                </Button>
                            ))}
                        </div>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handlePageChange(taskCount.current_page + 1)}
                            disabled={taskCount.current_page === taskCount.last_page}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
