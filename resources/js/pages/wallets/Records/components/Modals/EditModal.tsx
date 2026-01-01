// resources/js/pages/wallets/Records/components/Modals/EditModal.tsx
// VERSION: 4.0 - PHASE 1: Complete Responsive + Dark Mode

import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, Edit2 } from 'lucide-react';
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

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    account: { id: number };
    to_account?: { id: number };
    category: { id: number };
    subcategory?: { id: number };
    transaction_date: string;
    transaction_time?: string;
    note?: string;
    payment_method?: string;
    reference_number?: string;
    transfer_fee?: number;
    is_recurring: boolean;
    recurring_frequency?: string;
    status: string;
    tags: { id: number }[];
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    record: Record;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    noteSuggestions?: string[];
    onSuccess?: () => void;
}

export default function EditModal({
    isOpen,
    onClose,
    record,
    accounts,
    categories,
    tags,
    noteSuggestions = [],
    onSuccess
}: Props) {

    const handleSuccess = () => {
        onClose();
        onSuccess?.();
    };

    const initialData = {
        type: record.type,
        amount: record.amount.toString(),
        account_id: record.account.id.toString(),
        to_account_id: record.to_account?.id.toString(),
        category_id: record.category.id.toString(),
        subcategory_id: record.subcategory?.id.toString(),
        transaction_date: record.transaction_date,
        transaction_time: record.transaction_time || '00:00',
        note: record.note,
        payment_method: record.payment_method,
        reference_number: record.reference_number,
        transfer_fee: record.transfer_fee?.toString(),
        is_recurring: record.is_recurring,
        recurring_frequency: record.recurring_frequency,
        status: record.status,
        tags: record.tags.map(tag => tag.id),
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
                                <div className="flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-gray-900 dark:to-gray-800">
                                    <div className="flex items-center gap-2 sm:gap-3">
                                        <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                                            <Edit2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                        </div>
                                        <div>
                                            <Dialog.Title className="text-lg sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
                                                Edit Transaction
                                            </Dialog.Title>
                                            <p className="text-[10px] sm:text-xs text-amber-700 dark:text-amber-300 mt-0.5 hidden sm:block">
                                                Update transaction details
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="p-1 sm:p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <X className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </button>
                                </div>

                                {/* ✅ RESPONSIVE INFO BANNER (Mobile Only) */}
                                <div className="sm:hidden px-3 py-2 text-[10px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/10 border-b border-amber-100 dark:border-amber-900/20">
                                    Editing transaction #{record.id}
                                </div>

                                {/* ✅ RESPONSIVE BODY */}
                                <div className="px-3 sm:px-6 py-3 sm:py-4 max-h-[calc(100vh-180px)] sm:max-h-[calc(100vh-200px)] overflow-y-auto">
                                    <RecordForm
                                        initialData={initialData}
                                        accounts={accounts}
                                        categories={categories}
                                        tags={tags}
                                        noteSuggestions={noteSuggestions}
                                        isEditing={true}
                                        recordId={record.id}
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
