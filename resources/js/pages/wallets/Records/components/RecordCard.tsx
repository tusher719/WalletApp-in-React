// resources/js/pages/wallets/Records/Components/RecordCard.tsx

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import {
    TrendingUp,
    TrendingDown,
    ArrowRightLeft,
    Edit2,
    Trash2,
    Eye,
    MoreVertical
} from 'lucide-react';
import * as Icon from 'lucide-react';

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
}

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon: string;
    color: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    note?: string;
    status: string;
    payment_method?: string;
    reference_number?: string;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: Subcategory;
    tags: Tag[];
}

interface Props {
    record: Record;
    onEdit: (record: Record) => void;
    onShow: (record: Record) => void;
    isSelected?: boolean;
    onToggleSelect?: (id: number) => void;
}

export default function RecordCard({ record, onEdit, onShow, isSelected, onToggleSelect }: Props) {
    const [showMenu, setShowMenu] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = () => {
        if (!confirm('Are you sure you want to delete this transaction?')) return;

        setIsDeleting(true);
        router.delete(route('record.destroy', record.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Transaction deleted successfully');
            },
            onError: () => {
                toast.error('Failed to delete transaction');
                setIsDeleting(false);
            },
        });
    };

    const typeConfig = {
        income: {
            icon: TrendingUp,
            color: 'text-green-600',
            bg: 'bg-green-50 dark:bg-green-900/20',
            label: 'Income'
        },
        expense: {
            icon: TrendingDown,
            color: 'text-red-600',
            bg: 'bg-red-50 dark:bg-red-900/20',
            label: 'Expense'
        },
        transfer: {
            icon: ArrowRightLeft,
            color: 'text-blue-600',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            label: 'Transfer'
        }
    };

    const config = typeConfig[record.type];
    const TypeIcon = config.icon;
    const CategoryIcon = Icon[record.category.category_icon as keyof typeof Icon] as any || Icon.Circle;

    return (
        <div className={`bg-white dark:bg-gray-800 rounded-lg border transition-all ${
            isSelected
                ? 'border-blue-500 shadow-md'
                : 'border-gray-200 dark:border-gray-700 hover:shadow-md'
        } p-3`}>
            <div className="flex items-start gap-3">
                {/* Checkbox for selection */}
                {onToggleSelect && (
                    <div className="flex-shrink-0 pt-1">
                        <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onToggleSelect(record.id)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                        />
                    </div>
                )}

                {/* Category Icon */}
                <div
                    className="flex-shrink-0 p-2 rounded-lg"
                    style={{
                        backgroundColor: record.category.color + '20',
                        color: record.category.color
                    }}
                >
                    <CategoryIcon className="w-5 h-5" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {record.category.name}
                                {record.subcategory && (
                                    <span className="text-gray-500 dark:text-gray-400">
                                        {' '} • {record.subcategory.name}
                                    </span>
                                )}
                            </h3>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                                <span className="truncate">{record.account.name}</span>
                                {record.type === 'transfer' && record.to_account && (
                                    <>
                                        <ArrowRightLeft className="w-3 h-3" />
                                        <span className="truncate">{record.to_account.name}</span>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Amount */}
                        <div className="flex-shrink-0 text-right">
                            <div className={`text-base font-semibold ${
                                record.type === 'income' ? 'text-green-600' :
                                record.type === 'expense' ? 'text-red-600' :
                                'text-blue-600'
                            }`}>
                                {record.type === 'expense' && '-'}
                                {record.type === 'income' && '+'}
                                ৳{record.amount.toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                            </div>
                        </div>
                    </div>

                    {/* Note */}
                    {record.note && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1 mb-1">
                            {record.note}
                        </p>
                    )}

                    {/* Tags & Actions */}
                    <div className="flex items-center justify-between gap-2 mt-2">
                        <div className="flex items-center gap-1 flex-wrap">
                            {/* Type Badge */}
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${config.bg} ${config.color}`}>
                                <TypeIcon className="w-3 h-3" />
                                {config.label}
                            </span>

                            {/* Status Badge */}
                            {record.status !== 'completed' && (
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                    record.status === 'pending'
                                        ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                }`}>
                                    {record.status}
                                </span>
                            )}

                            {/* Tags - Improved UI */}
                            {record.tags.length > 0 && (
                                <div className="flex items-center gap-1">
                                    {record.tags.slice(0, 2).map(tag => {
                                        const TagIcon = Icon[tag.icon as keyof typeof Icon] as any || Icon.Tag;
                                        return (
                                            <span
                                                key={tag.id}
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border"
                                                style={{
                                                    backgroundColor: tag.color + '15',
                                                    borderColor: tag.color + '40',
                                                    color: tag.color
                                                }}
                                            >
                                                <TagIcon className="w-3 h-3" />
                                                <span>{tag.name}</span>
                                            </span>
                                        );
                                    })}
                                    {record.tags.length > 2 && (
                                        <span className="text-xs text-gray-500 font-medium px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full">
                                            +{record.tags.length - 2}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => onShow(record)}
                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
                                title="View Details"
                            >
                                <Eye className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => onEdit(record)}
                                className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
                                title="Edit"
                            >
                                <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors disabled:opacity-50"
                                title="Delete"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
