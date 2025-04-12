interface SubCategory {
    id: number;
    name: string;
    category: { name: string };
    nature: string;
    user: { name: string };
    subcat_icon?: string;
    color?: string;
}

interface SubCategoryTableProps {
    subcategories: SubCategory[];
    onView: (subcategory: SubCategory) => void;
    onEdit: (subcategory: SubCategory) => void;
    onDelete: (id: number) => void;
}

export default function SubCategoryTable({ subcategories, onView, onEdit, onDelete }: SubCategoryTableProps) {
    // Group subcategories by category name
    const groupedSubcategories = subcategories.reduce(
        (acc, subcat) => {
            const categoryName = subcat.category.name;
            if (!acc[categoryName]) {
                acc[categoryName] = [];
            }
            acc[categoryName].push(subcat);
            return acc;
        },
        {} as Record<string, SubCategory[]>,
    );

    return (
        <div className="mt-6 flex flex-col">
            <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 sm:px-6 lg:px-8">
                    <div className="overflow-hidden">
                        <p className="mb-4 inline-block rounded-sm border-l-4 border-indigo-200 border-r-indigo-500 bg-blue-500/50 px-2 py-2 text-blue-600/50 italic dark:bg-green-700/20 dark:text-sky-400/50">
                            Total SubCategory: <span className="">{subcategories.length}</span>
                        </p>

                        <table className="text-surface min-w-full table-auto text-left text-sm font-light dark:bg-gray-800 dark:text-white">
                            <thead className="border-b border-neutral-200 bg-gray-100 font-medium dark:border-white/10 dark:bg-gray-700">
                                <tr>
                                    <th scope="col" className="px-6 py-4">
                                        #
                                    </th>
                                    <th scope="col" className="px-6 py-4">
                                        Parent Category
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
                                {Object.entries(groupedSubcategories).map(([categoryName, subcats], groupIndex) =>
                                    subcats.map((subcat, index) => (
                                        <tr
                                            key={subcat.id}
                                            className="border-b border-neutral-200 transition duration-300 ease-in-out dark:border-white/10"
                                        >
                                            {index === 0 && (
                                                <>
                                                    <td className="px-6 py-4 font-medium whitespace-nowrap" rowSpan={subcats.length}>
                                                        {groupIndex + 1}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap" rowSpan={subcats.length}>
                                                        {categoryName}
                                                    </td>
                                                </>
                                            )}
                                            <td className="px-6 py-4 whitespace-nowrap">{subcat.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">{subcat.nature}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">{subcat.user.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">{subcat.subcat_icon || 'N/A'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {subcat.color || 'N/A'}
                                                <div
                                                    style={{
                                                        backgroundColor: subcat.color || '#ffffff',
                                                        width: '40px',
                                                        height: '20px',
                                                        borderRadius: '10px',
                                                    }}
                                                ></div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <button
                                                    onClick={() => onView(subcat)}
                                                    className="mr-2 cursor-pointer rounded bg-blue-500 px-2 py-1 text-white hover:bg-blue-600"
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => onEdit(subcat)}
                                                    className="mr-2 cursor-pointer rounded bg-yellow-500 px-2 py-1 text-white hover:bg-yellow-600"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => onDelete(subcat.id)}
                                                    className="cursor-pointer rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    )),
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
