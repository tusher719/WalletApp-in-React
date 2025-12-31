// resources/js/pages/wallets/Records/components/Modals/CreateModal.tsx
// VERSION: 4.1 - MINIMAL CHANGE: Just added template dropdown

import React, { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import RecordForm from '../Form/RecordForm';
import toast from 'react-hot-toast';

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
    account_type: string;
    amount: number;
}

interface Category {
    id: number;
    name: string;
    type: string;
    category_icon: string;
    color: string;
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
    icon?: string;
    color?: string;
    type: string;
    default_amount?: number;
    account: { id: number; name: string };
    category: { id: number; name: string };
    subcategory?: { id: number; name: string };
    to_account?: { id: number; name: string };
    default_note?: string;
    payment_method?: string;
    is_favorite: boolean;
    usage_count: number;
    tags: Tag[];
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    templates?: Template[];
    noteSuggestions?: string[];
    onSuccess?: () => void;
}

export default function CreateModal({
    isOpen,
    onClose,
    accounts,
    categories,
    tags,
    templates = [],
    noteSuggestions = [],
    onSuccess
}: Props) {
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

    const handleSuccess = () => {
        setSelectedTemplate(null);
        onClose();
        onSuccess?.();
    };

    const handleTemplateSelect = (templateId: string) => {
        if (!templateId) {
            setSelectedTemplate(null);
            return;
        }

        const template = templates.find(t => t.id === parseInt(templateId));

        if (template) {
            setSelectedTemplate(template);
            toast.success(`✨ Template "${template.name}" loaded!`);
        }
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/50" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 shadow-xl transition-all">
                                {/* Header */}
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-900">
                                    <Dialog.Title className="text-2xl font-bold text-green-600 dark:text-green-400">
                                        Add Transaction
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* ✅ TEMPLATE DROPDOWN - ONLY NEW ADDITION */}
                                {templates && templates.length > 0 && (
                                    <div className="px-6 py-3 border-b border-gray-200 dark:border-gray-700 bg-purple-50 dark:bg-purple-900/10">
                                        {/* <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            ✨ Use Template (Optional)
                                        </label> */}
                                        <div className="flex items-center gap-2">
                                            <select
                                                value={selectedTemplate?.id || ''}
                                                onChange={(e) => handleTemplateSelect(e.target.value)}
                                                className="flex-1 px-3 py-2 rounded-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                            >
                                                <option value="">-- Select a template --</option>
                                                {templates
                                                    .sort((a, b) => {
                                                        if (a.is_favorite && !b.is_favorite) return -1;
                                                        if (!a.is_favorite && b.is_favorite) return 1;
                                                        return b.usage_count - a.usage_count;
                                                    })
                                                    .map(template => (
                                                        <option key={template.id} value={template.id}>
                                                            {template.is_favorite ? '⭐ ' : ''}
                                                            {template.name}
                                                            {/* {template.type === 'income' ? '+' : template.type === 'expense' ? '-' : ''} */}
                                                            {/* ৳{Number(template.default_amount || 0).toLocaleString()} */}
                                                        </option>
                                                    ))
                                                }
                                            </select>
                                            {selectedTemplate && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedTemplate(null);
                                                        toast.info('Template cleared');
                                                    }}
                                                    className="px-2 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 rounded-lg transition-colors"
                                                >
                                                    Clear
                                                </button>
                                            )}
                                        </div>
                                        {selectedTemplate && (
                                            <p className="mt-2 text-xs text-purple-600 dark:text-purple-400">
                                                📝 Template loaded: {selectedTemplate.name} (Used {selectedTemplate.usage_count} times)
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Body */}
                                <div className="px-6 py-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                                    <RecordForm
                                        accounts={accounts}
                                        categories={categories}
                                        tags={tags}
                                        noteSuggestions={noteSuggestions}
                                        loadedTemplate={selectedTemplate}
                                        onSuccess={handleSuccess}
                                        onCancel={onClose}
                                    />
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
