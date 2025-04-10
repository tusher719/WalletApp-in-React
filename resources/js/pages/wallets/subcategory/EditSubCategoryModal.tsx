import { useForm } from '@inertiajs/react';

interface Category {
    id: number;
    name: string;
}

interface SubCategory {
    id: number;
    category_id: number;
    name: string;
    nature: string;
    subcat_icon?: string;
    color?: string;
}

interface EditSubCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    subcategory: SubCategory;
    categories: Category[];
}

export default function EditSubCategoryModal({ isOpen, onClose, subcategory, categories }: EditSubCategoryModalProps) {
    const { data, setData, put, errors, processing } = useForm({
        category_id: subcategory.category_id,
        name: subcategory.name,
        nature: subcategory.nature,
        subcat_icon: subcategory.subcat_icon || '',
        color: subcategory.color || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/walletsubcat/${subcategory.id}`, {
            onSuccess: () => onClose(),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Edit Subcategory</h3>
                <form onSubmit={submit} className="grid grid-cols-1 gap-4">
                    <div>
                        <label htmlFor="category_id">Parent Category</label>
                        <select
                            id="category_id"
                            className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            value={data.category_id}
                            onChange={(e) => setData('category_id', parseInt(e.target.value))}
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
                        <label htmlFor="name">Name</label>
                        <input
                            type="text"
                            id="name"
                            className="w-full rounded border p-2"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        {errors.name && <div className="text-red-500">{errors.name}</div>}
                    </div>
                    <div>
                        <label htmlFor="nature">Nature</label>
                        <select
                            id="nature"
                            className="w-full rounded border bg-white p-2 text-gray-900 dark:bg-gray-700 dark:text-white"
                            value={data.nature}
                            onChange={(e) => setData('nature', e.target.value)}
                        >
                            <option value="none">None</option>
                            <option value="want">Want</option>
                            <option value="must">Must</option>
                            <option value="need">Need</option>
                        </select>
                        {errors.nature && <div className="text-red-500">{errors.nature}</div>}
                    </div>
                    <div>
                        <label htmlFor="subcat_icon">Icon</label>
                        <input
                            type="text"
                            id="subcat_icon"
                            className="w-full rounded border p-2"
                            value={data.subcat_icon}
                            onChange={(e) => setData('subcat_icon', e.target.value)}
                        />
                        {errors.subcat_icon && <div className="text-red-500">{errors.subcat_icon}</div>}
                    </div>
                    <div>
                        <label htmlFor="color">Color</label>
                        <input
                            type="color"
                            className="w-full rounded border p-2"
                            id="color"
                            value={data.color}
                            onChange={(e) => setData('color', e.target.value)}
                        />
                        {errors.color && <div className="text-red-500">{errors.color}</div>}
                    </div>
                    <button type="submit" disabled={processing} className="rounded bg-blue-500 px-4 py-2 text-white">
                        {processing ? 'Updating...' : 'Update Subcategory'}
                    </button>
                </form>
                <button onClick={onClose} className="mt-2 rounded bg-gray-500 px-4 py-2 text-white">
                    Cancel
                </button>
            </div>
        </div>
    );
}
