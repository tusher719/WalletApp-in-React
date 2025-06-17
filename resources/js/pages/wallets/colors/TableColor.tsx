// resources/js/Pages/wallets/colors/TableColor.tsx
import { Inertia } from '@inertiajs/inertia';
import { Palette } from 'lucide-react';

interface Color {
    id: number;
    user: { name: string };
    color_name: string;
    color_code: string;
    color_slug: string;
}

interface TableColorProps {
    Colors: Color[];
    onShow: (Color: Color) => void;
    onEdit: (Color: Color) => void;
}

export default function TableColor({ Colors, onShow, onEdit }: TableColorProps) {
    const handleDelete = (id: number, colorName?: string) => {
        if (confirm('Are you sure you want to delete this color?')) {
            Inertia.delete(`/colors/${id}`);
        }
    };

    return (
        <div className="mt-6 flex flex-col">
            <div className="overflow-x-auto sm:rounded-lg">
                <div className="inline-block min-w-full py-2 sm:px-6 lg:px-8">
                    <div className="overflow-hidden">
                        {/* <p className="mb-4 inline-block rounded-sm border-l-4 border-indigo-200 border-r-indigo-500 bg-blue-500/50 px-2 py-2 text-blue-600/50 italic dark:bg-green-700/20 dark:text-sky-400/50">
                            Total Colors: <span className="">{Colors.length}</span>
                        </p> */}

                        <button
                            type="button"
                            className="relative mt-3 mb-4 inline-flex items-center rounded-lg bg-blue-700 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 focus:outline-none dark:bg-blue-600/20 border-l-4 border-blue-700 border-r-indigo-500 dark:hover:bg-blue-700 dark:focus:bg-blue-700">
                            <Palette className="mr-2 h-5 w-5" />
                            Colors
                            <div className="absolute -end-2 -top-2 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-red-500 text-xs font-bold text-white dark:border-gray-900">
                                {Colors.length}
                            </div>
                        </button>

                        <div className="relative overflow-x-auto sm:rounded-lg">
                            <div className="bg-white px-2 py-2 pb-4 dark:bg-gray-900">
                                <label htmlFor="table-search" className="sr-only">
                                    Search
                                </label>
                                <div className="relative mt-1">
                                    <div className="rtl:inset-r-0 pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
                                        <svg
                                            className="h-4 w-4 text-gray-500 dark:text-gray-400"
                                            aria-hidden="true"
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                stroke="currentColor"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
                                            />
                                        </svg>
                                    </div>
                                    <input
                                        type="text"
                                        id="table-search"
                                        className="block w-80 rounded-lg border border-gray-300 bg-gray-50 ps-10 pt-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                                        placeholder="Search for items"
                                    />
                                </div>
                            </div>

                            <table className="w-full text-left text-sm text-gray-500 rtl:text-right dark:text-gray-400">
                                <thead className="bg-gray-50 text-xs text-gray-700 uppercase dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">
                                            ID
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Auth Name
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Color Name
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Color Code
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Preview
                                        </th>
                                        <th scope="col" className="px-6 py-3">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Colors.length > 0 ? (
                                        Colors.map((color) => (
                                            <tr
                                                key={color.id}
                                                className="border-b border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-600"
                                            >
                                                <th scope="row" className="px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:text-white">
                                                    {color.id}
                                                </th>
                                                <td className="px-6 py-4">{color.user.name}</td>
                                                <td className="px-6 py-4">{color.color_name || 'N/A'}</td>
                                                <td className="px-6 py-4">{color.color_code}</td>
                                                <td className="px-6 py-4">
                                                    <div className="h-10 w-10" style={{ backgroundColor: color.color_code }} />
                                                </td>
                                                <td className="flex gap-2 px-6 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer text-red-600 hover:text-red-900 dark:text-red-500 dark:hover:text-red-700"
                                                        onClick={() => handleDelete(color.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer text-blue-600 hover:text-blue-900 dark:text-blue-500 dark:hover:text-blue-700"
                                                        onClick={() => onEdit(color)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="cursor-pointer text-green-600 hover:text-green-900 dark:text-green-500 dark:hover:text-green-700"
                                                        onClick={() => onShow(color)}
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-4 text-center">
                                                No colors found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
