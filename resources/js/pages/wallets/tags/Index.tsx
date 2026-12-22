// resources/js/pages/wallets/tags/Index.tsx
// VERSION: 1.0 - Beautiful tags management
// LAST UPDATED: 2025-01-13
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { WalletCollectionHeader, WalletCollectionToolbar, WalletEmpty, useWalletCollection } from '../WalletCollection';
import { useState } from 'react';
import Swal from 'sweetalert2';
import TagCreateModal from './CreateTag';
import TagEditModal from './EditTag';
import TagShowModal from './ShowTag';
import TagTable from './TableTag';
import type { Tag } from './types';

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
const collection = useWalletCollection(tags, (tag) => tag.slug);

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

        <div className="space-y-6">
            <WalletCollectionHeader title="Tags" description="Organize your transactions with tags" createLabel="New Tag" onCreate={() => setShowCreateModal(true)} />
            <WalletCollectionToolbar controls={collection} total={tags.length} placeholder="Search tags..." />
            {collection.filtered.length > 0 ? (
                <TagTable tags={collection.filtered} onView={setViewingTag} onEdit={setEditingTag} onDelete={handleDelete} />
            ) : <WalletEmpty label={tags.length ? 'No tags match your filters.' : 'No tags yet'} />}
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
