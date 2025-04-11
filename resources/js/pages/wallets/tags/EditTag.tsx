// resources/js/Pages/Wallets/Tag/Edit.tsx
import { useForm } from '@inertiajs/react';

interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    user: { name: string };
}

interface EditTagProps {
    isOpen: boolean;
    onClose: () => void;
    tag: Tag;
}

export default function EditTag({ isOpen, onClose, tag }: EditTagProps) {
    const { data, setData, put, errors, processing } = useForm({
        name: tag.name,
        icon: tag.icon || '',
        color: tag.color || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/wallets/tag/${tag.id}`, {
            onSuccess: () => onClose(),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black" onClick={onClose}>
            <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold">Edit Tag</h3>
                <form onSubmit={submit} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium">Tag Name</label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.name && <div className="text-sm text-red-500">{errors.name}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Icon</label>
                        <input
                            type="text"
                            value={data.icon}
                            onChange={(e) => setData('icon', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.icon && <div className="text-sm text-red-500">{errors.icon}</div>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Color</label>
                        <input
                            type="color"
                            value={data.color || '#000000'}
                            onChange={(e) => setData('color', e.target.value)}
                            className="mt-1 w-full rounded border p-2"
                        />
                        {errors.color && <div className="text-sm text-red-500">{errors.color}</div>}
                    </div>
                    <div className="flex justify-end space-x-2">
                        <button type="submit" disabled={processing} className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
                            {processing ? 'Saving...' : 'Save'}
                        </button>
                        <button type="button" onClick={onClose} className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
