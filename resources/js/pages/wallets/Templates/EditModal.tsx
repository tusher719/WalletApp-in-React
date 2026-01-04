// resources/js/pages/wallets/Templates/EditModal.tsx
// VERSION: 11.0 - Modern Minimal Glass UI with Dark Mode (Single Close Button)

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Edit2, TrendingUp, Calendar, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import TemplateForm from './components/TemplateForm';

interface Account {
    id: number;
    name: string;
    icon?: string;
    color?: string;
}

interface Category {
    id: number;
    name: string;
    type: string;
    icon?: string;
    color?: string;
    subcategories?: any[];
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
    created_at: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    template: Template;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
}

export default function EditModal({ isOpen, onClose, template, accounts, categories, tags }: Props) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (data: any) => {
        setIsSubmitting(true);
        router.put(route('template.update', template.id), data, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Template updated successfully! ✅');
                onClose();
            },
            onError: (errors) => {
                if (errors.name) toast.error(`Name: ${errors.name}`);
                else if (errors.account_id) toast.error(`Account: ${errors.account_id}`);
                else if (errors.category_id) toast.error(`Category: ${errors.category_id}`);
                else toast.error('Failed to update template');
            },
            onFinish: () => setIsSubmitting(false)
        });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-zinc-200/60 dark:border-zinc-700/60 rounded-2xl sm:rounded-3xl shadow-2xl [&>button]:hidden">
                {/* Header */}
                <div className="relative px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b border-zinc-100 dark:border-zinc-800 flex-shrink-0">
                    {/* Gradient Background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-violet-500/5 rounded-t-2xl sm:rounded-t-3xl" />

                    <div className="relative">
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <div className="flex items-center gap-3 sm:gap-4">
                                <div
                                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg"
                                    style={{
                                        backgroundColor: template.color,
                                        boxShadow: `0 8px 24px ${template.color}40`
                                    }}
                                >
                                    <Edit2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">Edit Template</h2>
                                        {template.is_favorite && (
                                            <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                                                <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-white fill-white" />
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">Update "{template.name}"</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            >
                                <svg className="h-4 w-4 sm:h-5 sm:w-5 text-zinc-400 dark:text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60">
                                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                    <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-[9px] sm:text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Usage</p>
                                    <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        {template.usage_count} times
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60">
                                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-violet-500/10 flex items-center justify-center">
                                    <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-violet-600 dark:text-violet-400" />
                                </div>
                                <div>
                                    <p className="text-[9px] sm:text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Created</p>
                                    <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        {formatDate(template.created_at)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="overflow-y-auto flex-1 custom-scroll">
                    <TemplateForm
                        key={`edit-${template.id}`}
                        initialData={template}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        onSubmit={handleSubmit}
                        onCancel={onClose}
                        isSubmitting={isSubmitting}
                        submitLabel="Update Template"
                        isEditing={true}
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
