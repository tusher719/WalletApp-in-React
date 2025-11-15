// resources/js/pages/wallets/Records/Components/ShowModal.tsx

import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X, TrendingUp, TrendingDown, ArrowRightLeft, Calendar, CreditCard, Hash, FileText } from 'lucide-react';
import * as Icon from 'lucide-react';

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
    account_type: string;
}

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
    type: string;
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon: string;
    color: string;
    nature: string;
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
    transaction_date: string;
    note?: string;
    status: string;
    payment_method?: string;
    reference_number?: string;
    transfer_fee?: number;
    is_recurring: boolean;
    recurring_frequency?: string;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: Subcategory;
    tags: Tag[];
    created_at: string;
    updated_at: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    record: Record;
}

export default function ShowModal({ isOpen, onClose, record }: Props) {
    const typeConfig = {
        income: {
            icon: TrendingUp,
            color: 'text-green-600',
            bg: 'bg-green-50 dark:bg-green-900/20',
            label: 'Income'
        },
        expense: {
            icon: TrendingDown,
            color: 'text-red-600',
            bg: 'bg-red-50 dark:bg-red-900/20',
            label: 'Expense'
        },
        transfer: {
            icon: ArrowRightLeft,
            color: 'text-blue-600',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            label: 'Transfer'
        }
    };

    const config = typeConfig[record.type];
    const TypeIcon = config.icon;
    const CategoryIcon = Icon[record.category.category_icon as keyof typeof Icon] as any || Icon.Circle;

    const InfoRow = ({ label, value, icon: IconComponent }: { label: string; value: string | React.ReactNode; icon?: any }) => (
        <div className="flex items-start gap-3 py-2">
            {IconComponent && (
                <div className="flex-shrink-0 mt-0.5">
                    <IconComponent className="w-4 h-4 text-gray-400" />
                </div>
            )}
            <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{label}</div>
                <div className="text-sm text-gray-900 dark:text-white">{value}</div>
            </div>
        </div>
    );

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
                            <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-lg bg-white dark:bg-gray-800 shadow-xl transition-all">
                                {/* Header */}
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Transaction Details
                                    </Dialog.Title>
                                    <button
                                        onClick={onClose}
                                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Body */}
                                <div className="px-6 py-4 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                                    {/* Amount Card */}
                                    <div className={`p-4 rounded-lg ${config.bg}`}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-3 rounded-lg bg-white dark:bg-gray-800 ${config.color}`}>
                                                    <TypeIcon className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="text-sm text-gray-600 dark:text-gray-400">
                                                        {config.label}
                                                    </div>
                                                    <div className={`text-2xl font-bold ${config.color}`}>
                                                        {record.type === 'expense' && '-'}
                                                        {record.type === 'income' && '+'}
                                                        ৳{record.amount.toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                record.status === 'completed'
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                    : record.status === 'pending'
                                                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                            }`}>
                                                {record.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Category */}
                                    <div>
                                        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Category
                                        </h3>
                                        <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                                            <div
                                                className="p-2 rounded-lg"
                                                style={{
                                                    backgroundColor: record.category.color + '20',
                                                    color: record.category.color
                                                }}
                                            >
                                                <CategoryIcon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {record.category.name}
                                                </div>
                                                {record.subcategory && (
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                        {record.subcategory.name}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Account Info */}
                                    <div>
                                        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Account
                                        </h3>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {record.account.name}
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    ({record.account.account_type})
                                                </span>
                                            </div>

                                            {record.type === 'transfer' && record.to_account && (
                                                <>
                                                    <div className="flex justify-center">
                                                        <ArrowRightLeft className="w-4 h-4 text-gray-400" />
                                                    </div>
                                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {record.to_account.name}
                                                        </div>
                                                        <span className="text-xs text-gray-500">
                                                            ({record.to_account.account_type})
                                                        </span>
                                                    </div>
                                                    {record.transfer_fee && record.transfer_fee > 0 && (
                                                        <div className="text-xs text-gray-500 dark:text-gray-400 px-3">
                                                            Transfer fee: ৳{record.transfer_fee.toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Additional Info */}
                                    <div>
                                        <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Details
                                        </h3>
                                        <div className="space-y-1 bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                                            <InfoRow
                                                label="Date"
                                                value={new Date(record.transaction_date).toLocaleDateString('en-US', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                                icon={Calendar}
                                            />

                                            {record.payment_method && (
                                                <InfoRow
                                                    label="Payment Method"
                                                    value={record.payment_method}
                                                    icon={CreditCard}
                                                />
                                            )}

                                            {record.reference_number && (
                                                <InfoRow
                                                    label="Reference Number"
                                                    value={record.reference_number}
                                                    icon={Hash}
                                                />
                                            )}

                                            {record.note && (
                                                <InfoRow
                                                    label="Note"
                                                    value={record.note}
                                                    icon={FileText}
                                                />
                                            )}

                                            {record.is_recurring && (
                                                <InfoRow
                                                    label="Recurring"
                                                    value={`${record.recurring_frequency || 'N/A'} frequency`}
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    {record.tags.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                                Tags
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {record.tags.map(tag => {
                                                    const TagIcon = Icon[tag.icon as keyof typeof Icon] as any || Icon.Tag;
                                                    return (
                                                        <div
                                                            key={tag.id}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
                                                            style={{
                                                                backgroundColor: tag.color + '20',
                                                                color: tag.color
                                                            }}
                                                        >
                                                            <TagIcon className="w-3.5 h-3.5" />
                                                            {tag.name}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Timestamps */}
                                    <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                                        <div className="text-xs text-gray-500 dark:text-gray-400 space-y-0.5">
                                            <div>Created: {new Date(record.created_at).toLocaleString()}</div>
                                            <div>Updated: {new Date(record.updated_at).toLocaleString()}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                                    <button
                                        onClick={onClose}
                                        className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
