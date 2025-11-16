// resources/js/pages/wallets/Records/Components/RecordCard.tsx
// VERSION: 2.0 - Clean Card Component
// LAST UPDATED: 2025-01-16

import React from 'react';
import { TrendingUp, TrendingDown, ArrowRightLeft, Edit2, Trash2, Eye } from 'lucide-react';
import * as Icon from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Account {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
    category_icon: string;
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
    subcategory?: any;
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
        income: { icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
        expense: { icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
        transfer: { icon: ArrowRightLeft, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    };

    const config = typeConfig[record.type];
    const TypeIcon = config.icon;

    return (
        <Card className="group p-3 transition-all hover:shadow-md">
            <div className="flex items-start gap-3">
                {/* Type Icon */}
                <div className={`rounded-lg p-2 ${config.bg}`}>
                    <TypeIcon className={`h-4 w-4 ${config.color}`} />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                                {record.category.name}
                            </p>
                            <p className="truncate text-xs text-gray-500">
                                {record.account.name}
                                {record.type === 'transfer' && record.to_account && (
                                    <> → {record.to_account.name}</>
                                )}
                            </p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                            <p className={`text-sm font-bold ${config.color}`}>
                                {record.type === 'expense' && '-'}
                                {record.type === 'income' && '+'}
                                ৳{Number(record.amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                    </div>

                    {/* Note */}
                    {record.note && (
                        <p className="mt-1 line-clamp-1 text-xs text-gray-600 dark:text-gray-400">
                            {record.note}
                        </p>
                    )}

                    {/* Tags & Status */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        {record.status !== 'completed' && (
                            <Badge variant="outline" className="text-xs">
                                {record.status}
                            </Badge>
                        )}
                        {record.tags.slice(0, 3).map(tag => {
                            const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                            return (
                                <Badge
                                    key={tag.id}
                                    className="text-xs"
                                    style={{
                                        backgroundColor: tag.color + '20',
                                        borderColor: tag.color + '40',
                                        color: tag.color
                                    }}
                                >
                                    <TagIcon className="mr-1 h-3 w-3" />
                                    {tag.name}
                                </Badge>
                            );
                        })}
                        {record.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{record.tags.length - 3}
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onShow(record)}
                        className="h-7 w-7 p-0"
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(record)}
                        className="h-7 w-7 p-0"
                    >
                        <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(record.id)}
                        className="h-7 w-7 p-0 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </Card>
    );
}
