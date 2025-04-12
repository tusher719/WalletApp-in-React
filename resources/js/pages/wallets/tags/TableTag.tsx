// resources/js/Pages/Wallets/Tag/TableTag.tsx
import { Inertia } from '@inertiajs/inertia';

interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    user: { name: string };
}

interface TableTagProps {
    tags: Tag[];
    onShow: (tag: Tag) => void;
    onEdit: (tag: Tag) => void;
}

export default function TableTag({ tags, onShow, onEdit }: TableTagProps) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this tag?')) {
            Inertia.delete(`/wallettags/${id}`);
        }
    };

    return (
        <div className="mt-6 flex flex-col">
            <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 sm:px-6 lg:px-8">
                    <div className="overflow-hidden">
                        <p className="mb-4 inline-block rounded-sm border-l-4 border-indigo-200 border-r-indigo-500 bg-blue-500/50 px-2 py-2 text-blue-600/50 italic dark:bg-green-700/20 dark:text-sky-400/50">
                            Total SubCategory: <span className="">{tags.length}</span>
                        </p>

                        <table className="text-surface min-w-full table-auto text-left text-sm font-light dark:bg-gray-800 dark:text-white">
                            <thead className="border-b-2 border-gray-300/80 bg-gray-100 font-medium dark:border-l-blue-300 dark:bg-gray-700">
                                <tr>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">#</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Name</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Icon</th>
                                    <th className="border-r-2 border-gray-300/20 px-4 py-2">Color</th>
                                    <th className="border-gray-300/20 px-4 py-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tags.map((tag, index) => (
                                    <tr key={tag.id} className="hover:bg-gray-50/10 dark:hover:bg-gray-100/20">
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{index + 1}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{tag.name}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">{tag.icon || 'N/A'}</td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">
                                            {tag.color || 'N/A'}
                                            <div
                                                style={{
                                                    backgroundColor: tag.color || '#ffffff',
                                                    width: '20px',
                                                    height: '20px',
                                                    display: 'inline-block',
                                                    marginLeft: '8px',
                                                    borderRadius: '4px',
                                                }}
                                            ></div>
                                        </td>
                                        <td className="border-b-2 border-gray-300/20 px-4 py-2">
                                            <button
                                                onClick={() => onShow(tag)}
                                                className="mr-2 rounded bg-blue-500 px-2 py-1 text-white hover:bg-blue-600"
                                            >
                                                View
                                            </button>
                                            <button
                                                onClick={() => onEdit(tag)}
                                                className="mr-2 rounded bg-yellow-500 px-2 py-1 text-white hover:bg-yellow-600"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(tag.id)}
                                                className="rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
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
    );
}
