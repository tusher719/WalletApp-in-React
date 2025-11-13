// resources/js/pages/wallets/tags/Index.tsx
// VERSION: 1.0 - Beautiful tags management
// LAST UPDATED: 2025-01-13
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { Plus, Sparkles, Tag as TagIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import TagCreateModal from './CreateTag';
import TagEditModal from './EditTag';
import TagShowModal from './ShowTag';
import TagTable from './TableTag';
const breadcrumbs: BreadcrumbItem[] = [
{ title: 'Tags', href: '/wallettags' },
];
interface Tag {
id: number;
name: string;
slug: string;
icon?: string;
color?: string;
status: string;
user: {
name: string;
email: string;
};
created_at: string;
}
interface TagIndexProps {
tags: Tag[];
}
export default function Index({ tags }: TagIndexProps) {
const [showCreateModal, setShowCreateModal] = useState(false);
const [viewingTag, setViewingTag] = useState<Tag | null>(null);
const [editingTag, setEditingTag] = useState<Tag | null>(null);
// Calculate stats
const stats = useMemo(() => {
    return {
        total: tags.length,
        active: tags.filter(t => t.status === 'active').length,
        inactive: tags.filter(t => t.status === 'inactive').length,
    };
}, [tags]);

const handleDelete = (id: number) => {
    const tag = tags.find((t) => t.id === id);

    Swal.fire({
        icon: 'warning',
        title: 'Are you sure?',
        html: `<span style="font-size: 16px;">Delete tag</span> <span style="font-size: 14px; color: red; font-weight: bold;">"${tag?.name}"?</span>`,
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete!',
        cancelButtonText: 'Cancel',
    }).then((result) => {
        if (result.isConfirmed) {
            router.delete(`/wallettags/${id}`, {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Deleted successfully',
                        animation: false,
                    });
                },
                onError: (errors) => {
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to delete',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                },
            });
        }
    });
};

return (
    <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Tags" />

        <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-neutral-50 via-pink-50/30 to-rose-50/30 dark:from-neutral-950 dark:via-pink-950/50 dark:to-rose-950/50">
            {/* Animated Background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-4 top-0 h-64 w-64 animate-blob rounded-full bg-pink-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-pink-500 dark:opacity-30"></div>
                <div className="animation-delay-2000 absolute -right-4 top-0 h-64 w-64 animate-blob rounded-full bg-rose-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-rose-500 dark:opacity-30"></div>
                <div className="animation-delay-4000 absolute left-1/2 top-20 h-64 w-64 animate-blob rounded-full bg-orange-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-orange-500 dark:opacity-30"></div>
            </div>

            <div className="relative z-10 mx-auto max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Sidebar */}
                    <div className="lg:col-span-3">
                        <div className="space-y-3 lg:sticky lg:top-4">
                            {/* Header Card */}
                            <div className="animate-fadeIn group relative overflow-hidden rounded-lg border border-neutral-200 bg-white/80 p-3 shadow-sm backdrop-blur-xl transition-all hover:shadow-md dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-4">
                                <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <Sparkles className="h-4 w-4 animate-pulse text-pink-400" />
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="rounded-lg bg-gradient-to-br from-pink-100 to-rose-100 p-1.5 dark:from-pink-900 dark:to-rose-900">
                                        <TagIcon className="h-5 w-5 text-pink-600 dark:text-pink-300" />
                                    </div>
                                    <div>
                                        <h1 className="text-base font-bold text-neutral-900 dark:text-white sm:text-lg">
                                            Tags
                                        </h1>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                            Organize transactions
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Cards */}
                            <div
                                className="animate-fadeIn rounded-lg border border-pink-200 bg-gradient-to-br from-pink-50 to-rose-50 p-3 shadow-sm dark:border-pink-800 dark:from-pink-950 dark:to-rose-950"
                                style={{ animationDelay: '0.1s' }}
                            >
                                <div className="flex items-center gap-2">
                                    <div className="animate-pulse rounded-full bg-pink-600 p-2 dark:bg-pink-500">
                                        <TagIcon className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Total Tags</p>
                                        <p className="text-2xl font-bold text-pink-600 dark:text-pink-400">{stats.total}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Create Button */}
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="animate-fadeIn group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-pink-600 to-rose-600 px-3 py-2.5 text-sm font-medium text-white shadow-lg shadow-pink-500/50 transition-all hover:scale-105 hover:from-pink-700 hover:to-rose-700 hover:shadow-xl sm:py-3"
                                style={{ animationDelay: '0.2s' }}
                            >
                                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                Create New Tag
                            </button>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-9">
                        {tags.length > 0 ? (
                            <TagTable
                                tags={tags}
                                onView={(tag) => setViewingTag(tag)}
                                onEdit={(tag) => setEditingTag(tag)}
                                onDelete={handleDelete}
                            />
                        ) : (
                            <div className="animate-fadeIn rounded-lg border-2 border-dashed border-neutral-300 bg-white/80 p-8 text-center backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-12">
                                <TagIcon className="mx-auto h-10 w-10 animate-bounce text-neutral-400 sm:h-12 sm:w-12" />
                                <h3 className="mt-3 text-base font-semibold text-neutral-900 dark:text-white sm:text-lg">No tags yet</h3>
                                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Get started by creating your first tag</p>
                                <button
                                    onClick={() => setShowCreateModal(true)}
                                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-pink-700"
                                >
                                    <Plus className="h-4 w-4" />
                                    Create First Tag
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* Modals */}
        <TagCreateModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
        />

        {viewingTag && (
            <TagShowModal
                tag={viewingTag}
                onClose={() => setViewingTag(null)}
            />
        )}

        {editingTag && (
            <TagEditModal
                tag={editingTag}
                onClose={() => setEditingTag(null)}
            />
        )}
    </AppLayout>
);
}
