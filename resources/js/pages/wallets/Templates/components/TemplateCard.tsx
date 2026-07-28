// resources/js/pages/wallets/Templates/components/TemplateCard.tsx
// VERSION: 15.0 - Redesigned: Refined luxury-minimal aesthetic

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

const typeConfig = {
    income: {
        icon: TrendingUp,
        label: 'Income',
        textColor: 'text-emerald-500',
        dotColor: 'bg-emerald-400',
        sign: '+',
        amountClass: 'text-emerald-500 dark:text-emerald-400',
        accentBg: 'bg-emerald-500/8 dark:bg-emerald-400/10',
        accentBorder: 'border-emerald-500/20 dark:border-emerald-400/20',
    },
    expense: {
        icon: TrendingDown,
        label: 'Expense',
        textColor: 'text-rose-500',
        dotColor: 'bg-rose-400',
        sign: '−',
        amountClass: 'text-rose-500 dark:text-rose-400',
        accentBg: 'bg-rose-500/8 dark:bg-rose-400/10',
        accentBorder: 'border-rose-500/20 dark:border-rose-400/20',
    },
    transfer: {
        icon: ArrowRightLeft,
        label: 'Transfer',
        textColor: 'text-sky-500',
        dotColor: 'bg-sky-400',
        sign: '',
        amountClass: 'text-sky-500 dark:text-sky-400',
        accentBg: 'bg-sky-500/8 dark:bg-sky-400/10',
        accentBorder: 'border-sky-500/20 dark:border-sky-400/20',
    },
};

