import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import CreateColor from './CreateColor';
import EditColor from './EditColor';
import ShowColor from './ShowColor';
import TableColor from './TableColor';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Colors',
        href: '/colors',
    },
];

interface Color {
    id: number;
    color_name?: string;
    color_code: string;
    color_slug?: string;
    user: { id: number; name: string };
}

interface IndexProps {
    colors: Color[];
}

export default function Index({ colors }: IndexProps) {
    const [modal, setModal] = useState<{
        isOpen: boolean;
        type: 'create' | 'show' | 'edit' | '';
        color?: Color | null;
    }>({
        isOpen: false,
        type: '',
        color: null,
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Colors" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="relative col-span-3 overflow-x-auto shadow-md sm:rounded-lg">
                        <div className="mb-4 flex justify-between">
                            <h2 className="text-2xl font-bold">Colors</h2>
                            <button
                                onClick={() => setModal({ isOpen: true, type: 'create' })}
                                className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                            >
                                Add Color
                            </button>
                        </div>

                        <TableColor
                            Colors={colors}
                            onEdit={(color) => {
                                setModal({ isOpen: true, type: 'edit', color });
                            }}
                            onShow={(color) => {
                                setModal({ isOpen: true, type: 'show', color });
                            }}
                        />
                        {modal.type === 'create' && (
                            <CreateColor isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, type: '', color: null })} />
                        )}
                        {modal.type === 'edit' && (
                            <EditColor isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, type: '', color: null })} color={modal.color} />
                        )}
                        {modal.type === 'show' && modal.color && (
                            <ShowColor isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, type: '', color: null })} color={modal.color} />
                        )}
                    </div>
            </div>
        </AppLayout>
    );
}
