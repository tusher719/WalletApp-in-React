// resources/js/pages/wallets/Templates/CreateModal.tsx
// VERSION: 2.0 - Complete bug-free version

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import TemplateForm from './components/TemplateForm';

interface Account {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
    type: string;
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
                console.error('Template creation error:', errors);

                if (errors.name) {
                    toast.error(`Name: ${errors.name}`);
                } else if (errors.account_id) {
                    toast.error(`Account: ${errors.account_id}`);
                } else if (errors.category_id) {
                    toast.error(`Category: ${errors.category_id}`);
                } else {
                    toast.error('Failed to create template. Please check your inputs.');
                }
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b dark:border-gray-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-green-600 to-emerald-600 shadow-md">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                                Create New Template
                            </DialogTitle>
                            <DialogDescription className="text-sm text-gray-600 dark:text-gray-400">
                                Set up a reusable template for quick transaction entry
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="overflow-y-auto px-6 py-4 flex-1">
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
