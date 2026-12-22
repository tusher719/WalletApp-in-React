// resources/js/pages/wallets/Records/components/Modals/CreateModal.tsx
// VERSION: 5.0 - PHASE 1: Complete Responsive + Dark Mode

import React, { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import './transaction-modal.css';
import RecordForm from '../Form/RecordForm';
import TransactionSelect from '../Form/TransactionSelect';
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
            toast.success(`Template "${template.name}" loaded`);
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
                            <Dialog.Panel className="transaction-modal">

                                {/* ✅ RESPONSIVE HEADER */}
                                <div className="transaction-modal-header">
                                    <div className="transaction-modal-heading">
                                        <div>
                                            <Dialog.Title>Add transaction</Dialog.Title>
                                            <p>Record income, expenses or a transfer.</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        aria-label="Close transaction dialog"
                                        onClick={onClose}
                                        className="transaction-modal-close"
                                    >
                                        <X className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                </div>

                                {/* ✅ RESPONSIVE TEMPLATE DROPDOWN */}
                                {templates && templates.length > 0 && (
                                    <div className="transaction-template">
                                        <div className="transaction-template-field">
                                            {/* Label - Mobile Hidden, Desktop Visible */}
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-xs font-semibold">
                                                    Template
                                                </span>
                                            </div>

                                            {/* Dropdown */}
                                            <div className="flex items-center gap-2 flex-1">
                                                <div className="flex-1 min-w-0">
                                                    <TransactionSelect label="Template" value={selectedTemplate?.id.toString() || ''}
                                                        onChange={handleTemplateSelect} placeholder="Choose a template (optional)"
                                                        onClear={() => setSelectedTemplate(null)}
                                                        searchPlaceholder="Search templates..."
                                                        options={templates.slice().sort((a, b) => {
                                                            if (a.is_favorite && !b.is_favorite) return -1;
                                                            if (!a.is_favorite && b.is_favorite) return 1;
                                                            return b.usage_count - a.usage_count;
                                                        }).map((template) => ({ value: template.id, label: template.name }))} />
                                                </div>

                                            </div>
                                        </div>

                                    </div>
                                )}

                                {/* ✅ RESPONSIVE BODY */}
                                <div className="transaction-modal-body">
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
