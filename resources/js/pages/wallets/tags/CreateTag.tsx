// resources/js/Pages/Wallets/Tag/CreateTag.tsx
import { useForm } from '@inertiajs/react';

interface CreateTagProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CreateTag({ isOpen, onClose }: CreateTagProps) {
    const { data, setData, post, errors, processing, reset } = useForm({
        name: '',
        icon: '',
        color: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/wallettags', {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    if (!isOpen) return null;

    return (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="w-full max-w-md rounded-lg p-6 shadow-lg dark:bg-green-300/20" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold">Create Tag</h3>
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
