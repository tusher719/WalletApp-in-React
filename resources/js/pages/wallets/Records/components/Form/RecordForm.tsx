// resources/js/pages/wallets/Records/Form/RecordForm.tsx
// VERSION: 12.0 - FIXED Light/Dark Mode Buttons
// LAST UPDATED: 2025-01-17
// CHANGES: Fixed Create/Update button colors for both modes

import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import * as Icon from 'lucide-react';
import { cn } from '@/lib/utils';
import TransactionDatePicker from './TransactionDatePicker';

interface Account {
    id: number;
    name: string;
    amount: number;
}

interface Category {
    id: number;
    name: string;
    type: string;
    subcategories?: any[];
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Props {
    initialData?: any;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    isEditing?: boolean;
    recordId?: number;
    onSuccess?: () => void;
    onCancel?: () => void;
}

export default function RecordForm({
    initialData,
    accounts = [],
    categories = [],
    tags = [],
    isEditing = false,
    recordId,
    onSuccess,
    onCancel
}: Props) {
    const [formData, setFormData] = useState({
        type: initialData?.type || 'expense',
        amount: initialData?.amount || '',
        account_id: initialData?.account_id || '',
        to_account_id: initialData?.to_account_id || '',
        category_id: initialData?.category_id || '',
        subcategory_id: initialData?.subcategory_id || '',
        transaction_date: initialData?.transaction_date || new Date().toISOString().split('T')[0],
        note: initialData?.note || '',
        status: initialData?.status || 'completed',
        tags: initialData?.tags || [],
    });

    const [errors, setErrors] = useState<any>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [subcategories, setSubcategories] = useState<any[]>([]);

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(() => {
        if (initialData?.transaction_date) {
            return new Date(initialData.transaction_date);
        }
        return new Date();
    });

    const filteredCategories = categories.filter(cat => {
        if (formData.type === 'transfer') return true;
        return cat.type === formData.type;
    });

    useEffect(() => {
        if (formData.category_id) {
            const category = categories.find(c => c.id === Number(formData.category_id));
            setSubcategories(category?.subcategories || []);
        } else {
            setSubcategories([]);
        }
    }, [formData.category_id, categories]);

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev: any) => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
        if (field === 'category_id') {
            setFormData(prev => ({ ...prev, subcategory_id: '' }));
        }
        if (field === 'type' && value !== 'transfer') {
            setFormData(prev => ({ ...prev, to_account_id: '' }));
        }
    };

    const handleDateChange = (date: Date | undefined) => {
        setSelectedDate(date);
        if (date) {
            handleChange('transaction_date', format(date, 'yyyy-MM-dd'));
        }
    };

    const handleTagToggle = (tagId: number) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.includes(tagId)
                ? prev.tags.filter((id: number) => id !== tagId)
                : [...prev.tags, tagId]
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.amount || parseFloat(formData.amount) <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (!formData.account_id) {
            toast.error('Please select an account');
            return;
        }

        if (!formData.category_id) {
            toast.error('Please select a category');
            return;
        }

        setIsSubmitting(true);

        const submitData: any = {
            type: formData.type,
            amount: parseFloat(formData.amount),
            account_id: parseInt(formData.account_id),
            category_id: parseInt(formData.category_id),
            transaction_date: formData.transaction_date,
            status: formData.status,
            tags: formData.tags,
        };

        if (formData.subcategory_id) {
            submitData.subcategory_id = parseInt(formData.subcategory_id);
        }
        if (formData.note) submitData.note = formData.note;

        if (formData.type === 'transfer') {
            if (!formData.to_account_id) {
                toast.error('Please select destination account');
                setIsSubmitting(false);
                return;
            }
            submitData.to_account_id = parseInt(formData.to_account_id);
        }

        const endpoint = isEditing && recordId
            ? route('record.update', recordId)
            : route('record.store');

        const method = isEditing ? 'put' : 'post';

        // ✅ FIXED: Added preserveState and only options
        router[method](endpoint, submitData, {
            preserveScroll: true,
            preserveState: true, // ✅ NEW: Keep filters in state
            only: ['records'],    // ✅ NEW: Only reload records
            onSuccess: () => {
                toast.success(isEditing ? 'Transaction updated' : 'Transaction created');
                onSuccess?.();
            },
            onError: (errors) => {
                setErrors(errors);
                toast.error('Please fix the errors');
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    const typeConfig = {
        income: { icon: TrendingUp, color: 'bg-green-600 hover:bg-green-700', label: 'Income' },
        expense: { icon: TrendingDown, color: 'bg-red-600 hover:bg-red-700', label: 'Expense' },
        transfer: { icon: ArrowRightLeft, color: 'bg-blue-600 hover:bg-blue-700', label: 'Transfer' },
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type Selector */}
            <div className="grid grid-cols-3 gap-2">
                {(['income', 'expense', 'transfer'] as const).map(type => {
                    const config = typeConfig[type];
                    const TypeIcon = config.icon;
                    const isActive = formData.type === type;

                    return (
                        <Button
                            key={type}
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleChange('type', type)}
                            className={cn(
                                "h-10 flex items-center justify-center gap-2 transition-all",
                                isActive
                                    ? `${config.color} text-white border-transparent`
                                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                            )}
                        >
                            <TypeIcon className="h-4 w-4" />
                            <span className="text-sm">{config.label}</span>
                        </Button>
                    );
                })}
            </div>

            {/* 2 Column Grid */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Left Column */}
                <div className="space-y-3">
                    {/* Amount */}
                    <div className="space-y-1.5">
                        <Label htmlFor="amount" className="text-xs">Amount *</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-sm text-gray-500 dark:text-gray-400">৳</span>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="0.01"
                                required
                                value={formData.amount}
                                onChange={(e) => handleChange('amount', e.target.value)}
                                placeholder="0.00"
                                className="h-10 pl-8 text-right text-lg font-bold"
                            />
                        </div>
                    </div>

                    {/* Account */}
                    <div className="space-y-1.5">
                        <Label className="text-xs">{formData.type === 'transfer' ? 'From Account *' : 'Account *'}</Label>
                        <Select value={formData.account_id} onValueChange={(v) => handleChange('account_id', v)}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder="Select account" />
                            </SelectTrigger>
                            <SelectContent>
                                {accounts.map(acc => (
                                    <SelectItem key={acc.id} value={acc.id.toString()}>
                                        {acc.name} (৳{Number(acc.amount).toLocaleString()})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* To Account (Transfer only) */}
                    {formData.type === 'transfer' && (
                        <div className="space-y-1.5">
                            <Label className="text-xs">To Account *</Label>
                            <Select value={formData.to_account_id} onValueChange={(v) => handleChange('to_account_id', v)}>
                                <SelectTrigger className="h-10">
                                    <SelectValue placeholder="Select account" />
                                </SelectTrigger>
                                <SelectContent>
                                    {accounts
                                        .filter(acc => acc.id !== Number(formData.account_id))
                                        .map(acc => (
                                            <SelectItem key={acc.id} value={acc.id.toString()}>
                                                {acc.name}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Category */}
                    <div className="space-y-1.5">
                        <Label className="text-xs">Category *</Label>
                        <Select value={formData.category_id} onValueChange={(v) => handleChange('category_id', v)}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                {filteredCategories.map(cat => (
                                    <SelectItem key={cat.id} value={cat.id.toString()}>
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Subcategory */}
                    {subcategories.length > 0 && (
                        <div className="space-y-1.5">
                            <Label className="text-xs">Subcategory</Label>
                            <Select value={formData.subcategory_id} onValueChange={(v) => handleChange('subcategory_id', v)}>
                                <SelectTrigger className="h-10">
                                    <SelectValue placeholder="Select subcategory" />
                                </SelectTrigger>
                                <SelectContent>
                                    {subcategories.map(sub => (
                                        <SelectItem key={sub.id} value={sub.id.toString()}>
                                            {sub.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="space-y-3">
                    {/* Transaction Date */}
                    <div className="space-y-1.5">
                        <Label className="text-xs">Transaction Date *</Label>
                        <TransactionDatePicker
                            value={selectedDate}
                            onChange={handleDateChange}
                            className="w-full"
                        />
                    </div>

                    {/* Status */}
                    <div className="space-y-1.5">
                        <Label className="text-xs">Status *</Label>
                        <Select value={formData.status} onValueChange={(v) => handleChange('status', v)}>
                            <SelectTrigger className="h-10">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Note */}
                    <div className="space-y-1.5">
                        <Label className="text-xs">Note</Label>
                        <Textarea
                            value={formData.note}
                            onChange={(e) => handleChange('note', e.target.value)}
                            rows={formData.type === 'transfer' && !subcategories.length ? 4 : 3}
                            placeholder="Add a note (optional)"
                            className="resize-none"
                        />
                    </div>
                </div>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
                <div className="space-y-2">
                    <Label className="text-xs">Tags ({formData.tags.length} selected)</Label>
                    <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-2">
                        {tags.map(tag => {
                            const isSelected = formData.tags.includes(tag.id);
                            const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                            return (
                                <Badge
                                    key={tag.id}
                                    variant={isSelected ? 'default' : 'outline'}
                                    className="cursor-pointer transition-all hover:scale-105"
                                    onClick={() => handleTagToggle(tag.id)}
                                    style={isSelected ? {
                                        backgroundColor: tag.color,
                                        borderColor: tag.color,
                                        color: 'white'
                                    } : {
                                        borderColor: tag.color + '40',
                                        color: tag.color,
                                        backgroundColor: 'transparent'
                                    }}
                                >
                                    {isSelected && <Check className="mr-1 h-3 w-3" />}
                                    <TagIcon className="mr-1 h-3 w-3" />
                                    {tag.name}
                                </Badge>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Action Buttons - FIXED Light/Dark Mode */}
            <div className="flex items-center justify-end gap-2 border-t border-gray-200 dark:border-gray-700 pt-3">
                {onCancel && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onCancel}
                        className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    type="submit"
                    size="sm"
                    disabled={isSubmitting}
                    className="bg-green-600 hover:bg-green-700 text-white border-transparent dark:bg-green-600 dark:hover:bg-green-700"
                >
                    {isSubmitting ? 'Saving...' : isEditing ? 'Update Transaction' : 'Create Transaction'}
                </Button>
            </div>
        </form>
    );
}
