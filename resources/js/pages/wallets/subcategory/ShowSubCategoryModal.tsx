interface SubCategory {
    id: number;
    name: string;
    category: { name: string };
    nature: string;
    subcat_icon?: string;
    color?: string;
}

interface ShowSubCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    subcategory: SubCategory;
}

export default function ShowSubCategoryModal({ isOpen, onClose, subcategory }: ShowSubCategoryModalProps) {
    if (!isOpen) return null;

    return (
        <div className="bg-opacity-25 fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
            <div className="relative w-full max-w-md rounded-lg bg-white p-4 shadow dark:bg-gray-700" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Subcategory Details</h3>
                <div className="mt-4 grid grid-cols-1 gap-2">
                    <p>
                        <strong>Name:</strong> {subcategory.name}
                    </p>
                    <p>
                        <strong>Parent Category:</strong> {subcategory.category.name}
                    </p>
                    <p>
                        <strong>Nature:</strong> {subcategory.nature}
                    </p>
                    <p>
                        <strong>Icon:</strong> {subcategory.subcat_icon || 'N/A'}
                    </p>
                    <p>
                        <strong>Color:</strong> {subcategory.color || 'N/A'}
                    </p>
                </div>
                <button onClick={onClose} className="mt-4 rounded bg-gray-500 px-4 py-2 text-white">
                    Close
                </button>
            </div>
        </div>
    );
}
