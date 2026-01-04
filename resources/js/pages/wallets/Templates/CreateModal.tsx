// resources/js/pages/wallets/Templates/CreateModal.tsx
// VERSION: 11.0 - Modern Minimal Glass UI with Dark Mode (Single Close Button)

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Sparkles } from 'lucide-react';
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

interface Props {
    isOpen: boolean;
    onClose: () => void;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
}

export default function CreateModal({ isOpen, onClose, accounts, categories, tags }: Props) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (data: any) => {
        setIsSubmitting(true);
        router.post(route('template.store'), data, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Template created successfully! 🎉');
                onClose();
            },
            onError: (errors) => {
                if (errors.name) toast.error(`Name: ${errors.name}`);
                else if (errors.account_id) toast.error(`Account: ${errors.account_id}`);
                else if (errors.category_id) toast.error(`Category: ${errors.category_id}`);
                else toast.error('Failed to create template');
            },
            onFinish: () => setIsSubmitting(false)
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-zinc-200/60 dark:border-zinc-700/60 rounded-2xl sm:rounded-3xl shadow-2xl [&>button]:hidden">
                {/* Header */}
                <div className="relative px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b border-zinc-100 dark:border-zinc-800 flex-shrink-0">
                    {/* Gradient Background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-cyan-500/5 rounded-t-2xl sm:rounded-t-3xl" />

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">Create Template</h2>
                                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">Set up a reusable transaction template</p>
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
                </div>

                {/* Body */}
                <div className="overflow-y-auto flex-1 custom-scroll">
                    <TemplateForm
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        onSubmit={handleSubmit}
                        onCancel={onClose}
                        isSubmitting={isSubmitting}
                        submitLabel="Create Template"
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
