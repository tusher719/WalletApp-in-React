// resources/js/Pages/wallets/colors/ShowColor.tsx

interface Color {
    id: number;
    color_name?: string;
    color_code: string;
    color_slug?: string;
    user: { id: number; name: string };
}

interface ShowColorProps {
    isOpen: boolean;
    onClose: () => void;
    color: Color;
}

export default function ShowColor({ isOpen, onClose, color }: ShowColorProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-100/50" onClick={onClose}>
            <div className="w-full max-w-md rounded-lg p-6 shadow-lg dark:bg-gray-800" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-xl font-semibold">Color Details</h3>

                <div className="relative overflow-x-auto sm:rounded-lg">
                    <table className="w-full text-left text-sm text-gray-500 rtl:text-right dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-3">
                                    Attribute
                                </th>
                                <th className="bg-gray-50 px-6 py-3 dark:bg-gray-800 ">
                                    Value
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="px-6 py-4">
                                <td className="px-6 py-4">ID</td>
                                <td className="bg-gray-50 px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:bg-gray-800 dark:text-white">{color.id}</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4">User ID</td>
                                <td className="bg-gray-50 px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:bg-gray-800 dark:text-white">{color.user.name || 'N/A'}</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4">Color Name</td>
                                <td className="bg-gray-50 px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:bg-gray-800 dark:text-white">{color.color_name || 'N/A'}</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4">Color Code</td>
                                <td className="bg-gray-50 px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:bg-gray-800 dark:text-white">{color.color_code || 'N/A'}</td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4">Color Code Preview</td>
                                <td className="bg-gray-50 px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:bg-gray-800 dark:text-white">
                                    {color.color_code && (
                                        <div
                                            style={{
                                                backgroundColor: color.color_code,
                                                width: '100px',
                                                height: '20px',
                                                display: 'inline-block',
                                            }}
                                        ></div>
                                    )}
                                </td>
                            </tr>
                            <tr>
                                <td className="px-6 py-4">Color Slug</td>
                                <td className="bg-gray-50 px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:bg-gray-800 dark:text-white">{color.color_slug || 'N/A'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* <div className="mt-4 space-y-2">
                    <table>
                        <thead>
                            <tr>
                                <th className="px-4 py-2">Attribute</th>
                                <th className="px-4 py-2">Value</th>
                            </tr>
                        </thead>
                        <tbody className=''>
                            <tr>
                                <td className="border px-4 py-2">ID</td>
                                <td className="border px-4 py-2">{color.id}</td>
                            </tr>
                            <tr>
                                <td className="border px-4 py-2">User ID</td>
                                <td className="border px-4 py-2">{color.user.name  || 'N/A'}</td>
                            </tr>
                            <tr>
                                <td className="border px-4 py-2">Color Name</td>
                                <td className="border px-4 py-2">{color.color_name || 'N/A'}</td>
                            </tr>
                            <tr>
                                <td className="border px-4 py-2">Color Code</td>
                                <td className="border px-4 py-2">{color.color_code || 'N/A'}</td>
                            </tr>
                            <tr>
                                <td className="border px-4 py-2">Color Code Preview</td>
                                <td className="border px-4 py-2">
                                    {color.color_code && (
                                        <div
                                            style={{
                                                backgroundColor: color.color_code,
                                                width: '100px',
                                                height: '20px',
                                                display: 'inline-block',
                                            }}
                                        ></div>
                                    )}
                                </td>
                            </tr>
                            <tr>
                                <td className="border px-4 py-2">Color Slug</td>
                                <td className="border px-4 py-2">{color.color_slug || 'N/A'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div> */}
                <button onClick={onClose} className="mt-4 cursor-pointer rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600">
                    Close
                </button>
            </div>
        </div>
    );
}
