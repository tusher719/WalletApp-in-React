// resources/js/pages/wallets/components/CategoryTable.tsx

import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { CategoryTableProps } from '../types';
import IconDisplay from './IconDisplay';

export default function CategoryTable({ categories, onView, onEdit, onDelete }: CategoryTableProps) {
    return (
        <div className="mt-6 overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-700">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-700">
                    <thead className="bg-neutral-50 dark:bg-neutral-800">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                #
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                Nature
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                User
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                Icon
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                Color
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 bg-white dark:divide-neutral-700 dark:bg-neutral-900">
                        {categories.map((cat, index) => (
                            <tr
                                key={cat.id}
                                className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800"
                            >
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-neutral-900 dark:text-neutral-100">
                                    {index + 1}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                                    {cat.name}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-neutral-600 dark:text-neutral-400">
                                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                                        cat.category_nature === 'must' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                        cat.category_nature === 'need' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                                        cat.category_nature === 'want' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                        'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200'
                                    }`}>
                                        {cat.category_nature}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-neutral-600 dark:text-neutral-400">
                                    {cat.user.name}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-neutral-600 dark:text-neutral-400">
                                    <div className="flex items-center gap-2">
                                        <IconDisplay iconName={cat.category_icon} size="md" className="text-neutral-700 dark:text-neutral-300" />
                                        <span className="text-xs text-neutral-500">{cat.category_icon || 'None'}</span>
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="h-6 w-12 rounded border border-neutral-300 dark:border-neutral-600"
                                            style={{ backgroundColor: cat.color || '#e5e7eb' }}
                                        />
                                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                            {cat.color || '—'}
                                        </span>
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => onView(cat)}
                                            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            View
                                        </button>
                                        <button
                                            onClick={() => onEdit(cat)}
                                            className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => onDelete(cat.id)}
                                            className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
