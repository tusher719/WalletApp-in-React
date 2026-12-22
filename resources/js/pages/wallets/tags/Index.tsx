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
import { Tag } from './types';

const breadcrumbs: BreadcrumbItem[] = [
{ title: 'Tags', href: '/wallettags' },
];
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

        <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-neutral-50 via-emerald-50/20 to-teal-50/20 dark:from-neutral-950 dark:via-emerald-950/20 dark:to-teal-950/20">
            {/* Animated Background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-4 top-0 h-64 w-64 animate-blob rounded-full bg-emerald-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-emerald-500 dark:opacity-20"></div>
                <div className="animation-delay-2000 absolute -right-4 top-0 h-64 w-64 animate-blob rounded-full bg-teal-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-teal-500 dark:opacity-20"></div>
            </div>

            <div className="relative z-10 mx-auto max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Sidebar */}
                    <div className="lg:col-span-3">
                        <div className="space-y-3 lg:sticky lg:top-4">
                            {/* Header Card */}
                            <div className="animate-fadeIn group relative overflow-hidden rounded-lg border border-neutral-200 bg-white/80 p-3 shadow-sm backdrop-blur-xl transition-all hover:shadow-md dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-4">
                                <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <Sparkles className="h-4 w-4 animate-pulse text-emerald-400" />
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="rounded-lg bg-gradient-to-br from-emerald-100 to-teal-100 p-1.5 dark:from-emerald-900/50 dark:to-teal-900/50">
                                        <TagIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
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
                            <div className="animate-fadeIn anim-delay-100 rounded-lg border border-emerald-200/60 bg-gradient-to-br from-emerald-50/60 to-teal-50/60 p-3 shadow-sm dark:border-emerald-800/40 dark:from-emerald-950/40 dark:to-teal-950/40">
                                <div className="flex items-center gap-2">
                                    <div className="animate-pulse rounded-full bg-emerald-600 p-2 dark:bg-emerald-500">
                                        <TagIcon className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Total Tags</p>
                                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.total}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Create Button */}
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="animate-fadeIn anim-delay-200 group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-700 px-3 py-2.5 text-sm font-medium text-white shadow-lg shadow-emerald-900/20 transition-all hover:scale-[1.02] hover:from-emerald-700 hover:to-teal-800 sm:py-3"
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
                                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-emerald-700"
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
