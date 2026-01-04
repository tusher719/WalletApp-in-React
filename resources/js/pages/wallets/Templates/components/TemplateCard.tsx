// resources/js/pages/wallets/Templates/components/TemplateCard.tsx
// VERSION: 14.0 - FINAL: Global modal integration - instant preview/edit

import { useTransactionModal } from '@/contexts/TransactionModalContext';
import * as LucideIcons from 'lucide-react';
import { ArrowRightLeft, Edit2, Play, Heart, Trash2, TrendingDown, TrendingUp } from 'lucide-react';

interface Account {
    id: number;
    name: string;
    icon?: string;
    color?: string;
}

interface Category {
    id: number;
    name: string;
    icon?: string;
    color?: string;
}

interface Subcategory {
    id: number;
    name: string;
    icon?: string;
    color?: string;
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
    subcategory?: Subcategory;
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

const getIconComponent = (iconName: string) => {
    return (LucideIcons as any)[iconName] || LucideIcons.Circle;
};

export default function TemplateCard({ template, onEdit, onDelete, onToggleFavorite }: Props) {
    const { openModal } = useTransactionModal();

    const TemplateIcon = getIconComponent(template.icon);
    const AccountIcon = template.account.icon ? getIconComponent(template.account.icon) : null;
    const CategoryIcon = template.category.icon ? getIconComponent(template.category.icon) : null;
    const SubcategoryIcon = template.subcategory?.icon ? getIconComponent(template.subcategory.icon) : null;
    const ToAccountIcon = template.to_account?.icon ? getIconComponent(template.to_account.icon) : null;

    const typeConfig = {
        income: {
            icon: TrendingUp,
            label: 'Income',
            color: 'text-emerald-600 dark:text-emerald-400',
            bg: 'bg-emerald-500/10',
            sign: '+',
        },
        expense: {
            icon: TrendingDown,
            label: 'Expense',
            color: 'text-rose-600 dark:text-rose-400',
            bg: 'bg-rose-500/10',
            sign: '-',
        },
        transfer: {
            icon: ArrowRightLeft,
            label: 'Transfer',
            color: 'text-blue-600 dark:text-blue-400',
            bg: 'bg-blue-500/10',
            sign: '',
        },
    };

    const config = typeConfig[template.type];
    const TypeIcon = config.icon;

    /**
     * ✅ Open global modal with template - instant preview/edit!
     */
    const handleUseTemplate = () => {
        openModal(template);
    };

    return (
        <div className="group relative bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl rounded-2xl border border-zinc-200/60 dark:border-zinc-700/60 p-3 sm:p-4 hover:border-zinc-300 dark:hover:border-zinc-600 hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-black/20 transition-all duration-300">
            {/* Favorite Badge */}
            {template.is_favorite && (
                <div className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 w-6 h-6 sm:w-7 sm:h-7 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30">
                    <LucideIcons.Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-white fill-white" />
                </div>
            )}

            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 sm:gap-2.5 flex-1 min-w-0">
                    <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
                        style={{
                            backgroundColor: `${template.color}15`,
                            boxShadow: `0 8px 24px ${template.color}20`
                        }}
                    >
                        <TemplateIcon className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: template.color }} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 truncate text-sm">{template.name}</h3>
                        <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5">
                            <div className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 py-0.5 rounded-md text-[8px] sm:text-[9px] font-semibold ${config.bg} ${config.color}`}>
                                <TypeIcon className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                                {config.label}
                            </div>
                            <span className="text-[8px] sm:text-[9px] text-zinc-400 dark:text-zinc-500">{template.usage_count}× used</span>
                        </div>
                    </div>
                </div>

                {/* Amount */}
                <div className="text-right flex-shrink-0 ml-2">
                    <p className={`text-sm sm:text-base font-bold ${config.color}`}>
                        {config.sign}৳{Number(template.default_amount).toLocaleString('en-BD')}
                    </p>
                </div>
            </div>

            {/* Details */}
            <div className="space-y-1 sm:space-y-1.5 mb-3 text-[10px] sm:text-[11px]">
                <div className="flex items-center justify-between py-1 sm:py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <span className="text-zinc-400 dark:text-zinc-500">Account</span>
                    <div className="flex items-center gap-1 sm:gap-1.5">
                        {AccountIcon && (
                            <div className="w-4 h-4 rounded flex items-center justify-center" style={{ backgroundColor: `${template.account.color || '#6b7280'}20` }}>
                                <AccountIcon className="h-2 w-2 sm:h-2.5 sm:w-2.5" style={{ color: template.account.color || '#6b7280' }} />
                            </div>
                        )}
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">{template.account.name}</span>
                    </div>
                </div>
                <div className="flex items-center justify-between py-1 sm:py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                    <span className="text-zinc-400 dark:text-zinc-500">Category</span>
                    <div className="flex items-center gap-1 sm:gap-1.5">
                        {CategoryIcon && (
                            <div className="w-4 h-4 rounded flex items-center justify-center" style={{ backgroundColor: `${template.category.color || '#6b7280'}20` }}>
                                <CategoryIcon className="h-2 w-2 sm:h-2.5 sm:w-2.5" style={{ color: template.category.color || '#6b7280' }} />
                            </div>
                        )}
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                            {template.category.name}
                            {template.subcategory && (
                                <span className="text-zinc-400 dark:text-zinc-500"> / {template.subcategory.name}</span>
                            )}
                        </span>
                    </div>
                </div>
                {template.type === 'transfer' && template.to_account && (
                    <div className="flex items-center justify-between py-1 sm:py-1.5 border-b border-zinc-100 dark:border-zinc-800">
                        <span className="text-zinc-400 dark:text-zinc-500">To Account</span>
                        <div className="flex items-center gap-1 sm:gap-1.5">
                            {ToAccountIcon && (
                                <div className="w-4 h-4 rounded flex items-center justify-center" style={{ backgroundColor: `${template.to_account.color || '#6b7280'}20` }}>
                                    <ToAccountIcon className="h-2 w-2 sm:h-2.5 sm:w-2.5" style={{ color: template.to_account.color || '#6b7280' }} />
                                </div>
                            )}
                            <span className="font-medium text-zinc-700 dark:text-zinc-300">{template.to_account.name}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Tags - Smaller font */}
            {template.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                    {template.tags.slice(0, 3).map((tag) => {
                        const TagIcon = getIconComponent(tag.icon);
                        return (
                            <span
                                key={tag.id}
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[7px] sm:text-[8px] font-medium"
                                style={{
                                    backgroundColor: `${tag.color}15`,
                                    color: tag.color,
                                }}
                            >
                                <TagIcon className="h-2 w-2" />
                                {tag.name}
                            </span>
                        );
                    })}
                    {template.tags.length > 3 && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[7px] sm:text-[8px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                            +{template.tags.length - 3}
                        </span>
                    )}
                </div>
            )}

            {/* Note */}
            {template.default_note && (
                <div className="mb-3 p-2 rounded-lg sm:rounded-xl bg-zinc-50/80 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-700/50">
                    <p className="text-[9px] sm:text-[10px] text-zinc-500 dark:text-zinc-400 italic line-clamp-2">"{template.default_note}"</p>
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-1.5">
                <button
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(template); }}
                    className="w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center border border-zinc-200/60 dark:border-zinc-700/60 hover:border-rose-300 dark:hover:border-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all"
                >
                    <Heart className={`h-3.5 w-3.5 transition-colors ${
                        template.is_favorite
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-zinc-400 dark:text-zinc-500 hover:text-rose-500'
                    }`} />
                </button>

                <button
                    onClick={handleUseTemplate}
                    className="flex-1 h-8 bg-gradient-to-r from-zinc-900 to-zinc-800 dark:from-zinc-100 dark:to-zinc-200 text-white dark:text-zinc-900 rounded-lg sm:rounded-xl font-medium text-[10px] sm:text-xs flex items-center justify-center gap-1 hover:shadow-lg hover:shadow-zinc-900/20 dark:hover:shadow-zinc-100/20 transition-all"
                >
                    <Play className="h-3 w-3" />
                    Use
                </button>

                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(template); }}
                    className="w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center border border-zinc-200/60 dark:border-zinc-700/60 hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                >
                    <Edit2 className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500 hover:text-blue-500" />
                </button>

                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(template); }}
                    className="w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center border border-zinc-200/60 dark:border-zinc-700/60 hover:border-rose-300 dark:hover:border-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all"
                >
                    <Trash2 className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500 hover:text-rose-500" />
                </button>
            </div>
        </div>
    );
}
