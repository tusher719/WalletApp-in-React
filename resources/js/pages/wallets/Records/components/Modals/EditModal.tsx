// resources/js/pages/wallets/Records/components/Modals/EditModal.tsx
// VERSION: 3.0 - FIXED: Note Suggestions Prop

import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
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

    // ✅ DEBUG: Check if prop is received
    React.useEffect(() => {
        if (isOpen) {
            console.log('🟡 EditModal - noteSuggestions:', noteSuggestions);
            console.log('🟡 EditModal - suggestions count:', noteSuggestions?.length || 0);
        }
    }, [isOpen, noteSuggestions]);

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
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-gray-900 dark:to-gray-900">
                                    <Dialog.Title className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                        Edit Transaction
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="px-6 py-1 text-sm text-gray-600 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                                    Update transaction details
                                </div>

                                {/* Body */}
                                <div className="px-6 py-4 max-h-[calc(100vh-200px)] overflow-y-auto">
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
