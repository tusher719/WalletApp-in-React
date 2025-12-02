// resources/js/pages/wallets/Records/Components/RecordCard.tsx
// VERSION: 6.0 - Responsive Grid Layout
// LAST UPDATED: 2025-01-17
// LAYOUT: Icon | Category | Account | Note | Tags | Amount | Actions (Responsive)

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import * as Icon from 'lucide-react';
import { ArrowRight, ArrowRightLeft, Edit2, Eye, Trash2, TrendingDown, TrendingUp } from 'lucide-react';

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
    icon: string;
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    note?: string;
    status: string;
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
    onDelete: (id: number) => void;
}

export default function RecordCard({ record, onEdit, onShow, onDelete }: Props) {
    const typeConfig = {
        income: {
            icon: TrendingUp,
            badge: 'bg-green-500',
            amountColor: 'text-green-700 dark:text-green-400',
        },
        expense: {
            icon: TrendingDown,
            badge: 'bg-red-500',
            amountColor: 'text-red-700 dark:text-red-400',
        },
        transfer: {
            icon: ArrowRightLeft,
            badge: 'bg-blue-500',
            amountColor: 'text-blue-700 dark:text-blue-400',
        },
    };

    const config = typeConfig[record.type];
    const TypeIcon = config.icon;
    const CategoryIcon = (Icon as any)[record.category.category_icon] || Icon.Circle;
    const AccountIcon = (Icon as any)[record.account.icon] || Icon.Wallet;
    const ToAccountIcon = record.to_account ? (Icon as any)[record.to_account.icon] || Icon.Wallet : null;

    return (
        <Card
            className="group border-l-4 px-0.5 py-0.5 transition-all hover:shadow-md"
            style={{ borderLeftColor: record.category.color }}
        >
            {/* ✅ Responsive Grid: Mobile Stack, Desktop Grid */}
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-12 lg:gap-4 lg:items-center">

                {/* ✅ 1. Category Icon + Status Badge (Mobile: Full Width, Desktop: 1 col) */}
                <div className="flex items-center gap-2 lg:col-span-1 lg:justify-center">
                    <div className="relative flex-shrink-0">
                        <div
                            className="flex h-8 w-8 items-center justify-center rounded-sm shadow-sm transition-transform group-hover:scale-105"
                            style={{
                                backgroundColor: record.category.color + '20',
                                borderColor: record.category.color + '40',
                                borderWidth: '1px',
                            }}
                        >
                            <CategoryIcon className="h-4 w-4" style={{ color: record.category.color }} />
                        </div>

                        {/* Type Badge */}
                        <div
                            className={`absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full ${config.badge} shadow-md ring-2 ring-white dark:ring-gray-900`}
                        >
                            <TypeIcon className="h-2 w-2 text-white" />
                        </div>
                    </div>

                    {/* Show category name on mobile only */}
                    <div className="flex-1 lg:hidden">
                        <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                            {record.category.name}
                        </h3>
                        {record.subcategory && (
                            <p className="truncate text-xs font-medium text-gray-600 dark:text-gray-400">
                                {record.subcategory.name}
                            </p>
                        )}
                    </div>
                </div>

                {/* ✅ 2. Category Name + Subcategory (Desktop Only: 1 col) */}
                <div className="hidden lg:flex lg:col-span-1 lg:flex-col lg:justify-center">
                    <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                        {record.category.name}
                    </h3>
                    {record.subcategory && (
                        <p className="truncate text-xs font-medium text-gray-600 dark:text-gray-400">
                            {record.subcategory.name}
                        </p>
                    )}
                </div>

                {/* ✅ 3. Account Info (Mobile: Full Width, Desktop: 2 cols) */}
                <div className="flex flex-wrap items-center gap-1 lg:col-span-2">
                    <div
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-normal"
                        style={{
                            backgroundColor: record.account.color + '15',
                            borderColor: record.account.color + '30',
                            borderWidth: '0.5px',
                            color: record.account.color,
                        }}
                    >
                        <AccountIcon className="h-3 w-3" />
                        <span>{record.account.name}</span>
                    </div>

                    {/* Transfer: Arrow + Destination Account */}
                    {record.type === 'transfer' && record.to_account && (
                        <>
                            <ArrowRight className="h-3 w-3 text-gray-400" />
                            <div
                                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-normal"
                                style={{
                                    backgroundColor: record.to_account.color + '15',
                                    borderColor: record.to_account.color + '30',
                                    borderWidth: '0.5px',
                                    color: record.to_account.color,
                                }}
                            >
                                {ToAccountIcon && <ToAccountIcon className="h-3 w-3" />}
                                <span>{record.to_account.name}</span>
                            </div>
                        </>
                    )}
                </div>

                {/* ✅ 4. Note/Comment (Mobile: Full Width, Desktop: 2 cols) */}
                <div className="lg:col-span-2">
                    {record.note ? (
                        <p className="line-clamp-1 text-xs italic text-gray-600 dark:text-gray-400">
                            💬 {record.note}
                        </p>
                    ) : (
                        <p className="text-xs italic text-gray-400 dark:text-gray-500">
                            No note
                        </p>
                    )}
                </div>

                {/* ✅ 5. Tags + Status (Mobile: Full Width, Desktop: 3 cols) */}
                <div className="flex flex-wrap items-center gap-1 lg:col-span-3">
                    {/* Tags */}
                    {record.tags.slice(0, 2).map((tag) => {
                        const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                        return (
                            <Badge
                                key={tag.id}
                                className="text-xs font-medium"
                                style={{
                                    backgroundColor: tag.color + '20',
                                    borderColor: tag.color + '40',
                                    color: tag.color,
                                }}
                            >
                                <TagIcon className="h-3 w-3" />
                                {tag.name}
                            </Badge>
                        );
                    })}

                    {/* More Tags Indicator */}
                    {record.tags.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                            +{record.tags.length - 2}
                        </Badge>
                    )}
                </div>

                {/* ✅ 6. Amount (Mobile: Full Width, Desktop: 2 cols) */}
                <div className="flex items-center justify-between lg:col-span-2 lg:justify-end">
                    <div className="flex flex-col items-end">
                        <p className={`text-base font-bold ${config.amountColor}`}>
                            {record.type === 'expense' && '-'}
                            {record.type === 'income' && '+'}
                            ৳{Number(record.amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                        </p>
                        <span className="text-[10px] font-medium uppercase text-gray-400">
                            {record.type}
                            <span className=''>
                                {/* Status Badge (if not completed) */}
                                {record.status !== 'completed' && (
                                    <Badge
                                        variant="outline"
                                        className="text-[10px] text-gray-500 border-0"
                                    >
                                        <span className=' mr-1'>|</span>
                                        {record.status === 'pending' && '⏳'}
                                        {record.status === 'cancelled' && '❌'}
                                    </Badge>
                                )}
                            </span>
                        </span>


                    </div>
                </div>

                {/* ✅ 7. Action Buttons (Mobile: Full Width, Desktop: 1 col) */}
                <div className="flex items-center justify-end gap-1 lg:col-span-1 lg:flex-col lg:gap-1 lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onShow(record)}
                        className="h-7 w-7 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                        title="View Details"
                    >
                        <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(record)}
                        className="h-7 w-7 p-0 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                        title="Edit"
                    >
                        <Edit2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(record.id)}
                        className="h-7 w-7 p-0 hover:bg-red-100 dark:hover:bg-red-900/30"
                        title="Delete"
                    >
                        <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </Button>
                </div>
            </div>
        </Card>
    );
}
