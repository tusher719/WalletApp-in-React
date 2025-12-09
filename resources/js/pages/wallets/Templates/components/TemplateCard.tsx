// resources/js/pages/wallets/Templates/components/TemplateCard.tsx
// VERSION: 1.0 - Template Display Card

import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Edit2, Trash2, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import * as Icon from 'lucide-react';

interface Account {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Template {
    id: number;
    name: string;
    icon: string;
    color: string;
    type: 'income' | 'expense' | 'transfer';
    default_amount: number;
    account: Account;
    category: Category;
    subcategory?: any;
    to_account?: Account;
    default_note?: string;
    payment_method?: string;
    is_favorite: boolean;
    usage_count: number;
    tags: Tag[];
}

interface Props {
    template: Template;
    onEdit: (template: Template) => void;
    onDelete: (template: Template) => void;
    onToggleFavorite: (template: Template) => void;
}

export default function TemplateCard({ template, onEdit, onDelete, onToggleFavorite }: Props) {
    const TemplateIcon = (Icon as any)[template.icon] || Icon.Star;

    const typeConfig = {
        income: {
            icon: TrendingUp,
            label: 'Income',
            color: 'text-green-600 dark:text-green-400',
            bg: 'bg-green-50 dark:bg-green-900/20',
            sign: '+'
        },
        expense: {
            icon: TrendingDown,
            label: 'Expense',
            color: 'text-red-600 dark:text-red-400',
            bg: 'bg-red-50 dark:bg-red-900/20',
            sign: '-'
        },
        transfer: {
            icon: ArrowRightLeft,
            label: 'Transfer',
            color: 'text-blue-600 dark:text-blue-400',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            sign: ''
        }
    };

    const config = typeConfig[template.type];
    const TypeIcon = config.icon;

    return (
        <div
            className="group relative rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 transition-all hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600"
            style={{ borderLeftWidth: '4px', borderLeftColor: template.color }}
        >
            {/* Favorite Star */}
            <button
                onClick={() => onToggleFavorite(template)}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <Star
                    className={`h-5 w-5 transition-colors ${
                        template.is_favorite
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-400 hover:text-yellow-500'
                    }`}
                />
            </button>

            {/* Template Icon & Name */}
            <div className="flex items-start gap-3 mb-3">
                <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg flex-shrink-0"
                    style={{ backgroundColor: template.color + '20' }}
                >
                    <TemplateIcon className="h-6 w-6" style={{ color: template.color }} />
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {template.name}
                    </h3>
                    <div className="flex items-center gap-1 mt-1">
                        <TypeIcon className={`h-3 w-3 ${config.color}`} />
                        <span className={`text-xs ${config.color}`}>
                            {config.label}
                        </span>
                    </div>
                </div>
            </div>

            {/* Amount */}
            <div className="mb-3">
                <p className={`text-2xl font-bold ${config.color}`}>
                    {config.sign}৳{Number(template.default_amount).toLocaleString()}
                </p>
            </div>

            {/* Details */}
            <div className="space-y-1 mb-3 text-sm text-gray-600 dark:text-gray-400">
                <p className="truncate">
                    <span className="font-medium">Account:</span> {template.account.name}
                </p>
                <p className="truncate">
                    <span className="font-medium">Category:</span> {template.category.name}
                </p>
                {template.subcategory && (
                    <p className="truncate">
                        <span className="font-medium">Subcategory:</span> {template.subcategory.name}
                    </p>
                )}
                {template.type === 'transfer' && template.to_account && (
                    <p className="truncate">
                        <span className="font-medium">To:</span> {template.to_account.name}
                    </p>
                )}
            </div>

            {/* Tags */}
            {template.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                    {template.tags.slice(0, 3).map(tag => {
                        const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                        return (
                            <Badge
                                key={tag.id}
                                variant="outline"
                                className="text-xs"
                                style={{
                                    borderColor: tag.color + '40',
                                    color: tag.color,
                                    backgroundColor: 'transparent'
                                }}
                            >
                                <TagIcon className="mr-1 h-3 w-3" />
                                {tag.name}
                            </Badge>
                        );
                    })}
                    {template.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                            +{template.tags.length - 3}
                        </Badge>
                    )}
                </div>
            )}

            {/* Usage Count */}
            <div className="flex items-center justify-between mb-3 text-xs text-gray-500 dark:text-gray-400">
                <span>Used {template.usage_count} time{template.usage_count !== 1 ? 's' : ''}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
                <Button
                    onClick={() => onEdit(template)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                >
                    <Edit2 className="mr-1 h-3 w-3" />
                    Edit
                </Button>
                <Button
                    onClick={() => onDelete(template)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                    <Trash2 className="h-3 w-3" />
                </Button>
            </div>
        </div>
    );
}
