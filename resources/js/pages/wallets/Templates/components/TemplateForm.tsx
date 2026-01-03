// resources/js/pages/wallets/Templates/components/TemplateForm.tsx
// VERSION: 4.0 - FIXED: Removed key props to prevent account/category deselection

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check, TrendingUp, TrendingDown, ArrowRightLeft, X, Banknote, CreditCard, Building2, Smartphone, FileCheck, MoreHorizontal, AlertCircle } from 'lucide-react';
import IconPicker from './IconPicker';
import ColorPicker from './ColorPicker';

interface Account {
    id: number;
    name: string;
    icon?: string;
    color?: string;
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
    { value: 'cash', label: 'Cash', icon: Banknote },
    { value: 'card', label: 'Card', icon: CreditCard },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: Building2 },
    { value: 'mobile_banking', label: 'Mobile Banking', icon: Smartphone },
    { value: 'check', label: 'Check', icon: FileCheck },
    { value: 'other', label: 'Other', icon: MoreHorizontal },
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
        name: '',
        icon: 'Star',
        color: '#10b981',
        type: 'expense' as 'income' | 'expense' | 'transfer',
        default_amount: '',
        account_id: '',
        category_id: '',
        subcategory_id: '',
        to_account_id: '',
        default_note: '',
        payment_method: '',
        is_favorite: false,
        tags: [] as number[],
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [subcategories, setSubcategories] = useState<any[]>([]);

    // Initialize form with data (for edit mode) - Only run once!
    useEffect(() => {
        if (initialData && initialData.id) {
            console.log('🔄 Loading initialData:', initialData);

            const newFormData: any = {
                name: initialData.name || '',
                icon: initialData.icon || 'Star',
                color: initialData.color || '#10b981',
                type: initialData.type || 'expense',
                default_amount: initialData.default_amount || '',
                default_note: initialData.default_note || '',
                is_favorite: initialData.is_favorite || false,
                tags: initialData.tags?.map((t: Tag) => t.id) || [],
            };

            // Only set if exists in initialData
            if (initialData.account?.id) {
                newFormData.account_id = initialData.account.id.toString();
            }
            if (initialData.category?.id) {
                newFormData.category_id = initialData.category.id.toString();
            }
            if (initialData.subcategory?.id) {
                newFormData.subcategory_id = initialData.subcategory.id.toString();
            }
            if (initialData.to_account?.id) {
                newFormData.to_account_id = initialData.to_account.id.toString();
            }
            if (initialData.payment_method) {
                newFormData.payment_method = initialData.payment_method;
            }

            console.log('✅ Setting formData:', newFormData);
            setFormData(prev => ({ ...prev, ...newFormData }));
        }
    }, [initialData?.id]); // Only re-run if template ID changes

    const filteredCategories = categories.filter(cat => {
        if (formData.type === 'transfer') return true;
        return cat.type === formData.type;
    });

    // Update subcategories when category changes
    useEffect(() => {
        if (formData.category_id) {
            const category = categories.find(c => c.id === Number(formData.category_id));
            const subs = category?.subcategories || [];
            setSubcategories(subs);

            // Clear subcategory_id ONLY if it's not valid for new category
            if (formData.subcategory_id && !subs.find(s => s.id === Number(formData.subcategory_id))) {
                setFormData(prev => ({ ...prev, subcategory_id: '' }));
            }
        } else {
            setSubcategories([]);
            if (formData.subcategory_id) {
                setFormData(prev => ({ ...prev, subcategory_id: '' }));
            }
        }
    }, [formData.category_id]); // Remove 'categories' from dependency!

    const handleChange = (field: string, value: any) => {
        // CRITICAL: Prevent empty string updates during component initialization
        // This happens when Select components transition from uncontrolled to controlled
        if (value === '' && (field === 'account_id' || field === 'category_id' || field === 'payment_method' || field === 'subcategory_id' || field === 'to_account_id')) {
            console.log(`⚠️ Blocked empty ${field} update during initialization`);
            return;
        }

        console.log(`${field} updated:`, value);
        setFormData(prev => {
            const updated = { ...prev, [field]: value };
            return updated;
        });

        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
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

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) newErrors.name = 'Template name is required';
        if (!formData.account_id) newErrors.account_id = 'Account is required';
        if (!formData.category_id) newErrors.category_id = 'Category is required';
        if (formData.type === 'transfer' && !formData.to_account_id) {
            newErrors.to_account_id = 'Destination account is required for transfers';
        }
        if (formData.type === 'transfer' && formData.account_id === formData.to_account_id) {
            newErrors.to_account_id = 'Source and destination accounts must be different';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const submitData: any = {
            name: formData.name.trim(),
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
        if (formData.default_note.trim()) submitData.default_note = formData.default_note.trim();
        if (formData.payment_method) submitData.payment_method = formData.payment_method;

        onSubmit(submitData);
    };

    const typeConfig = {
        income: {
            icon: TrendingUp,
            color: 'bg-green-600 hover:bg-green-700 border-green-600',
            textColor: 'text-green-600 dark:text-green-400',
            label: 'Income'
        },
        expense: {
            icon: TrendingDown,
            color: 'bg-red-600 hover:bg-red-700 border-red-600',
            textColor: 'text-red-600 dark:text-red-400',
            label: 'Expense'
        },
        transfer: {
            icon: ArrowRightLeft,
            color: 'bg-blue-600 hover:bg-blue-700 border-blue-600',
            textColor: 'text-blue-600 dark:text-blue-400',
            label: 'Transfer'
        },
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Basic Info */}
            <div className="space-y-4 p-4 rounded-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-center text-gray-400 dark:text-white">Basic Information</h3>

                <div className="space-y-2 mt-2">
                    <Label htmlFor="name" className="flex items-center gap-1">
                        Template Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="e.g., Monthly Salary, Grocery Shopping"
                        className={errors.name ? "border-red-500 focus-visible:ring-red-500" : ""}
                    />
                    {errors.name && (
                        <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.name}
                        </p>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                            Icon <span className="text-red-500">*</span>
                        </Label>
                        <IconPicker
                            value={formData.icon}
                            onChange={(icon) => handleChange('icon', icon)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                            Color <span className="text-red-500">*</span>
                        </Label>
                        <ColorPicker
                            value={formData.color}
                            onChange={(color) => handleChange('color', color)}
                        />
                    </div>
                </div>
            </div>

            {/* Section 2: Transaction Type */}
            <div className="space-y-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-center text-gray-400 dark:text-white">Transaction Details</h3>

                <div className="space-y-2">
                    <Label className="flex items-center gap-1">
                        Transaction Type <span className="text-red-500">*</span>
                        {isEditing && <span className="text-xs text-gray-500">(cannot be changed)</span>}
                    </Label>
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
                                    disabled={isEditing}
                                    onClick={() => handleChange('type', type)}
                                    className={`h-12 flex items-center justify-between gap-1 transition-all ${
                                        isActive
                                            ? `${config.color} text-white dark:text-white border-transparent shadow-md`
                                            : "bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                                    }`}
                                >
                                    <TypeIcon className={`h-5 w-5 ${isActive ? "text-white" : config.textColor}`} />
                                    <span className={`text-xs font-medium ${isActive ? "text-white" : config.textColor}`}>{config.label}</span>
                                </Button>
                            );
                        })}
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="amount">Default Amount (Optional)</Label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">৳</span>
                        <Input
                            id="amount"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.default_amount}
                            onChange={(e) => handleChange('default_amount', e.target.value)}
                            placeholder="0.00"
                            className={`pl-8 text-right ${
                                formData.type === 'income'
                                    ? 'focus:border-green-500 focus:ring-green-500'
                                    : formData.type === 'expense'
                                    ? 'focus:border-red-500 focus:ring-red-500'
                                    : 'focus:border-blue-500 focus:ring-blue-500'
                            }`}
                        />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Leave empty if amount varies each time
                    </p>
                </div>
            </div>

            {/* Section 3: Accounts */}
            <div className="space-y-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-center text-gray-400 dark:text-white">Accounts</h3>

                <div className="space-y-2">
                    <Label className="flex items-center gap-1">
                        {formData.type === 'transfer' ? 'From Account' : 'Account'} <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.account_id} onValueChange={(v) => handleChange('account_id', v)}>
                        <SelectTrigger className={errors.account_id ? "border-red-500" : ""}>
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
                    {errors.account_id && (
                        <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.account_id}
                        </p>
                    )}
                </div>

                {formData.type === 'transfer' && (
                    <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                            To Account <span className="text-red-500">*</span>
                        </Label>
                        <Select value={formData.to_account_id || undefined} onValueChange={(v) => handleChange('to_account_id', v)}>
                            <SelectTrigger className={errors.to_account_id ? "border-red-500" : ""}>
                                <SelectValue placeholder="Select destination account" />
                            </SelectTrigger>
                            <SelectContent>
                                {accounts.filter(acc => acc.id.toString() !== formData.account_id).map(acc => (
                                    <SelectItem key={acc.id} value={acc.id.toString()}>
                                        {acc.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.to_account_id && (
                            <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                {errors.to_account_id}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Section 4: Category */}
            <div className="space-y-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-center text-gray-400 dark:text-white">Category</h3>

                <div className="space-y-2">
                    <Label className="flex items-center gap-1">
                        Category <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.category_id} onValueChange={(v) => handleChange('category_id', v)}>
                        <SelectTrigger className={errors.category_id ? "border-red-500" : ""}>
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
                    {errors.category_id && (
                        <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.category_id}
                        </p>
                    )}
                </div>

                {subcategories.length > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label>Subcategory (Optional)</Label>
                            {formData.subcategory_id && (
                                <button
                                    type="button"
                                    onClick={() => handleChange('subcategory_id', '')}
                                    className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
                                >
                                    <X className="h-3 w-3" /> Clear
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

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label>Payment Method (Optional)</Label>
                        {formData.payment_method && (
                            <button
                                type="button"
                                onClick={() => handleChange('payment_method', '')}
                                className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
                            >
                                <X className="h-3 w-3" /> Clear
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
                            {PAYMENT_METHODS.map(method => {
                                const MethodIcon = method.icon;
                                return (
                                    <SelectItem key={method.value} value={method.value}>
                                        <div className="flex items-center gap-2">
                                            <MethodIcon className="h-4 w-4" />
                                            {method.label}
                                        </div>
                                    </SelectItem>
                                );
                            })}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Section 5: Additional Details */}
            <div className="space-y-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-center text-gray-400 dark:text-white">Additional Details</h3>

                <div className="space-y-2">
                    <Label htmlFor="note">Default Note</Label>
                    <Textarea
                        id="note"
                        value={formData.default_note}
                        onChange={(e) => handleChange('default_note', e.target.value)}
                        placeholder="e.g., Monthly salary payment from company"
                        rows={3}
                        className="resize-none"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        This note will be pre-filled when using this template
                    </p>
                </div>

                {tags.length > 0 && (
                    <div className="space-y-2">
                        <Label>Tags ({formData.tags.length} selected)</Label>
                        <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3">
                            {tags.map(tag => {
                                const isSelected = formData.tags.includes(tag.id);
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
                                            borderColor: tag.color + '60',
                                            color: tag.color,
                                            backgroundColor: tag.color + '10'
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

                <div className="flex items-center gap-2 pt-2">
                    <input
                        type="checkbox"
                        id="favorite"
                        checked={formData.is_favorite}
                        onChange={(e) => handleChange('is_favorite', e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500 cursor-pointer"
                    />
                    <Label htmlFor="favorite" className="cursor-pointer flex items-center gap-1.5">
                        <span className="text-lg">⭐</span>
                        <span>Mark as Favorite</span>
                    </Label>
                </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t dark:border-gray-700">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="min-w-[100px]"
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-w-[120px] bg-green-600 hover:bg-green-700 text-white shadow-sm"
                >
                    {isSubmitting ? (
                        <>
                            <span className="animate-spin mr-2">⏳</span>
                            Saving...
                        </>
                    ) : (
                        submitLabel
                    )}
                </Button>
            </div>
        </form>
    );
}
