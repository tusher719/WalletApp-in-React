// resources/js/pages/wallets/Records/Components/Records/RecordCard.tsx
// VERSION: 10.0 - FIXED: SweetAlert2 delete confirmation instead of browser confirm
// ✅ Features: Bulk select, Time display, Payment method, Reference, Transfer fee, Beautiful delete modal

import React, { memo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import * as Icon from 'lucide-react';
import {
    ArrowRight, ArrowRightLeft, Edit2, Eye, Trash2, TrendingDown, TrendingUp, Clock,
    Hash, DollarSign, Banknote, CreditCard, Building2, Smartphone, FileCheck, MoreHorizontal,
    Sparkles
} from 'lucide-react';
import Swal from 'sweetalert2'; // ✅ ADD THIS IMPORT

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
}

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon: string;
    color: string;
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
    transaction_time: string;
    note?: string;
    status: string;
    payment_method?: string;
    reference_number?: string;
    transfer_fee?: number;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: Subcategory;
    tags: Tag[];
}

interface Props {
    record: Record;
    isSelected?: boolean;
    onSelect?: (id: number) => void;
    onEdit: (record: Record) => void;
    onShow: (record: Record) => void;
    onDelete: (id: number) => void;
}

// ✅ Payment Method Configuration
const PAYMENT_METHOD_CONFIG: Record<string, { icon: any; label: string; color: string }> = {
    cash: { icon: Banknote, label: 'Cash', color: 'text-green-600' },
    card: { icon: CreditCard, label: 'Card', color: 'text-blue-600' },
    bank_transfer: { icon: Building2, label: 'Bank Transfer', color: 'text-indigo-600' },
    mobile_banking: { icon: Smartphone, label: 'Mobile Banking', color: 'text-purple-600' },
    check: { icon: FileCheck, label: 'Check', color: 'text-orange-600' },
    other: { icon: MoreHorizontal, label: 'Other', color: 'text-gray-600' },
};

