// resources/js/pages/wallets/Templates/EditModal.tsx
// VERSION: 2.1 - FIXED: Added key prop to prevent form re-initialization

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Edit2, TrendingUp, Calendar, Star } from 'lucide-react';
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
                console.error('Template update error:', errors);

                if (errors.name) {
                    toast.error(`Name: ${errors.name}`);
                } else if (errors.account_id) {
                    toast.error(`Account: ${errors.account_id}`);
                } else if (errors.category_id) {
                    toast.error(`Category: ${errors.category_id}`);
                } else {
                    toast.error('Failed to update template. Please check your inputs.');
                }
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3 flex-1">
                            <div
                                className="flex h-10 w-10 items-center justify-center rounded-lg shadow-md"
                                style={{ backgroundColor: template.color }}
                            >
                                <Edit2 className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex-1">
                                <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                                    Edit Template
                                </DialogTitle>
                                <DialogDescription className="text-sm text-gray-600 dark:text-gray-400">
                                    Update "{template.name}"
                                </DialogDescription>
                            </div>
                        </div>

                        {template.is_favorite && (
                            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800">
                                <Star className="h-3 w-3 text-yellow-600 dark:text-yellow-400 fill-yellow-600 dark:fill-yellow-400" />
                                <span className="text-xs font-medium text-yellow-700 dark:text-yellow-300">Favorite</span>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Usage Count</p>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {template.usage_count} {template.usage_count === 1 ? 'time' : 'times'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {formatDate(template.created_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <div className="overflow-y-auto px-6 py-4 flex-1">
                    <TemplateForm
                        key={`edit-template-${template.id}`}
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
