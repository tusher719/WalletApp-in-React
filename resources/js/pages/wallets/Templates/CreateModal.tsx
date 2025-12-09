// resources/js/pages/wallets/Templates/CreateModal.tsx
// VERSION: 1.0 - Create New Template Modal

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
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
                toast.success('Template created successfully');
                onClose();
            },
            onError: (errors) => {
                console.error('Template creation error:', errors);
                toast.error('Failed to create template');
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
                    <DialogTitle>✨ Create New Template</DialogTitle>
                </DialogHeader>

                <TemplateForm
                    accounts={accounts}
                    categories={categories}
                    tags={tags}
                    onSubmit={handleSubmit}
                    onCancel={onClose}
                    isSubmitting={isSubmitting}
                    submitLabel="Create Template"
                />
            </DialogContent>
        </Dialog>
    );
}
