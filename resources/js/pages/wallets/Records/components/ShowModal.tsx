// resources/js/pages/wallets/Records/Components/ShowModal.tsx
// VERSION: 2.0 - Beautiful Transaction Details View
// LAST UPDATED: 2025-01-16

import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import {
    X, TrendingUp, TrendingDown, ArrowRightLeft, Calendar,
    CreditCard, Hash, FileText, Eye, Tag as TagIcon,
    Clock, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';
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
            gradient: 'from-emerald-500 to-green-600',
            bg: 'bg-emerald-50 dark:bg-emerald-900/20',
            text: 'text-emerald-700 dark:text-emerald-400',
            label: 'Income'
        },
        expense: {
            icon: TrendingDown,
            gradient: 'from-rose-500 to-red-600',
            bg: 'bg-rose-50 dark:bg-rose-900/20',
            text: 'text-rose-700 dark:text-rose-400',
            label: 'Expense'
        },
        transfer: {
            icon: ArrowRightLeft,
            gradient: 'from-blue-500 to-cyan-600',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            text: 'text-blue-700 dark:text-blue-400',
            label: 'Transfer'
        }
    };

    const statusConfig = {
        completed: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
        pending: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
        cancelled: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' },
    };

    const config = typeConfig[record.type];
    const statusCfg = statusConfig[record.status as keyof typeof statusConfig] || statusConfig.completed;
    const TypeIcon = config.icon;
    const StatusIcon = statusCfg.icon;
    const CategoryIcon = (Icon as any)[record.category.category_icon] || Icon.Circle;

    const InfoCard = ({ icon: IconComponent, label, value, className = '' }: any) => (
        <div className={`rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/50 ${className}`}>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                {IconComponent && <IconComponent className="h-4 w-4" />}
                {label}
            </div>
            <div className="text-base font-semibold text-gray-900 dark:text-white">
                {value}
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
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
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
                            <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all dark:bg-gray-800">
                                {/* Header */}
                                <div className={`relative overflow-hidden bg-gradient-to-br ${config.gradient} px-6 py-5`}>
                                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41IiBvcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>

                                    <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
                                    <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>

                                    <div className="relative flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
                                                <Eye className="h-6 w-6 text-white" />
                                            </div>
                                            <div>
                                                <Dialog.Title className="text-2xl font-bold text-white">
                                                    Transaction Details
                                                </Dialog.Title>
                                                <p className="text-sm text-white/80">ID: #{record.id}</p>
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

                                {/* Body */}
                                <div className="max-h-[calc(100vh-250px)] space-y-6 overflow-y-auto px-6 py-6">
                                    {/* Amount Card - Hero */}
                                    <div className={`relative overflow-hidden rounded-2xl border-2 ${config.bg} p-6 shadow-lg`}>
                                        <div className="absolute right-4 top-4">
                                            <TypeIcon className={`h-24 w-24 opacity-10 ${config.text}`} />
                                        </div>
                                        <div className="relative">
                                            <div className="mb-2 flex items-center gap-2">
                                                <span className={`rounded-lg px-3 py-1 text-sm font-semibold ${config.text} bg-white dark:bg-gray-800`}>
                                                    {config.label}
                                                </span>
                                                <span className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-sm font-semibold ${statusCfg.color} ${statusCfg.bg}`}>
                                                    <StatusIcon className="h-4 w-4" />
                                                    {record.status}
                                                </span>
                                            </div>
                                            <div className={`text-4xl font-bold ${config.text}`}>
                                                {record.type === 'expense' && '-'}
                                                {record.type === 'income' && '+'}
                                                ৳{record.amount.toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Category & Account Info */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100 p-4 dark:border-gray-700 dark:from-gray-900/50 dark:to-gray-800/50">
                                            <div className="mb-3 text-sm font-medium text-gray-600 dark:text-gray-400">
                                                Category
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="rounded-xl p-3 shadow-lg"
                                                    style={{ backgroundColor: record.category.color + '20' }}
                                                >
                                                    <CategoryIcon className="h-6 w-6" style={{ color: record.category.color }} />
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900 dark:text-white">
                                                        {record.category.name}
                                                    </div>
                                                    {record.subcategory && (
                                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                                            {record.subcategory.name}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100 p-4 dark:border-gray-700 dark:from-gray-900/50 dark:to-gray-800/50">
                                            <div className="mb-3 text-sm font-medium text-gray-600 dark:text-gray-400">
                                                Account
                                            </div>
                                            <div className="space-y-2">
                                                <div className="font-semibold text-gray-900 dark:text-white">
                                                    {record.account.name}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                                    {record.account.account_type}
                                                </div>
                                                {record.type === 'transfer' && record.to_account && (
                                                    <>
                                                        <ArrowRightLeft className="h-4 w-4 text-gray-400" />
                                                        <div className="font-semibold text-gray-900 dark:text-white">
                                                            {record.to_account.name}
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Transaction Details Grid */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <InfoCard
                                            icon={Calendar}
                                            label="Date"
                                            value={new Date(record.transaction_date).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        />

                                        {record.payment_method && (
                                            <InfoCard
                                                icon={CreditCard}
                                                label="Payment Method"
                                                value={record.payment_method}
                                            />
                                        )}

                                        {record.reference_number && (
                                            <InfoCard
                                                icon={Hash}
                                                label="Reference Number"
                                                value={record.reference_number}
                                                className="sm:col-span-2"
                                            />
                                        )}

                                        {record.transfer_fee && record.transfer_fee > 0 && (
                                            <InfoCard
                                                label="Transfer Fee"
                                                value={`৳${record.transfer_fee.toLocaleString('en-BD', { minimumFractionDigits: 2 })}`}
                                            />
                                        )}
                                    </div>

                                    {/* Note */}
                                    {record.note && (
                                        <div className="rounded-xl border border-gray-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 dark:border-gray-700 dark:from-blue-900/10 dark:to-indigo-900/10">
                                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                                                <FileText className="h-4 w-4" />
                                                Note
                                            </div>
                                            <p className="text-gray-900 dark:text-white">{record.note}</p>
                                        </div>
                                    )}

                                    {/* Tags */}
                                    {record.tags.length > 0 && (
                                        <div>
                                            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                                                <TagIcon className="h-4 w-4" />
                                                Tags
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {record.tags.map(tag => {
                                                    const TagIconComponent = (Icon as any)[tag.icon] || Icon.Tag;
                                                    return (
                                                        <div
                                                            key={tag.id}
                                                            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 shadow-sm"
                                                            style={{
                                                                backgroundColor: tag.color + '15',
                                                                borderColor: tag.color + '40',
                                                                color: tag.color
                                                            }}
                                                        >
                                                            <TagIconComponent className="h-4 w-4" />
                                                            <span className="font-semibold">{tag.name}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Recurring Info */}
                                    {record.is_recurring && (
                                        <div className="rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-4 dark:border-purple-800 dark:from-purple-900/10 dark:to-pink-900/10">
                                            <div className="flex items-center gap-2 text-sm font-medium text-purple-700 dark:text-purple-400">
                                                <AlertCircle className="h-4 w-4" />
                                                Recurring Transaction
                                            </div>
                                            <p className="mt-1 text-gray-900 dark:text-white">
                                                Frequency: <span className="font-semibold">{record.recurring_frequency || 'Not set'}</span>
                                            </p>
                                        </div>
                                    )}

                                    {/* Timestamps */}
                                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/50">
                                        <div className="grid grid-cols-2 gap-4 text-xs text-gray-600 dark:text-gray-400">
                                            <div>
                                                <div className="font-medium">Created</div>
                                                <div className="mt-1">{new Date(record.created_at).toLocaleString()}</div>
                                            </div>
                                            <div>
                                                <div className="font-medium">Last Updated</div>
                                                <div className="mt-1">{new Date(record.updated_at).toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="border-t border-gray-200 px-6 py-4 dark:border-gray-700">
                                    <button
                                        onClick={onClose}
                                        className="w-full rounded-xl bg-gray-600 py-3 font-semibold text-white transition-all hover:bg-gray-700"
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
