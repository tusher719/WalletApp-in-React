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
            Inertia.delete(`/wallets/tag/${id}`);
        }
    };

    return (
        <table className="min-w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
                <tr>
                    <th className="border border-gray-300 px-4 py-2">#</th>
                    <th className="border border-gray-300 px-4 py-2">Name</th>
                    <th className="border border-gray-300 px-4 py-2">Slug</th>
                    <th className="border border-gray-300 px-4 py-2">Icon</th>
                    <th className="border border-gray-300 px-4 py-2">Color</th>
                    <th className="border border-gray-300 px-4 py-2">Status</th>
                    <th className="border border-gray-300 px-4 py-2">User</th>
                    <th className="border border-gray-300 px-4 py-2">Actions</th>
                </tr>
            </thead>
            <tbody>
                {tags.map((tag, index) => (
                    <tr key={tag.id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2">{index + 1}</td>
                        <td className="border border-gray-300 px-4 py-2">{tag.name}</td>
                        <td className="border border-gray-300 px-4 py-2">{tag.slug}</td>
                        <td className="border border-gray-300 px-4 py-2">{tag.icon || 'N/A'}</td>
                        <td className="border border-gray-300 px-4 py-2">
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
                        <td className="border border-gray-300 px-4 py-2">{tag.status}</td>
                        <td className="border border-gray-300 px-4 py-2">{tag.user.name}</td>
                        <td className="border border-gray-300 px-4 py-2">
                            <button onClick={() => onShow(tag)} className="mr-2 rounded bg-blue-500 px-2 py-1 text-white hover:bg-blue-600">
                                View
                            </button>
                            <button onClick={() => onEdit(tag)} className="mr-2 rounded bg-yellow-500 px-2 py-1 text-white hover:bg-yellow-600">
                                Edit
                            </button>
                            <button onClick={() => handleDelete(tag.id)} className="rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600">
                                Delete
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
