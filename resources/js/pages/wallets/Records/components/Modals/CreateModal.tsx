// resources/js/pages/wallets/Records/components/Modals/CreateModal.tsx
// VERSION: 5.0 - PHASE 1: Complete Responsive + Dark Mode

import React, { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Sparkles } from 'lucide-react';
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
    selectedTemplate?: any;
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
    selectedTemplate: initialTemplate = null,
    onSuccess
}: Props) {
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(initialTemplate);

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
                {/* Backdrop */}
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm" />
                </Transition.Child>

                {/* Modal Container */}
                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-2 sm:p-4">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-lg sm:rounded-xl bg-white dark:bg-gray-800 shadow-xl transition-all">

                                {/* ✅ RESPONSIVE HEADER */}
                                <div className="flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800">
                                    <Dialog.Title className="text-lg sm:text-2xl font-bold text-green-600 dark:text-green-400">
                                        Add Transaction
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="p-1 sm:p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <X className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                </div>

                                {/* ✅ RESPONSIVE TEMPLATE DROPDOWN */}
                                {templates && templates.length > 0 && (
                                    <div className="px-3 sm:px-6 py-2 sm:py-3 border-b border-gray-200 dark:border-gray-700 bg-emerald-50/70 dark:bg-emerald-950/20">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                            {/* Label - Mobile Hidden, Desktop Visible */}
                                            <div className="flex items-center gap-1.5 sm:hidden">
                                                <Sparkles className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                                <label className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                                    Use Template
                                                </label>
                                            </div>

                                            {/* Dropdown */}
                                            <div className="flex items-center gap-2 flex-1">
                                                <select
                                                    value={selectedTemplate?.id || ''}
                                                    onChange={(e) => handleTemplateSelect(e.target.value)}
                                                    className="flex-1 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm rounded-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-transparent transition-colors"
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
                                                            </option>
                                                        ))
                                                    }
                                                </select>

                                                {/* Clear Button */}
                                                {selectedTemplate && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedTemplate(null);
                                                            toast('Template cleared', {
                                                                icon: 'ℹ️',
                                                                duration: 2000,
                                                            });
                                                        }}
                                                        className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 rounded-lg transition-colors flex-shrink-0"
                                                    >
                                                        Clear
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Template Info */}
                                        {selectedTemplate && (
                                            <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                                                Template loaded: {selectedTemplate.name}
                                                <span className="hidden sm:inline">
                                                    (Used {selectedTemplate.usage_count} times)
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* ✅ RESPONSIVE BODY */}
                                <div className="px-3 sm:px-6 py-3 sm:py-4 max-h-[calc(100vh-180px)] sm:max-h-[calc(100vh-200px)] overflow-y-auto">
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
