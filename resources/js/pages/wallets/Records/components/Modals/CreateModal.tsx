// resources/js/pages/wallets/Records/Components/CreateModal.tsx
// VERSION: 2.0 - Ultra Modern with Tag Multi-Select
// LAST UPDATED: 2025-01-16

import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Plus, Sparkles } from 'lucide-react';
import RecordForm from '../Form/RecordForm';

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
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
                </Transition.Child>

                {/* Modal Container */}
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
                            <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all dark:bg-gray-800">
                                {/* Modern Header with Gradient */}
                                <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 px-6 py-5">
                                    {/* Animated Background Pattern */}
                                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41IiBvcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>

                                    {/* Decorative Circles */}
                                    <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
                                    <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>

                                    <div className="relative flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
                                                <Plus className="h-6 w-6 text-white" />
                                            </div>
                                            <div>
                                                <Dialog.Title className="text-2xl font-bold text-white">
                                                    Add Transaction
                                                </Dialog.Title>
                                                <p className="text-sm text-white/80">Create a new financial record</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={onClose}
                                            className="rounded-xl bg-white/10 p-2 text-white/80 backdrop-blur-sm transition-all hover:bg-white/20 hover:text-white"
                                        >
                                            <X className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Form Body */}
                                <div className="max-h-[calc(100vh-250px)] overflow-y-auto px-6 py-5">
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
