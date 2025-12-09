// resources/js/pages/wallets/Templates/EditModal.tsx
// VERSION: 1.0 - Edit Existing Template Modal

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
                toast.success('Template updated successfully');
                onClose();
            },
            onError: (errors) => {
                console.error('Template update error:', errors);
                toast.error('Failed to update template');
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>✏️ Edit Template</DialogTitle>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Used {template.usage_count} time{template.usage_count !== 1 ? 's' : ''}
                    </p>
                </DialogHeader>

                <TemplateForm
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
            </DialogContent>
        </Dialog>
    );
}
