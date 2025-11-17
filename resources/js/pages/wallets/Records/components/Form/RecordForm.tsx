// resources/js/pages/wallets/Records/Form/RecordForm.tsx
// VERSION: 10.0 - MOBILE RESPONSIVE + ORIGINAL DESIGN
// LAST UPDATED: 2025-01-17
// FEATURES: Mobile-first responsive design

import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format, parseISO, subDays, isAfter, isBefore, isSameDay } from 'date-fns';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Check, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import * as Icon from 'lucide-react';
import { cn } from '@/lib/utils';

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

// ✅ Quick Date Options - Easy to customize
const QUICK_DATES = [
    { label: 'Today', days: 0, icon: '📅', color: 'bg-blue-500' },
    { label: 'Yesterday', days: -1, icon: '⏮️', color: 'bg-purple-500' },
    { label: '7 days ago', days: -7, icon: '📆', color: 'bg-orange-500' },
    { label: '30 days ago', days: -30, icon: '🗓️', color: 'bg-pink-500' },
];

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

    const [date, setDate] = useState<Date | undefined>(() => {
        if (initialData?.transaction_date) {
            try {
                const parsedDate = parseISO(initialData.transaction_date);
                if (!isNaN(parsedDate.getTime())) {
                    return parsedDate;
                }
            } catch (error) {
                console.error('Invalid date format:', initialData.transaction_date);
            }
        }
        return new Date();
    });

    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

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

    const handleTagToggle = (tagId: number) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.includes(tagId)
                ? prev.tags.filter((id: number) => id !== tagId)
                : [...prev.tags, tagId]
        }));
    };

    const handleQuickDate = (days: number) => {
        const selectedDate = subDays(new Date(), Math.abs(days));
        const minDate = new Date('1900-01-01');
        const maxDate = new Date();

        if (isBefore(selectedDate, minDate) || isAfter(selectedDate, maxDate)) {
            return;
        }

        setDate(selectedDate);
        handleChange('transaction_date', format(selectedDate, 'yyyy-MM-dd'));
    };

    const handleDateSelect = (selectedDate: Date | undefined) => {
        if (!selectedDate) return;

        const minDate = new Date('1900-01-01');
        const maxDate = new Date();

        if (isAfter(selectedDate, maxDate) || isBefore(selectedDate, minDate)) {
            return;
        }

        setDate(selectedDate);
        handleChange('transaction_date', format(selectedDate, 'yyyy-MM-dd'));
        setIsCalendarOpen(false);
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

        router[method](endpoint, submitData, {
            preserveScroll: true,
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
        income: { icon: TrendingUp, color: 'bg-green-600', label: 'Income' },
        expense: { icon: TrendingDown, color: 'bg-red-600', label: 'Expense' },
        transfer: { icon: ArrowRightLeft, color: 'bg-blue-600', label: 'Transfer' },
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type Selector */}
            <div className="grid grid-cols-3 gap-2">
                {(['income', 'expense', 'transfer'] as const).map(type => {
                    const config = typeConfig[type];
                    const TypeIcon = config.icon;
                    return (
                        <Button
                            key={type}
                            type="button"
                            variant={formData.type === type ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleChange('type', type)}
                            className={cn(
                                "h-10 flex items-center justify-center gap-2",
                                formData.type === type && config.color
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
                            <span className="absolute left-3 top-2.5 text-sm text-gray-500">৳</span>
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
                    {/* ✅ MOBILE RESPONSIVE Date Picker */}
                    <div className="space-y-1.5">
                        <Label className="text-xs">Transaction Date *</Label>
                        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className={cn(
                                        "h-12 w-full justify-start text-left font-normal",
                                        !date && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date ? (
                                        <div className="flex flex-col">
                                            <span className="font-semibold">
                                                {format(date, 'MMMM dd, yyyy')}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {format(date, 'EEEE')}
                                            </span>
                                        </div>
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            {/* ✅ Mobile Responsive Popover */}
                            <PopoverContent
                                className="w-auto p-0 max-w-[calc(100vw-2rem)]"
                                align="start"
                                side="bottom"
                                sideOffset={8}
                            >
                                <div className="space-y-3 p-3">
                                    {/* Quick Select Section */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="text-xs font-semibold text-muted-foreground">
                                                Quick Select
                                            </div>
                                            {date && (
                                                <Badge variant="secondary" className="text-[10px]">
                                                    {format(date, 'MMM dd')}
                                                </Badge>
                                            )}
                                        </div>

                                        {/* ✅ Responsive Grid: 2 cols mobile, 2 cols desktop */}
                                        <div className="grid grid-cols-2 gap-2">
                                            {QUICK_DATES.map((option) => {
                                                const targetDate = subDays(new Date(), Math.abs(option.days));
                                                const isSelected = date && isSameDay(date, targetDate);

                                                return (
                                                    <Button
                                                        key={option.label}
                                                        type="button"
                                                        variant={isSelected ? "default" : "outline"}
                                                        size="sm"
                                                        onClick={() => handleQuickDate(option.days)}
                                                        className={cn(
                                                            "h-9 text-xs font-medium",
                                                            isSelected && option.color
                                                        )}
                                                    >
                                                        <span className="mr-1.5">{option.icon}</span>
                                                        {option.label}
                                                    </Button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="border-t pt-3">
                                        {/* ✅ Calendar - Scales on mobile */}
                                        <div className="overflow-x-auto">
                                            <Calendar
                                                mode="single"
                                                selected={date}
                                                onSelect={handleDateSelect}
                                                disabled={(date) =>
                                                    isAfter(date, new Date()) || isBefore(date, new Date('1900-01-01'))
                                                }
                                                fromDate={new Date('1900-01-01')}
                                                toDate={new Date()}
                                                initialFocus
                                            />
                                        </div>
                                    </div>

                                    {/* Warning Footer */}
                                    <div className="border-t pt-3 text-center">
                                        <p className="text-xs text-muted-foreground">
                                            ⚠️ Future dates are not allowed
                                        </p>
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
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
                    <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-lg border p-2">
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
                                        color: tag.color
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

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 border-t pt-3">
                {onCancel && (
                    <Button type="button" variant="outline" size="sm" onClick={onCancel}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" size="sm" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : isEditing ? 'Update Transaction' : 'Create Transaction'}
                </Button>
            </div>
        </form>
    );
}

/*
========================================
📚 QUICK REFERENCE: Add Custom Dates
========================================

STEP 1: Find QUICK_DATES array (line ~57)

STEP 2: Add your custom entry:
{
    label: 'Your Button Text',
    days: -X,  // X days ago (negative number)
    icon: '🎯', // Your emoji
    color: 'bg-yourcolor-500' // Tailwind color
}

EXAMPLE - Add "15 days ago":
{ label: '15 days ago', days: -15, icon: '📅', color: 'bg-indigo-500' }

EXAMPLE - Add "2 months ago":
{ label: '2 months ago', days: -60, icon: '🗓️', color: 'bg-red-500' }

That's it! No other code changes needed! ✨
*/