function RecordCard({ record, isSelected = false, onSelect, onEdit, onShow, onDelete }: Props) {
    const typeConfig = {
        income: {
            icon: TrendingUp,
            badge: 'bg-green-500',
            amountColor: 'text-green-700 dark:text-green-400',
        },
        expense: {
            icon: TrendingDown,
            badge: 'bg-red-500',
            amountColor: 'text-red-700 dark:text-red-400',
        },
        transfer: {
            icon: ArrowRightLeft,
            badge: 'bg-blue-500',
            amountColor: 'text-blue-700 dark:text-blue-400',
        },
    };

    const config = typeConfig[record.type];
    const TypeIcon = config.icon;
    const CategoryIcon = (Icon as any)[record.category.category_icon] || Icon.Circle;
    const AccountIcon = (Icon as any)[record.account.icon] || Icon.Wallet;
    const ToAccountIcon = record.to_account ? (Icon as any)[record.to_account.icon] || Icon.Wallet : null;

    // ✅ Format time for display
    const formatTime = (time: string) => {
        if (!time) return '';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    // ✅ Get payment method details
    const paymentMethodConfig = record.payment_method ?
        PAYMENT_METHOD_CONFIG[record.payment_method] || PAYMENT_METHOD_CONFIG.other : null;
    const PaymentIcon = paymentMethodConfig?.icon;

    // ✅ FIXED: Beautiful SweetAlert2 delete confirmation
    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();

        const result = await Swal.fire({
            title: 'Delete Transaction?',
            html: `
                <div class="text-left space-y-2">
                    <p class="text-sm text-red-600 dark:text-red-600 font-bold ">
                        Are you sure you want to delete this transaction?
                    </p>
                    <div class="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-1 rounded-sm border border-gray-200 dark:border-gray-700">
                            <p class="text-sm font-semibold text-gray-900 dark:text-white">
                                ${record.category.name}
                                ${record.subcategory ? ' / ' + record.subcategory.name : ''}
                            </p>
                            <p class="text-lg font-bold ${config.amountColor}">
                                ${record.type === 'expense' ? '-' : record.type === 'income' ? '+' : ''}৳${Number(record.amount).toLocaleString('en-BD')}
                            </p>
                            </div>
                            ${record.note ? `<p class="text-xs text-gray-500 dark:text-gray-400 italic ml-2">${record.note}</p>` : ''}
                    <p class="text-xs text-red-600 dark:text-red-400 font-medium">
                        ⚠️ This action cannot be undone!
                    </p>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#EF4444',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel',
            reverseButtons: true,
            focusCancel: true,
            customClass: {
                popup: 'dark:bg-gray-900 dark:text-white',
                title: 'dark:text-white',
                htmlContainer: 'dark:text-gray-300'
            }
        });

        if (result.isConfirmed) {
            onDelete(record.id);
        }
    };

    return (
        <Card
            className={`group border-l-4 px-0.5 py-0.5 transition-all hover:shadow-md ${
                isSelected ? 'ring-2 ring-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : ''
            }`}
            style={{ borderLeftColor: record.category.color }}
        >
            <div className="grid grid-cols-1 gap-2 py-2 lg:grid-cols-12 lg:gap-4 lg:items-center">

                {/* ✅ CHECKBOX + ICON */}
                <div className="flex items-center gap-2 lg:col-span-1 lg:justify-center">
                    {onSelect && (
                        <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onSelect(record.id)}
                            className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                            onClick={(e) => e.stopPropagation()}
                        />
                    )}

                    <div className="relative flex-shrink-0">
                        <div
                            className="flex h-8 w-8 items-center justify-center rounded-sm shadow-sm transition-transform group-hover:scale-105"
                            style={{
                                backgroundColor: record.category.color + '20',
                                borderColor: record.category.color + '40',
                                borderWidth: '1px',
                            }}
                        >
                            <CategoryIcon className="h-4 w-4" style={{ color: record.category.color }} />
                        </div>

                        {/* Type Badge */}
                        <div className={`absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full ${config.badge} shadow-md ring-2 ring-white dark:ring-gray-900`}>
                            <TypeIcon className="h-2 w-2 text-white" />
                        </div>
                    </div>

                    {/* Show category name on mobile only */}
                    <div className="flex-1 lg:hidden">
                        <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                            {record.category.name}
                        </h3>
                        {record.subcategory && (
                            <p className="truncate text-xs font-medium text-gray-600 dark:text-gray-400">
                                {record.subcategory.name}
                            </p>
                        )}
                    </div>
                </div>

                {/* Category Name (Desktop Only) */}
                <div className="hidden lg:flex lg:col-span-1 lg:flex-col lg:justify-center">
                    <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                        {record.category.name}
                    </h3>
                    {record.subcategory && (
                        <p className="truncate text-xs font-medium text-gray-600 dark:text-gray-400">
                            {record.subcategory.name}
                        </p>
                    )}
                </div>

                {/* Account Info + Payment Method + Reference */}
                <div className="flex flex-wrap items-center gap-1 lg:col-span-3">
                    {/* Account */}
                    <div
                        className="inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-xs font-normal"
                        style={{
                            backgroundColor: record.account.color + '15',
                            borderColor: record.account.color + '30',
                            borderWidth: '0.5px',
                            color: record.account.color,
                        }}
                    >
                        <AccountIcon className="h-3 w-3" />
                        <span>{record.account.name}</span>
                    </div>

                    {/* Transfer To Account + Fee */}
                    {record.type === 'transfer' && record.to_account && (
                        <>
                            <ArrowRight className="h-3 w-3 text-gray-400" />
                            <div
                                className="inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-normal"
                                style={{
                                    backgroundColor: record.to_account.color + '15',
                                    borderColor: record.to_account.color + '30',
                                    borderWidth: '0.5px',
                                    color: record.to_account.color,
                                }}
                            >
                                {ToAccountIcon && <ToAccountIcon className="h-3 w-3" />}
                                <span>{record.to_account.name}</span>
                            </div>

                            {/* ✅ Transfer Fee */}
                            {record.transfer_fee && record.transfer_fee > 0 && (
                                <div className="inline-flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 rounded-sm px-2 py-0.5 border border-orange-200 dark:border-orange-800">
                                    <DollarSign className="h-3 w-3" />
                                    <span>Fee: ৳{Number(record.transfer_fee).toLocaleString('en-BD', { minimumFractionDigits: 2 })}</span>
                                </div>
                            )}
                        </>
                    )}

                    {/* ✅ Payment Method */}
                    {paymentMethodConfig && (
                        <div className={`inline-flex items-center gap-1 text-xs ${paymentMethodConfig.color} bg-gray-50 dark:bg-gray-800 rounded-sm px-2 py-0.5 border border-gray-200 dark:border-gray-700`}>
                            {PaymentIcon && <PaymentIcon className="h-3 w-3" />}
                            <span>{paymentMethodConfig.label}</span>
                        </div>
                    )}

                    {/* ✅ Reference Number */}
                    {record.reference_number && (
                        <div className="inline-flex items-center gap-1 text-xs font-mono text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-sm px-2 py-0.5 border border-gray-200 dark:border-gray-700">
                            <Hash className="h-3 w-3" />
                            <span>{record.reference_number}</span>
                        </div>
                    )}
                </div>

                {/* Note/Comment */}
                <div className="lg:col-span-2">
                    {record.note ? (
                        <p className="line-clamp-1 text-xs italic text-gray-600 dark:text-gray-400">
                            {record.note}
                        </p>
                    ) : (
                        <p className="text-xs italic text-gray-400 dark:text-gray-500">No note</p>
                    )}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap items-center gap-1 lg:col-span-2">
                    {record.tags.slice(0, 2).map((tag) => {
                        const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                        return (
                            <Badge
                                key={tag.id}
                                className="text-xs font-medium"
                                style={{
                                    backgroundColor: tag.color + '20',
                                    borderColor: tag.color + '40',
                                    color: tag.color,
                                }}
                            >
                                <TagIcon className="h-3 w-3" />
                                {tag.name}
                            </Badge>
                        );
                    })}
                    {record.tags.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                            +{record.tags.length - 2}
                        </Badge>
                    )}
                </div>

                {/* ✅ TIME DISPLAY */}
                <div className="flex items-center gap-1 lg:col-span-1">
                    <Clock className="h-3 w-3 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatTime(record.transaction_time)}
                    </span>
                </div>

                {/* Amount */}
                <div className="flex items-center justify-between lg:col-span-1 lg:justify-end">
                    <div className="flex flex-col items-end">
                        <p className={`text-base font-bold ${config.amountColor}`}>
                            {record.type === 'expense' && '-'}
                            {record.type === 'income' && '+'}
                            ৳{Number(record.amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                        </p>

                        <span className="text-[10px] font-medium uppercase text-gray-400">
                            {record.type}
                            {record.status !== 'completed' && (
                                <span className="ml-1">
                                    {record.status === 'pending' && '⏳'}
                                    {record.status === 'cancelled' && '❌'}
                                </span>
                            )}
                        </span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-1 lg:col-span-1 lg:gap-1 lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            onShow(record);
                        }}
                        className="h-7 w-7 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                        title="View Details"
                    >
                        <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(record);
                        }}
                        className="h-7 w-7 p-0 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                        title="Edit"
                    >
                        <Edit2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDelete}
                        className="h-7 w-7 p-0 hover:bg-red-100 dark:hover:bg-red-900/30"
                        title="Delete"
                    >
                        <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </Button>
                </div>
            </div>
        </Card>
    );
}

export default memo(RecordCard);
