// resources/js/pages/wallets/Records/Components/Records/RecordCard.tsx
// VERSION: 11.0 - PHASE 1: Your Design Maintained + Complete Responsive + Dark Mode

import React, { memo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import * as Icon from 'lucide-react';
import {
    ArrowRight, ArrowRightLeft, Edit2, Eye, Trash2, TrendingDown, TrendingUp, Clock,
    Hash, DollarSign, Banknote, CreditCard, Building2, Smartphone, FileCheck, MoreHorizontal
} from 'lucide-react';
import Swal from 'sweetalert2';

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
    transaction_date?: string;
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
    [key: string]: any;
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
const PAYMENT_METHOD_CONFIG: { [key: string]: { icon: any; label: string; color: string } } = {
    cash: { icon: Banknote, label: 'Cash', color: 'text-emerald-600 dark:text-emerald-400' },
    card: { icon: CreditCard, label: 'Card', color: 'text-teal-600 dark:text-teal-400' },
    bank_transfer: { icon: Building2, label: 'Bank Transfer', color: 'text-teal-600 dark:text-teal-400' },
    mobile_banking: { icon: Smartphone, label: 'Mobile Banking', color: 'text-emerald-600 dark:text-emerald-400' },
    check: { icon: FileCheck, label: 'Check', color: 'text-neutral-600 dark:text-neutral-400' },
    other: { icon: MoreHorizontal, label: 'Other', color: 'text-neutral-600 dark:text-neutral-400' },
};

function RecordCard({ record, isSelected = false, onSelect, onEdit, onShow, onDelete }: Props) {
    const typeConfig = {
        income: {
            icon: TrendingUp,
            badge: 'bg-green-500 dark:bg-green-600',
            amountColor: 'text-green-700 dark:text-green-400',
        },
        expense: {
            icon: TrendingDown,
            badge: 'bg-red-500 dark:bg-red-600',
            amountColor: 'text-red-700 dark:text-red-400',
        },
        transfer: {
            icon: ArrowRightLeft,
            badge: 'bg-blue-500 dark:bg-blue-600',
            amountColor: 'text-blue-700 dark:text-blue-400',
        },
    };

    const config = typeConfig[record.type];
    const TypeIcon = config.icon;
    const CategoryIcon = (Icon as any)[record.category.category_icon] || Icon.Circle;
    const SubCategoryIcon = record.subcategory ? (Icon as any)[record.subcategory.subcat_icon] || Icon.Circle : null;
    const AccountIcon = (Icon as any)[record.account.icon] || Icon.Wallet;
    const ToAccountIcon = record.to_account ? (Icon as any)[record.to_account.icon] || Icon.Wallet : null;

    // Format time for display
    const formatTime = (time: string) => {
        if (!time) return '';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    // Get payment method details
    const paymentMethodConfig = record.payment_method ?
        PAYMENT_METHOD_CONFIG[record.payment_method] || PAYMENT_METHOD_CONFIG.other : null;
    const PaymentIcon = paymentMethodConfig?.icon;

    // ✅ DARK MODE: SweetAlert2 delete confirmation
    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();

        const isDark = document.documentElement.classList.contains('dark');

        const result = await Swal.fire({
            title: 'Delete Transaction?',
            html: `
                <div class="text-left space-y-2">
                    <p class="text-sm font-bold ${isDark ? 'text-red-400' : 'text-red-600'}">
                        Are you sure you want to delete this transaction?
                    </p>
                    <div class="flex justify-between items-center ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'} p-2 rounded-lg border">
                        <p class="text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}">
                            ${record.category.name}
                            ${record.subcategory ? ' / ' + record.subcategory.name : ''}
                        </p>
                        <p class="text-lg font-bold ${config.amountColor}">
                            ${record.type === 'expense' ? '-' : record.type === 'income' ? '+' : ''}৳${Number(record.amount).toLocaleString('en-BD')}
                        </p>
                    </div>
                    ${record.note ? `<p class="text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} italic ml-2">${record.note}</p>` : ''}
                    <p class="text-xs ${isDark ? 'text-red-400' : 'text-red-600'} font-medium">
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
            background: isDark ? '#1f2937' : '#ffffff',
            color: isDark ? '#f3f4f6' : '#1f2937',
            customClass: {
                popup: isDark ? 'dark:bg-gray-900' : '',
                title: isDark ? 'dark:text-white' : '',
                htmlContainer: isDark ? 'dark:text-gray-300' : ''
            }
        });

        if (result.isConfirmed) {
            onDelete(record.id);
        }
    };

    return (
        <Card
        className={`group px-2 sm:px-3 py-2 sm:py-1.5 transition-all hover:shadow-lg bg-white dark:bg-gray-800 ${
            isSelected ? 'ring-2 ring-emerald-500 dark:ring-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/20' : ''
        }`}
        style={{ borderLeftColor: record.category.color }}
        >
            {/* ✅ MOBILE: Vertical Layout (< 768px) */}
            <div className="flex flex-col gap-1 md:hidden">

                {/* Row 1: Checkbox + Icon + Category + Amount */}
                <div className="flex items-start gap-2">
                    {/* Checkbox + Icon */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                        {onSelect && (
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => onSelect(record.id)}
                                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-emerald-600 focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                            />
                        )}

                        <div className="relative flex-shrink-0">
                            <div
                                className="flex h-9 w-9 items-center justify-center rounded-lg shadow-sm transition-transform group-hover:scale-105"
                                style={{
                                    backgroundColor: record.category.color + '20',
                                    borderColor: record.category.color + '40',
                                    borderWidth: '1px',
                                }}
                            >
                                <CategoryIcon className="h-4 w-4" style={{ color: record.category.color }} />
                            </div>
                            <div className={`absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full ${config.badge} shadow-md ring-2 ring-white dark:ring-gray-800`}>
                                <TypeIcon className="h-2 w-2 text-white" />
                            </div>
                        </div>
                    </div>

                    {/* Category + Amount */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                                    {record.category.name}
                                </h3>
                                {record.subcategory && (
                                    <p className="truncate text-xs font-medium text-gray-600 dark:text-gray-400">

                                        {record.subcategory.name}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col items-end flex-shrink-0">
                                <p className={`text-base font-bold ${config.amountColor}`}>
                                    {record.type === 'expense' && '-'}
                                    {record.type === 'income' && '+'}
                                    ৳{Number(record.amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </p>
                                <span className="text-[9px] font-medium uppercase text-gray-400 dark:text-gray-500">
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
                    </div>
                </div>

                {/* Row 2: Account + Transfer Info */}
                <div className="flex flex-wrap items-center gap-1 pl-12">
                    <div
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
                        style={{
                            backgroundColor: record.account.color + '15',
                            borderColor: record.account.color + '30',
                            borderWidth: '1px',
                            color: record.account.color,
                        }}
                    >
                        <AccountIcon className="h-3 w-3" />
                        <span>{record.account.name}</span>
                    </div>

                    {record.type === 'transfer' && record.to_account && (
                        <>
                            <ArrowRight className="h-3 w-3 text-gray-400 dark:text-gray-500" />
                            <div
                                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
                                style={{
                                    backgroundColor: record.to_account.color + '15',
                                    borderColor: record.to_account.color + '30',
                                    borderWidth: '1px',
                                    color: record.to_account.color,
                                }}
                            >
                                {ToAccountIcon && <ToAccountIcon className="h-3 w-3" />}
                                <span>{record.to_account.name}</span>
                            </div>

                            {record.transfer_fee && record.transfer_fee > 0 && (
                                <div className="inline-flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 rounded-md px-2 py-0.5 border border-orange-200 dark:border-orange-800">
                                    <DollarSign className="h-3 w-3" />
                                    <span>৳{Number(record.transfer_fee).toLocaleString('en-BD')}</span>
                                </div>
                            )}
                        </>
                    )}

                    {paymentMethodConfig && (
                        <div className={`inline-flex items-center gap-1 text-xs ${paymentMethodConfig.color} bg-gray-50 dark:bg-gray-800 rounded-md px-2 py-0.5 border border-gray-200 dark:border-gray-700`}>
                            {PaymentIcon && <PaymentIcon className="h-3 w-3" />}
                            <span>{paymentMethodConfig.label}</span>
                        </div>
                    )}

                    {record.reference_number && (
                        <div className="inline-flex items-center gap-1 text-xs font-mono text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-md px-2 py-0.5 border border-gray-200 dark:border-gray-700">
                            <Hash className="h-3 w-3" />
                            <span className="truncate max-w-[100px]">{record.reference_number}</span>
                        </div>
                    )}
                </div>

                {/* Row 3: Note */}
                {record.note && (
                    <div className="pl-12">
                        <p className="line-clamp-2 text-xs italic text-gray-600 dark:text-gray-400">
                            {record.note}
                        </p>
                    </div>
                )}

                {/* Row 4: Tags + Time */}
                <div className="flex items-center justify-between pl-12">
                    <div className="flex flex-wrap items-center gap-1 flex-1 min-w-0">
                        {record.tags.slice(0, 2).map((tag) => {
                            const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                            return (
                                <Badge
                                    key={tag.id}
                                    className="text-[10px] font-medium border"
                                    style={{
                                        backgroundColor: tag.color + '15',
                                        borderColor: tag.color + '40',
                                        color: tag.color,
                                    }}
                                >
                                    <TagIcon className="h-2.5 w-2.5 mr-0.5" />
                                    <span className="truncate max-w-[60px]">{tag.name}</span>
                                </Badge>
                            );
                        })}
                        {record.tags.length > 2 && (
                            <Badge variant="secondary" className="text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                                +{record.tags.length - 2}
                            </Badge>
                        )}
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                        <Clock className="h-3 w-3 text-gray-400 dark:text-gray-500" />
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatTime(record.transaction_time)}
                        </span>
                    </div>
                </div>

                {/* Row 5: Actions */}
                <div className="flex items-center justify-end gap-1 pl-12 pt-1 border-t border-gray-200 dark:border-gray-700">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            onShow(record);
                        }}
                        className="h-7 px-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                        <Eye className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 mr-1" />
                        <span className="text-xs">View</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(record);
                        }}
                        className="h-7 px-2 hover:bg-amber-100 dark:hover:bg-amber-900/30"
                    >
                        <Edit2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 mr-1" />
                        <span className="text-xs">Edit</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDelete}
                        className="h-7 px-2 hover:bg-red-100 dark:hover:bg-red-900/30"
                    >
                        <Trash2 className="h-3.5 w-3.5 text-red-600 dark:text-red-400 mr-1" />
                        <span className="text-xs">Delete</span>
                    </Button>
                </div>
            </div>

            {/* ✅ DESKTOP: Horizontal Grid Layout (≥ 768px) */}
            <div className="hidden md:grid md:grid-cols-12 md:gap-1 lg:gap-1 md:items-center">

                {/* Checkbox + Icon + Category (Col 1-3) */}
                <div className="col-span-3 flex items-center gap-2">
                    {onSelect && (
                        <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onSelect(record.id)}
                            className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-emerald-600 focus:ring-2 focus:ring-emerald-500 dark:bg-gray-700 cursor-pointer flex-shrink-0"
                            onClick={(e) => e.stopPropagation()}
                        />
                    )}

                    <div className="relative flex-shrink-0">
                        <div
                            className="flex h-9 w-9 items-center justify-center rounded-lg shadow-sm transition-transform group-hover:scale-105"
                            style={{
                                backgroundColor: record.category.color + '20',
                                borderColor: record.category.color + '40',
                                borderWidth: '1px',
                            }}
                        >
                            <CategoryIcon className="h-4 w-4" style={{ color: record.category.color }} />
                        </div>
                        <div className={`absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full ${config.badge} shadow-md ring-2 ring-white dark:ring-gray-800`}>
                            <TypeIcon className="h-2 w-2 text-white" />
                        </div>
                    </div>

                    <div className="flex-1 min-w-0">
                        <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                            {record.category.name}
                        </h3>
                        {record.subcategory && (
                            <p className="truncate text-xs font-medium text-gray-600 dark:text-gray-400">
                                <SubCategoryIcon className="h-3 w-3 mr-1 inline-block" style={{ color: record.subcategory.color }} />
                                {record.subcategory.name}
                            </p>
                        )}
                    </div>
                </div>

                {/* Account + Payment (Col 4-6) */}
                <div className="col-span-2 flex flex-wrap items-center gap-1 min-w-0">
                    <div
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
                        style={{
                            backgroundColor: record.account.color + '15',
                            borderColor: record.account.color + '30',
                            borderWidth: '1px',
                            color: record.account.color,
                        }}
                    >
                        <AccountIcon className="h-3 w-3" />
                        <span className="truncate max-w-[80px]">{record.account.name}</span>
                    </div>

                    {record.type === 'transfer' && record.to_account && (
                        <>
                            <ArrowRight className="h-3 w-3 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                            <div
                                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
                                style={{
                                    backgroundColor: record.to_account.color + '15',
                                    borderColor: record.to_account.color + '30',
                                    borderWidth: '1px',
                                    color: record.to_account.color,
                                }}
                            >
                                {ToAccountIcon && <ToAccountIcon className="h-3 w-3" />}
                                <span className="truncate max-w-[80px]">{record.to_account.name}</span>
                            </div>
                        </>
                    )}

                    {/* {paymentMethodConfig && (
                        <div className={`inline-flex items-center gap-1 text-xs ${paymentMethodConfig.color} bg-gray-50 dark:bg-gray-800 rounded-md px-2 py-0.5 border border-gray-200 dark:border-gray-700`}>
                            {PaymentIcon && <PaymentIcon className="h-3 w-3" />}
                            <span className="hidden lg:inline">{paymentMethodConfig.label}</span>
                        </div>
                    )} */}
                </div>

                {/* Note (Col 7-8) */}
                <div className="col-span-2 min-w-0">
                    {record.note ? (
                        <p className="line-clamp-1 text-xs italic text-gray-600 dark:text-gray-400">
                            {record.note}
                        </p>
                    ) : (
                        <p className="text-xs italic text-gray-400 dark:text-gray-500">No note</p>
                    )}
                </div>

                {/* Tags (Col 9) */}
                <div className="col-span-2 flex flex-wrap items-center gap-1">
                    {record.tags.slice(0, 2).map((tag) => {
                        const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                        return (
                            <Badge
                                key={tag.id}
                                className="text-[10px] font-medium border"
                                style={{
                                    backgroundColor: tag.color + '15',
                                    borderColor: tag.color + '40',
                                    color: tag.color,
                                }}
                            >
                                <TagIcon className="h-2.5 w-2.5" />
                                <span className="truncate max-w-[60px]">{tag.name}</span>
                            </Badge>
                        );
                    })}
                    {record.tags.length > 1 && (
                        <Badge variant="secondary" className="text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                            +{record.tags.length - 1}
                        </Badge>
                    )}
                </div>

                {/* Time (Col 10) */}
                <div className="col-span-1 flex items-center gap-1 justify-center">
                    <Clock className="h-3 w-3 text-gray-400 dark:text-gray-500" />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatTime(record.transaction_time)}
                    </span>
                </div>

                {/* Amount (Col 11) */}
                <div className="col-span-1 flex flex-col items-end">
                    <p className={`text-base font-bold ${config.amountColor}`}>
                        {record.type === 'expense' && '-'}
                        {record.type === 'income' && '+'}
                        ৳{Number(record.amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                    </p>
                    <span className="text-[9px] font-medium uppercase text-gray-400 dark:text-gray-500">
                        {record.type}
                        {record.status !== 'completed' && (
                            <span className="ml-1">
                                {record.status === 'pending' && '⏳'}
                                {record.status === 'cancelled' && '❌'}
                            </span>
                        )}
                    </span>
                </div>

                {/* Actions (Col 12) */}
                <div className="col-span-1 flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            onShow(record);
                        }}
                        className="h-7 w-7 p-0 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                        title="View Details"
                    >
                        <Eye className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
