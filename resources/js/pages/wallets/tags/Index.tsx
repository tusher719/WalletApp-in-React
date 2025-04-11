import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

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
    categories: Tag[]; // Named 'categories' in the controller response
}

export default function Index({ categories }: IndexProps) {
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
            </div>
        </AppLayout>
    );
}
