// resources/js/pages/wallets/Records/Components/CreateModal.tsx

import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import RecordForm from './RecordForm';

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

interface Props {
    isOpen: boolean;
    onClose: () => void;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
}

export default function CreateModal({ isOpen, onClose, accounts, categories, tags }: Props) {
    // Debug
    console.log('CreateModal - Accounts:', accounts?.length || 0);
    console.log('CreateModal - Categories:', categories?.length || 0);
    console.log('CreateModal - Tags:', tags?.length || 0);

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
                            <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 shadow-xl transition-all">
                                {/* Header */}
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Add New Transaction
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Body */}
                                <div className="px-6 py-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                                    <RecordForm
                                        accounts={accounts}
                                        categories={categories}
                                        tags={tags}
                                        onSuccess={onClose}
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
