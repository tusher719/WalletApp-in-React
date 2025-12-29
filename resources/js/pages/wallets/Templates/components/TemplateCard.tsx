// resources/js/pages/wallets/Templates/components/TemplateCard.tsx
// VERSION: 3.1 - FIXED: Improved error handling and route usage

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import * as Icon from 'lucide-react';
import { ArrowRightLeft, Edit2, Play, Star, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

interface Account {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
    category_icon?: string;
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
            sign: '+',
        },
        expense: {
            icon: TrendingDown,
            label: 'Expense',
            color: 'text-red-600 dark:text-red-400',
            bg: 'bg-red-50 dark:bg-red-900/20',
            sign: '-',
        },
        transfer: {
            icon: ArrowRightLeft,
            label: 'Transfer',
            color: 'text-blue-600 dark:text-blue-400',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            sign: '',
        },
    };

    const config = typeConfig[template.type];
    const TypeIcon = config.icon;

    const handleUseTemplate = () => {
        // Navigate to records create page with template parameter
        router.get(route('records.create', { template: template.id }), {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Template applied! Fill in the details and save.');
            },
            onError: () => {
                toast.error('Failed to load template');
            }
        });
    };

    return (
        <div className="group relative rounded-sm border border-gray-200 bg-white p-4 transition-all hover:border-gray-300 hover:bg-blue-400/10 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600">
            <div className="mb-4 flex items-start justify-between">
                <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                    <div
                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: template.color + '15' }}
                    >
                        <TemplateIcon className="h-4 w-4" style={{ color: template.color }} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-semibold text-gray-900 dark:text-white">{template.name}</h3>
                        <div className="mt-0.5 flex items-center gap-2">
                            <div
                                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${config.bg} ${config.color}`}
                            >
                                <TypeIcon className="h-2.5 w-2.5" />
                                {config.label}
                            </div>
                            <div className="ml-2 flex items-center gap-1">
                                <span className="text-xs text-gray-500 dark:text-gray-400">{template.usage_count}× Times Used</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-2 rounded-sm">
                    <p className={`text-[20px] font-bold ${config.color}`}>
                        {config.sign}৳{Number(template.default_amount).toLocaleString('en-BD', { minimumFractionDigits: 0 })}
                    </p>
                </div>
            </div>

            <div className="mb-4 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                    <span className="min-w-[70px] text-gray-500 dark:text-gray-400">Account:</span>
                    <span className="truncate font-medium text-gray-900 dark:text-white">{template.account.name}</span>
                </div>

                <div className="flex items-center justify-between">
                    <span className="min-w-[70px] text-gray-500 dark:text-gray-400">
                        {template.subcategory ? 'Cat.' : 'Category'} {template.subcategory && ` & Subcat`}:
                    </span>
                    <span className="truncate font-medium text-gray-900 dark:text-white">
                        {template.category.name}
                        {template.subcategory && ` - ${template.subcategory.name}`}
                    </span>
                </div>

                {template.type === 'transfer' && template.to_account && (
                    <div className="flex items-center justify-between">
                        <span className="min-w-[70px] text-gray-500 dark:text-gray-400">To:</span>
                        <span className="truncate font-medium text-gray-900 dark:text-white">{template.to_account.name}</span>
                    </div>
                )}
            </div>

            {template.tags.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1">
                    {template.tags.slice(0, 3).map((tag) => {
                        const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                        return (
                            <Badge
                                key={tag.id}
                                variant="outline"
                                className="h-5 border px-1.5 text-[10px]"
                                style={{
                                    borderColor: tag.color + '40',
                                    color: tag.color,
                                    backgroundColor: tag.color + '08',
                                }}
                            >
                                <TagIcon className="mr-0.5 h-2.5 w-2.5" />
                                {tag.name}
                            </Badge>
                        );
                    })}
                    {template.tags.length > 3 && (
                        <Badge variant="outline" className="h-5 px-1.5 text-[10px] text-gray-500">
                            +{template.tags.length - 3}
                        </Badge>
                    )}
                </div>
            )}

            <div className="flex items-center gap-2">
                <div className="flex items-start justify-between">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(template);
                        }}
                        className="transition-transform hover:scale-110"
                    >
                        <Icon.Heart
                            className={`h-5 w-5 transition-colors ${
                                template.is_favorite
                                    ? 'fill-red-500 text-red-500 drop-shadow-md'
                                    : 'text-gray-300 hover:text-red-500 dark:text-gray-600'
                            }`}
                        />
                    </button>
                </div>

                <Button
                    onClick={handleUseTemplate}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm hover:from-green-700 hover:to-emerald-700"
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
                    className="border-blue-200 hover:bg-blue-50 dark:border-blue-800 dark:hover:bg-blue-900/20"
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
                    className="border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                >
                    <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                </Button>
            </div>

            {template.default_note && (
                <div className="mt-3 rounded-md bg-gray-50 p-2 dark:bg-gray-900">
                    <p className="line-clamp-2 text-xs text-gray-600 italic dark:text-gray-400">"{template.default_note}"</p>
                </div>
            )}
        </div>
    );
}
