// resources/js/pages/wallets/Templates/components/TemplateForm.tsx
// VERSION: 2.0 - FIXED: No empty SelectItem values

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import IconPicker from './IconPicker';
import ColorPicker from './ColorPicker';

interface Account {
    id: number;
    name: string;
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
    onSubmit: (data: any) => void;
    onCancel: () => void;
    isSubmitting: boolean;
    submitLabel: string;
    isEditing?: boolean;
}

const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'card', label: 'Card', icon: '💳' },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' },
    { value: 'mobile_banking', label: 'Mobile Banking', icon: '📱' },
    { value: 'check', label: 'Check', icon: '📝' },
    { value: 'other', label: 'Other', icon: '➕' },
];

export default function TemplateForm({
    initialData,
    accounts,
    categories,
    tags,
    onSubmit,
    onCancel,
    isSubmitting,
    submitLabel,
    isEditing = false
}: Props) {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        icon: initialData?.icon || 'Star',
        color: initialData?.color || '#10b981',
        type: initialData?.type || 'expense',
        default_amount: initialData?.default_amount || '',
        account_id: initialData?.account?.id?.toString() || '',
        category_id: initialData?.category?.id?.toString() || '',
        subcategory_id: initialData?.subcategory?.id?.toString() || '',
        to_account_id: initialData?.to_account?.id?.toString() || '',
        default_note: initialData?.default_note || '',
        payment_method: initialData?.payment_method || '',
        is_favorite: initialData?.is_favorite || false,
        tags: initialData?.tags?.map((t: Tag) => t.id) || [],
    });

    const [subcategories, setSubcategories] = useState<any[]>([]);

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const submitData: any = {
            name: formData.name,
            icon: formData.icon,
            color: formData.color,
            type: formData.type,
            account_id: parseInt(formData.account_id),
            category_id: parseInt(formData.category_id),
            is_favorite: formData.is_favorite,
            tags: formData.tags,
        };

        if (formData.default_amount) submitData.default_amount = parseFloat(formData.default_amount);
        if (formData.subcategory_id) submitData.subcategory_id = parseInt(formData.subcategory_id);
        if (formData.to_account_id) submitData.to_account_id = parseInt(formData.to_account_id);
        if (formData.default_note) submitData.default_note = formData.default_note;
        if (formData.payment_method) submitData.payment_method = formData.payment_method;

        onSubmit(submitData);
    };

    const typeConfig = {
        income: { icon: TrendingUp, color: 'bg-green-600 hover:bg-green-700', label: 'Income' },
        expense: { icon: TrendingDown, color: 'bg-red-600 hover:bg-red-700', label: 'Expense' },
        transfer: { icon: ArrowRightLeft, color: 'bg-blue-600 hover:bg-blue-700', label: 'Transfer' },
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Template Name */}
            <div className="space-y-2">
                <Label htmlFor="name">Template Name *</Label>
                <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="e.g., Monthly Salary"
                    required
                />
            </div>

            {/* Icon & Color */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Icon *</Label>
                    <IconPicker
                        value={formData.icon}
                        onChange={(icon) => handleChange('icon', icon)}
                    />
                </div>
                <div className="space-y-2">
                    <Label>Color *</Label>
                    <ColorPicker
                        value={formData.color}
                        onChange={(color) => handleChange('color', color)}
                    />
                </div>
            </div>

            {/* Type Selector */}
            <div className="space-y-2">
                <Label>Transaction Type *</Label>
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
                                disabled={isEditing}
                                onClick={() => handleChange('type', type)}
                                className={cn(
                                    "h-10",
                                    isActive
                                        ? `${config.color} text-white border-transparent`
                                        : "bg-white dark:bg-gray-800"
                                )}
                            >
                                <TypeIcon className="mr-1 h-4 w-4" />
                                {config.label}
                            </Button>
                        );
                    })}
                </div>
            </div>

            {/* Default Amount */}
            <div className="space-y-2">
                <Label htmlFor="amount">Default Amount (Optional)</Label>
                <div className="relative">
                    <span className="absolute left-3 top-2.5 text-sm text-gray-500">৳</span>
                    <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.default_amount}
                        onChange={(e) => handleChange('default_amount', e.target.value)}
                        placeholder="0.00"
                        className="pl-8 text-right"
                    />
                </div>
            </div>

            {/* Account */}
            <div className="space-y-2">
                <Label>Account *</Label>
                <Select value={formData.account_id} onValueChange={(v) => handleChange('account_id', v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                        {accounts.map(acc => (
                            <SelectItem key={acc.id} value={acc.id.toString()}>
                                {acc.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* To Account (Transfer only) */}
            {formData.type === 'transfer' && (
                <div className="space-y-2">
                    <Label>To Account</Label>
                    <Select value={formData.to_account_id || undefined} onValueChange={(v) => handleChange('to_account_id', v)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select destination account" />
                        </SelectTrigger>
                        <SelectContent>
                            {accounts.filter(acc => acc.id !== Number(formData.account_id)).map(acc => (
                                <SelectItem key={acc.id} value={acc.id.toString()}>
                                    {acc.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}

            {/* Category */}
            <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={formData.category_id} onValueChange={(v) => handleChange('category_id', v)}>
                    <SelectTrigger>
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

            {/* ✅ FIXED: Subcategory */}
            {subcategories.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Subcategory (Optional)</Label>
                        {formData.subcategory_id && (
                            <button
                                type="button"
                                onClick={() => handleChange('subcategory_id', '')}
                                className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
                            >
                                × Clear
                            </button>
                        )}
                    </div>
                    <Select
                        value={formData.subcategory_id || undefined}
                        onValueChange={(v) => handleChange('subcategory_id', v)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="None selected" />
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

            {/* ✅ FIXED: Payment Method */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label>Payment Method (Optional)</Label>
                    {formData.payment_method && (
                        <button
                            type="button"
                            onClick={() => handleChange('payment_method', '')}
                            className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
                        >
                            × Clear
                        </button>
                    )}
                </div>
                <Select
                    value={formData.payment_method || undefined}
                    onValueChange={(v) => handleChange('payment_method', v)}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="None selected" />
                    </SelectTrigger>
                    <SelectContent>
                        {PAYMENT_METHODS.map(method => (
                            <SelectItem key={method.value} value={method.value}>
                                <span className="mr-2">{method.icon}</span>
                                {method.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Default Note */}
            <div className="space-y-2">
                <Label htmlFor="note">Default Note</Label>
                <Textarea
                    id="note"
                    value={formData.default_note}
                    onChange={(e) => handleChange('default_note', e.target.value)}
                    placeholder="e.g., Monthly salary payment"
                    rows={3}
                />
            </div>

            {/* Tags */}
            {tags.length > 0 && (
                <div className="space-y-2">
                    <Label>Tags ({formData.tags.length} selected)</Label>
                    <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-2">
                        {tags.map(tag => {
                            const isSelected = formData.tags.includes(tag.id);
                            return (
                                <Badge
                                    key={tag.id}
                                    variant={isSelected ? 'default' : 'outline'}
                                    className="cursor-pointer"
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
                                    {tag.name}
                                </Badge>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Mark as Favorite */}
            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="favorite"
                    checked={formData.is_favorite}
                    onChange={(e) => handleChange('is_favorite', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <Label htmlFor="favorite" className="cursor-pointer">
                    ⭐ Mark as Favorite
                </Label>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 border-t pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-green-600 hover:bg-green-700 text-white"
                >
                    {isSubmitting ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </form>
    );
}
