// resources/js/pages/wallets/Templates/components/TemplateCard.tsx
// VERSION: 3.0 - Complete bug-free version

import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Edit2, Trash2, TrendingUp, TrendingDown, ArrowRightLeft, Sparkles, Play } from 'lucide-react';
import * as Icon from 'lucide-react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';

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

    const handleUseTemplate = () => {
        router.visit(route('records.create', { template: template.id }), {
            onSuccess: () => {
                toast.success('Template applied!');
            }
        });
    };

    return (
        <div
            className="group relative rounded-xl border-2 bg-white dark:bg-gray-800 p-4 transition-all hover:shadow-xl hover:scale-[1.02]"
            style={{ borderLeftWidth: '6px', borderLeftColor: template.color }}
        >
            <div
                className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none"
                style={{ background: `linear-gradient(135deg, ${template.color} 0%, transparent 100%)` }}
            />

            <div className="relative flex items-start justify-between mb-3">
                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${config.bg} ${config.color}`}>
                    <TypeIcon className="h-3 w-3" />
                    {config.label}
                </div>

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(template);
                    }}
                    className="transition-transform hover:scale-110"
                >
                    <Star
                        className={`h-5 w-5 transition-colors ${
                            template.is_favorite
                                ? 'text-yellow-500 fill-yellow-500 drop-shadow-md'
                                : 'text-gray-300 dark:text-gray-600 hover:text-yellow-500'
                        }`}
                    />
                </button>
            </div>

            <div className="flex items-center gap-3 mb-4">
                <div
                    className="relative flex h-14 w-14 items-center justify-center rounded-xl flex-shrink-0 shadow-sm"
                    style={{ backgroundColor: template.color + '20', borderColor: template.color + '30', borderWidth: '1px' }}
                >
                    <TemplateIcon className="h-7 w-7" style={{ color: template.color }} />

                    {template.is_favorite && (
                        <div className="absolute -top-1 -right-1">
                            <Sparkles className="h-4 w-4 text-yellow-500 animate-pulse drop-shadow-md" />
                        </div>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 dark:text-white truncate text-base">
                        {template.name}
                    </h3>
                    <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            Used {template.usage_count}×
                        </span>
                    </div>
                </div>
            </div>

            <div className={`mb-4 rounded-lg ${config.bg} p-3`}>
                <p className={`text-2xl font-bold ${config.color}`}>
                    {config.sign}৳{Number(template.default_amount).toLocaleString('en-BD', { minimumFractionDigits: 0 })}
                </p>
            </div>

            <div className="space-y-2 mb-4 text-sm">
                <div className="flex items-center gap-2">
                    <span className="text-gray-500 dark:text-gray-400 min-w-[70px]">Account:</span>
                    <span className="font-medium text-gray-900 dark:text-white truncate">{template.account.name}</span>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-gray-500 dark:text-gray-400 min-w-[70px]">Category:</span>
                    <span className="font-medium text-gray-900 dark:text-white truncate">{template.category.name}</span>
                </div>

                {template.subcategory && (
                    <div className="flex items-center gap-2">
                        <span className="text-gray-500 dark:text-gray-400 min-w-[70px]">Subcat:</span>
                        <span className="font-medium text-gray-900 dark:text-white truncate">{template.subcategory.name}</span>
                    </div>
                )}

                {template.type === 'transfer' && template.to_account && (
                    <div className="flex items-center gap-2">
                        <span className="text-gray-500 dark:text-gray-400 min-w-[70px]">To:</span>
                        <span className="font-medium text-gray-900 dark:text-white truncate">{template.to_account.name}</span>
                    </div>
                )}
            </div>

            {template.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                    {template.tags.slice(0, 3).map(tag => {
                        const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                        return (
                            <Badge
                                key={tag.id}
                                variant="outline"
                                className="text-xs border"
                                style={{
                                    borderColor: tag.color + '50',
                                    color: tag.color,
                                    backgroundColor: tag.color + '10'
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

            <div className="flex items-center gap-2">
                <Button
                    onClick={handleUseTemplate}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-sm"
                    size="sm"
                >
                    <Play className="mr-1.5 h-4 w-4" />
                    Use
                </Button>

                <Button
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(template);
                    }}
                    variant="outline"
                    size="sm"
                    className="hover:bg-blue-50 dark:hover:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                >
                    <Edit2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </Button>

                <Button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(template);
                    }}
                    variant="outline"
                    size="sm"
                    className="hover:bg-red-50 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800"
                >
                    <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                </Button>
            </div>

            {template.default_note && (
                <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-900 rounded-md">
                    <p className="text-xs text-gray-600 dark:text-gray-400 italic line-clamp-2">
                        "{template.default_note}"
                    </p>
                </div>
            )}
        </div>
    );
}
