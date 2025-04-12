import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
// import { Inertia } from '@inertiajs/inertia';
import { Inertia } from '@inertiajs/inertia';
import { Head, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Wallet-Category - Index',
        href: '/walletcat',
    },
];

export default function Walletcat({ categories }: { categories: Category[] }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [modal, setModal] = useState<{
        isOpen: boolean;
        type: 'show' | 'edit' | '';
        category: Category | null;
    }>({
        isOpen: false,
        type: '',
        category: null,
    });

    const {
        data: createData,
        setData: setCreateData,
        errors: createErrors,
        post,
        reset: resetCreate,
        processing: createProcessing,
    } = useForm({
        name: '',
        category_nature: 'none',
        category_icon: '',
        color: '',
    });

    const submitCreate = (e: React.FormEvent) => {
        e.preventDefault();
        post('/walletcat', {
            onSuccess: () => {
                resetCreate();
                setIsCreateModalOpen(false);
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this category?')) {
            Inertia.delete(`/walletcat/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Walletcat" />
            <div className="container mt-5 ml-8">
                {/* Create Modal Toggle Button */}
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-center text-sm font-medium text-white shadow-md shadow-blue-500/50 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 focus:outline-none dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
                    type="button"
                >
                    <Plus /> Create Category
                </button>

                {/* Create Modal */}
                {isCreateModalOpen && (
                    <div className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center" onClick={() => setIsCreateModalOpen(false)}>
                        <div
                            className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between rounded-t border-b p-4 dark:border-gray-600">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Create Category</h3>
                                <button
                                    type="button"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-transparent text-sm text-gray-400 hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-600 dark:hover:text-white"
                                    onClick={() => setIsCreateModalOpen(false)}
                                >
                                    <svg className="h-3 w-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                        <path
                                            stroke="currentColor"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                                        />
                                    </svg>
                                    <span className="sr-only">Close modal</span>
                                </button>
                            </div>
                            <div className="space-y-4 p-4">
                                <form onSubmit={submitCreate} className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Category Name
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={createData.name}
                                            onChange={(e) => setCreateData('name', e.target.value)}
                                            className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
                                        />
                                        {createErrors.name && <div className="mt-1 text-sm text-red-500">{createErrors.name}</div>}
                                    </div>

                                    <div>
                                        <label htmlFor="category_nature" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Category Nature
                                        </label>
                                        <select
                                            id="category_nature"
                                            name="category_nature"
                                            value={createData.category_nature}
                                            onChange={(e) => setCreateData('category_nature', e.target.value)}
                                            className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
                                        >
                                            <option value="none">None</option>
                                            <option value="want">Want</option>
                                            <option value="must">Must</option>
                                            <option value="need">Need</option>
                                        </select>
                                        {createErrors.category_nature && (
                                            <div className="mt-1 text-sm text-red-500">{createErrors.category_nature}</div>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="category_icon" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Category Icon
                                        </label>
                                        <input
                                            type="text"
                                            id="category_icon"
                                            name="category_icon"
                                            value={createData.category_icon}
                                            onChange={(e) => setCreateData('category_icon', e.target.value)}
                                            className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
                                        />
                                        {createErrors.category_icon && <div className="mt-1 text-sm text-red-500">{createErrors.category_icon}</div>}
                                    </div>

                                    <div>
                                        <label htmlFor="color" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Color
                                        </label>
                                        <input
                                            type="color"
                                            id="color"
                                            name="color"
                                            value={createData.color}
                                            onChange={(e) => setCreateData('color', e.target.value)}
                                            className="block w-full rounded-md border border-gray-300 bg-neutral-100 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm dark:bg-neutral-900"
                                        />
                                        {createErrors.color && <div className="mt-1 text-sm text-red-500">{createErrors.color}</div>}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={createProcessing}
                                        className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:bg-blue-300"
                                    >
                                        {createProcessing ? 'Processing...' : 'Create Category'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                <br />
                <p className="mt-8 inline-block rounded-sm border-l-4 border-indigo-200 border-r-indigo-500 bg-blue-500/50 px-2 py-2 text-blue-600/50 italic dark:bg-green-700/20 dark:text-sky-400/50">
                    Total Category: <span className="">{categories.length}</span>
                </p>

                {/* Table */}
                <div className="mt-6 flex flex-col">
                    <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 sm:px-6 lg:px-8">
                            <div className="overflow-hidden">
                                <table className="text-surface min-w-full table-auto text-left text-sm font-light dark:bg-gray-800">
                                    <thead className="border-b border-neutral-200 font-medium dark:border-white/10 dark:bg-gray-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-4">
                                                #
                                            </th>
                                            <th scope="col" className="px-6 py-4">
                                                Name
                                            </th>
                                            <th scope="col" className="px-6 py-4">
                                                Nature
                                            </th>
                                            <th scope="col" className="px-6 py-4">
                                                User
                                            </th>
                                            <th scope="col" className="px-6 py-4">
                                                Icon
                                            </th>
                                            <th scope="col" className="px-6 py-4">
                                                Color
                                            </th>
                                            <th scope="col" className="px-6 py-4">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categories.map((cat, index) => (
                                            <tr
                                                key={cat.id}
                                                className="border-b border-neutral-200 transition duration-300 ease-in-out dark:border-white/10"
                                            >
                                                <td className="px-6 py-4 font-medium whitespace-nowrap">{index + 1}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{cat.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{cat.category_nature}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{cat.user.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">{cat.category_icon || 'N/A'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {cat.color || 'N/A'}
                                                    <div
                                                        style={{
                                                            backgroundColor: cat.color || '#ffffff',
                                                            width: '40px',
                                                            height: '20px',
                                                            borderRadius: '10px',
                                                        }}
                                                    ></div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <button
                                                        onClick={() => setModal({ isOpen: true, type: 'show', category: cat })}
                                                        className="mr-2 cursor-pointer rounded bg-blue-500 px-2 py-1 text-white hover:bg-blue-600"
                                                    >
                                                        View
                                                    </button>
                                                    <button
                                                        onClick={() => setModal({ isOpen: true, type: 'edit', category: cat })}
                                                        className="mr-2 cursor-pointer rounded bg-yellow-500 px-2 py-1 text-white hover:bg-yellow-600"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(cat.id)}
                                                        className="cursor-pointer rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Show/Edit Modal */}
                {modal.isOpen && (
                    <div
                        className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center"
                        onClick={() => setModal({ isOpen: false, type: '', category: null })}
                    >
                        <div
                            className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {modal.type === 'show' && (
                                <ShowModal category={modal.category} onClose={() => setModal({ isOpen: false, type: '', category: null })} />
                            )}
                            {modal.type === 'edit' && (
                                <EditModal category={modal.category} onClose={() => setModal({ isOpen: false, type: '', category: null })} />
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

const ShowModal = ({ category, onClose }: { category: Category; onClose: () => void }) => (
    <div>
        <h3 className="mb-4 border border-b-1 border-gray-600 text-lg font-bold">Category Details</h3>
        <p>
            <strong>Name:</strong> {category.name}
        </p>
        <p>
            <strong>Nature:</strong> {category.category_nature}
        </p>
        <p>
            <strong>Icon:</strong> {category.category_icon || 'N/A'}
        </p>
        <p>
            <strong>Color:</strong> {category.color || 'N/A'}
            <div
                style={{
                    backgroundColor: category.color || '#ffffff',
                    width: '70px',
                    height: '20px',
                    borderRadius: '10px',
                    marginLeft: '50px',
                }}
            ></div>
        </p>

        <button onClick={onClose} className="mt-4 rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
            Close
        </button>
    </div>
);

interface Category {
    id: number;
    name: string;
    category_nature: string;
    category_icon?: string;
    color?: string;
}

const EditModal = ({ category, onClose }: { category: Category; onClose: () => void }) => {
    const { data, setData, put, processing, errors } = useForm({
        name: category.name,
        category_nature: category.category_nature,
        category_icon: category.category_icon || '',
        color: category.color || '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(`/walletcat/${category.id}`, {
            onSuccess: () => onClose(),
        });
    };

    return (
        <form onSubmit={submit}>
            <h3 className="mb-4 text-lg font-bold">Edit Category</h3>
            <div className="mb-4">
                <label className="mb-1 block">Category Name</label>
                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded border p-2" />
                {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
            </div>
            <div className="mb-4">
                <label className="mb-1 block">Category Nature</label>
                <select
                    value={data.category_nature}
                    onChange={(e) => setData('category_nature', e.target.value)}
                    className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                >
                    <option value="none">None</option>
                    <option value="want">Want</option>
                    <option value="must">Must</option>
                    <option value="need">Need</option>
                </select>
                {errors.category_nature && <div className="text-sm text-red-500">{errors.category_nature}</div>}
            </div>
            <div className="mb-4">
                <label className="mb-1 block">Category Icon</label>
                <input
                    type="text"
                    value={data.category_icon}
                    onChange={(e) => setData('category_icon', e.target.value)}
                    className="w-full rounded border p-2"
                />
                {errors.category_icon && <div className="text-sm text-red-500">{errors.category_icon}</div>}
            </div>
            <div className="mb-4">
                <label className="mb-1 block">Color</label>
                <input type="color" value={data.color} onChange={(e) => setData('color', e.target.value)} className="w-full rounded border p-2" />
                {errors.color && <div className="text-sm text-red-500">{errors.color}</div>}
            </div>
            <div className="flex justify-end">
                <button type="submit" disabled={processing} className="mr-2 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
                    Update
                </button>
                <button type="button" onClick={onClose} className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
                    Cancel
                </button>
            </div>
        </form>
    );
};
