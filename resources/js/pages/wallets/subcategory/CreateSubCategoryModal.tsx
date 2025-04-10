import { useForm } from '@inertiajs/react';

interface Category {
    id: number;
    name: string;
}

interface CreateSubCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: Category[];
}

export default function CreateSubCategoryModal({ isOpen, onClose, categories }: CreateSubCategoryModalProps) {
    const { data, setData, post, errors, processing } = useForm({
        category_id: categories[0]?.id || 0,
        name: '',
        nature: 'none',
        subcat_icon: '',
        color: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/walletsubcat', {
            onSuccess: () => onClose(),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Create Subcategory</h3>
                <form onSubmit={submit} className="grid grid-cols-1 gap-4">
                    <div>
                        <label htmlFor="mb-1 block">Parent Category</label>
                        <select
                            id="category_id"
                            value={data.category_id}
                            onChange={(e) => setData('category_id', parseInt(e.target.value))}
                            className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        {errors.category_id && <div className="text-red-500">{errors.category_id}</div>}
                    </div>

                    <div>
                        <label htmlFor="mb-1 block">Name</label>
                        <input
                            type="text"
                            id="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="w-full rounded border p-2"
                        />
                        {errors.name && <div className="text-red-500">{errors.name}</div>}
                    </div>

                    <div>
                        <label htmlFor="mb-1 block">Nature</label>
                        <select
                            id="nature"
                            value={data.nature}
                            onChange={(e) => setData('nature', e.target.value)}
                            className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="none">None</option>
                            <option value="want">Want</option>
                            <option value="must">Must</option>
                            <option value="need">Need</option>
                        </select>
                        {errors.nature && <div className="text-red-500">{errors.nature}</div>}
                    </div>
                    <div>
                        <label htmlFor="mb-1 block">Icon</label>
                        <input
                            type="text"
                            id="subcat_icon"
                            value={data.subcat_icon}
                            onChange={(e) => setData('subcat_icon', e.target.value)}
                            className="w-full rounded border p-2"
                        />
                        {errors.subcat_icon && <div className="text-red-500">{errors.subcat_icon}</div>}
                    </div>
                    <div>
                        <label htmlFor="mb-1 block">Color</label>
                        <input
                            type="color"
                            id="color"
                            value={data.color}
                            onChange={(e) => setData('color', e.target.value)}
                            className="w-full rounded border p-2"
                        />
                        {errors.color && <div className="text-red-500">{errors.color}</div>}
                    </div>
                    <button type="submit" disabled={processing} className="rounded bg-blue-500 px-4 py-2 text-white">
                        {processing ? 'Creating...' : 'Create Subcategory'}
                    </button>
                </form>
            </div>
        </div>
    );
}