export default function TemplateCard({ template, onEdit, onDelete, onToggleFavorite }: Props) {
    const { openModal } = useTransactionModal();

    const TemplateIcon = getIconComponent(template.icon);
    const AccountIcon = template.account.icon ? getIconComponent(template.account.icon) : null;
    const CategoryIcon = template.category.icon ? getIconComponent(template.category.icon) : null;
    const ToAccountIcon = template.to_account?.icon ? getIconComponent(template.to_account.icon) : null;

    const cfg = typeConfig[template.type];
    const TypeIcon = cfg.icon;

    const handleUseTemplate = () => {
        openModal(template);
    };

    return (
        <div className="group relative flex flex-col bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-zinc-900/10 dark:hover:shadow-black/40 hover:-translate-y-0.5">

            {/* Color accent top bar */}
            <div
                className="h-0.5 w-full flex-shrink-0 transition-all duration-300 group-hover:h-1"
                style={{ background: `linear-gradient(90deg, ${template.color}cc, ${template.color}40)` }}
            />

            {/* Favorite star */}
            {template.is_favorite && (
                <div className="absolute top-3 right-3 z-10">
                    <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200/60 dark:border-amber-700/40">
                        <LucideIcons.Star className="h-2.5 w-2.5 text-amber-500 fill-amber-400" />
                        <span className="text-[9px] font-semibold text-amber-600 dark:text-amber-400 tracking-wide">FAV</span>
                    </div>
                </div>
            )}

            <div className="flex flex-col flex-1 p-4 gap-3.5">

                {/* Header Row */}
                <div className="flex items-start gap-3 pr-12">
                    {/* Icon */}
                    <div
                        className="relative w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ring-1 ring-inset"
                        style={{
                            backgroundColor: `${template.color}12`,
                            ringColor: `${template.color}25`,
                        }}
                    >
                        <TemplateIcon className="h-5 w-5" style={{ color: template.color }} />
                    </div>

                    {/* Name + type + uses */}
                    <div className="flex-1 min-w-0 pt-0.5">
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm leading-tight truncate mb-1">
                            {template.name}
                        </h3>
                        <div className="flex items-center gap-2">
                            {/* Type badge */}
                            <span className={`inline-flex items-center gap-1 text-[9px] font-bold tracking-widest uppercase ${cfg.textColor}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotColor}`} />
                                {cfg.label}
                            </span>
                            <span className="text-zinc-300 dark:text-zinc-700">·</span>
                            <span className="text-[9px] text-zinc-400 dark:text-zinc-500 tracking-wide">
                                {template.usage_count}× used
                            </span>
                        </div>
                    </div>
                </div>

                {/* Amount */}
                <div className={`flex items-baseline gap-1.5 px-3 py-2.5 rounded-xl ${cfg.accentBg} border ${cfg.accentBorder}`}>
                    <TypeIcon className={`h-3.5 w-3.5 ${cfg.textColor} flex-shrink-0 mb-0.5`} />
                    <span className={`text-xl font-bold tracking-tight ${cfg.amountClass} tabular-nums`}>
                        {cfg.sign}৳{Number(template.default_amount).toLocaleString('en-BD')}
                    </span>
                </div>

                {/* Info rows */}
                <div className="space-y-2">
                    {/* Account */}
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest font-medium text-zinc-400 dark:text-zinc-600">Account</span>
                        <div className="flex items-center gap-1.5">
                            {AccountIcon && (
                                <div
                                    className="w-4 h-4 rounded flex items-center justify-center"
                                    style={{ backgroundColor: `${template.account.color || '#6b7280'}18` }}
                                >
                                    <AccountIcon className="h-2.5 w-2.5" style={{ color: template.account.color || '#6b7280' }} />
                                </div>
                            )}
                            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[120px]">
                                {template.account.name}
                            </span>
                        </div>
                    </div>

                    {/* Category */}
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest font-medium text-zinc-400 dark:text-zinc-600">Category</span>
                        <div className="flex items-center gap-1.5">
                            {CategoryIcon && (
                                <div
                                    className="w-4 h-4 rounded flex items-center justify-center"
                                    style={{ backgroundColor: `${template.category.color || '#6b7280'}18` }}
                                >
                                    <CategoryIcon className="h-2.5 w-2.5" style={{ color: template.category.color || '#6b7280' }} />
                                </div>
                            )}
                            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[120px]">
                                {template.category.name}
                                {template.subcategory && (
                                    <span className="text-zinc-400 dark:text-zinc-500"> / {template.subcategory.name}</span>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Transfer: To Account */}
                    {template.type === 'transfer' && template.to_account && (
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase tracking-widest font-medium text-zinc-400 dark:text-zinc-600">To</span>
                            <div className="flex items-center gap-1.5">
                                {ToAccountIcon && (
                                    <div
                                        className="w-4 h-4 rounded flex items-center justify-center"
                                        style={{ backgroundColor: `${template.to_account.color || '#6b7280'}18` }}
                                    >
                                        <ToAccountIcon className="h-2.5 w-2.5" style={{ color: template.to_account.color || '#6b7280' }} />
                                    </div>
                                )}
                                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[120px]">
                                    {template.to_account.name}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Tags */}
                {template.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {template.tags.slice(0, 3).map((tag) => {
                            const TagIcon = getIconComponent(tag.icon);
                            return (
                                <span
                                    key={tag.id}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wide"
                                    style={{
                                        backgroundColor: `${tag.color}12`,
                                        color: tag.color,
                                        border: `1px solid ${tag.color}25`,
                                    }}
                                >
                                    <TagIcon className="h-2 w-2 flex-shrink-0" />
                                    {tag.name}
                                </span>
                            );
                        })}
                        {template.tags.length > 3 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                                +{template.tags.length - 3} more
                            </span>
                        )}
                    </div>
                )}

                {/* Note */}
                {template.default_note && (
                    <div className="flex gap-2 px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800">
                        <LucideIcons.Quote className="h-3 w-3 text-zinc-300 dark:text-zinc-600 flex-shrink-0 mt-0.5" />
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 italic leading-relaxed line-clamp-2">
                            {template.default_note}
                        </p>
                    </div>
                )}
            </div>

            {/* Divider */}
            <div className="mx-4 border-t border-zinc-100 dark:border-zinc-800" />

            {/* Actions */}
            <div className="flex items-center gap-1.5 p-3">
                {/* Favorite */}
                <button
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(template); }}
                    title={template.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                    className={`
                        w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200
                        ${template.is_favorite
                            ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-500 border border-rose-200/60 dark:border-rose-800/60'
                            : 'text-zinc-400 dark:text-zinc-600 border border-zinc-200 dark:border-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-500 hover:border-rose-200 dark:hover:border-rose-800/60'
                        }
                    `}
                >
                    <Heart className={`h-3.5 w-3.5 transition-all ${template.is_favorite ? 'fill-rose-500' : ''}`} />
                </button>

                {/* Use */}
                <button
                    onClick={handleUseTemplate}
                    className="flex-1 h-8 rounded-xl font-semibold text-[11px] tracking-wide flex items-center justify-center gap-1.5 text-white transition-all duration-200 hover:shadow-lg hover:brightness-110 active:scale-95"
                    style={{
                        background: `linear-gradient(135deg, ${template.color}dd, ${template.color}99)`,
                        boxShadow: `0 4px 14px ${template.color}30`,
                    }}
                >
                    <Play className="h-3 w-3 fill-white" />
                    Use Template
                </button>

                {/* Edit */}
                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(template); }}
                    title="Edit template"
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 dark:text-zinc-600 border border-zinc-200 dark:border-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-500 hover:border-blue-200 dark:hover:border-blue-800/60 transition-all duration-200"
                >
                    <Edit2 className="h-3.5 w-3.5" />
                </button>

                {/* Delete */}
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(template); }}
                    title="Delete template"
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 dark:text-zinc-600 border border-zinc-200 dark:border-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-500 hover:border-rose-200 dark:hover:border-rose-800/60 transition-all duration-200"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                </button>
            </div>
        </div>
    );
}
