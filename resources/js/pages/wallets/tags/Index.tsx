import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import CreateTag from './CreateTag';
import EditTag from './EditTag';
import ShowTag from './ShowTag';
import TableTag from './TableTag';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Tags', href: '/wallettags' }];

// Define the Tag interface based on the model
interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    user: { name: string };
}

interface IndexProps {
    tags: Tag[]; // Named 'categories' in the controller response
}

export default function Index({ tags }: IndexProps) {
    const [modal, setModal] = useState<{
        isOpen: boolean;
        type: 'create' | 'show' | 'edit' | '';
        tag?: Tag | null;
    }>({
        isOpen: false,
        type: '',
        tag: null,
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tags" />
            <div className="container mt-5 p-4">
                <div className="mb-4 flex justify-between">
                    <h2 className="text-2xl font-bold">Tags</h2>
                    <button
                        onClick={() => setModal({ isOpen: true, type: 'create' })}
                        className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                    >
                        Add Tag
                    </button>
                </div>

                <TableTag
                    tags={tags}
                    onShow={(tag) => setModal({ isOpen: true, type: 'show', tag })}
                    onEdit={(tag) => setModal({ isOpen: true, type: 'edit', tag })}
                />
                {modal.type === 'create' && <CreateTag isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, type: '' })} />}
                {modal.type === 'show' && modal.tag && (
                    <ShowTag isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, type: '', tag: null })} tag={modal.tag} />
                )}
                {modal.type === 'edit' && modal.tag && (
                    <EditTag isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, type: '', tag: null })} tag={modal.tag} />
                )}
            </div>
        </AppLayout>
    );
}
