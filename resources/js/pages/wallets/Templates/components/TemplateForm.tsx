// resources/js/pages/wallets/Templates/components/TemplateForm.tsx
// VERSION: 13.0 - Final: No duplicate dropdown icons, database icons for all fields

import React, { useState, useEffect } from 'react';
import { Check, TrendingUp, TrendingDown, ArrowRightLeft, X, Banknote, CreditCard, Building2, Smartphone, FileCheck, MoreHorizontal, AlertCircle, Loader2, Star } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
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
    icon?: string;
    color?: string;
    subcategories?: Subcategory[];
}

interface Subcategory {
    id: number;
    name: string;
    icon?: string;
    color?: string;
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
    { value: 'cash', label: 'Cash', icon: 'Banknote' },
    { value: 'card', label: 'Card', icon: 'CreditCard' },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: 'Building2' },
    { value: 'mobile_banking', label: 'Mobile Banking', icon: 'Smartphone' },
    { value: 'check', label: 'Check', icon: 'FileCheck' },
    { value: 'other', label: 'Other', icon: 'MoreHorizontal' },
];

const getIconComponent = (iconName: string) => {
    return (LucideIcons as any)[iconName] || LucideIcons.Circle;
};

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
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

    useEffect(() => {
        if (initialData && initialData.id) {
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
            if (initialData.account?.id) newFormData.account_id = initialData.account.id.toString();
            if (initialData.category?.id) newFormData.category_id = initialData.category.id.toString();
            if (initialData.subcategory?.id) newFormData.subcategory_id = initialData.subcategory.id.toString();
            if (initialData.to_account?.id) newFormData.to_account_id = initialData.to_account.id.toString();
            if (initialData.payment_method) newFormData.payment_method = initialData.payment_method;
            setFormData(prev => ({ ...prev, ...newFormData }));
        }
    }, [initialData?.id]);

    const filteredCategories = categories.filter(cat => {
        if (formData.type === 'transfer') return true;
        return cat.type === formData.type;
    });

    useEffect(() => {
        if (formData.category_id) {
            const category = categories.find(c => c.id === Number(formData.category_id));
            const subs = category?.subcategories || [];
            setSubcategories(subs);
            if (formData.subcategory_id && !subs.find(s => s.id === Number(formData.subcategory_id))) {
                setFormData(prev => ({ ...prev, subcategory_id: '' }));
            }
        } else {
            setSubcategories([]);
            if (formData.subcategory_id) {
                setFormData(prev => ({ ...prev, subcategory_id: '' }));
            }
        }
    }, [formData.category_id]);

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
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
            newErrors.to_account_id = 'Destination account is required';
        }
        if (formData.type === 'transfer' && formData.account_id === formData.to_account_id) {
            newErrors.to_account_id = 'Accounts must be different';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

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
        income: { icon: TrendingUp, label: 'Income', activeClass: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-emerald-500/10' },
        expense: { icon: TrendingDown, label: 'Expense', activeClass: 'border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-400 shadow-rose-500/10' },
        transfer: { icon: ArrowRightLeft, label: 'Transfer', activeClass: 'border-blue-500/50 bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-blue-500/10' },
    };

    const inputClass = "w-full h-10 sm:h-11 px-3 sm:px-4 text-sm bg-white/60 dark:bg-zinc-800/60 backdrop-blur-sm border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/10 focus:border-zinc-300 dark:focus:border-zinc-600 transition-all";
    const labelClass = "text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider";
    const errorClass = "text-[11px] text-rose-500 dark:text-rose-400 flex items-center gap-1 mt-1.5";

    const selectedAccount = accounts.find(a => a.id.toString() === formData.account_id);
    const selectedToAccount = accounts.find(a => a.id.toString() === formData.to_account_id);
    const selectedCategory = categories.find(c => c.id.toString() === formData.category_id);
    const selectedSubcategory = subcategories.find(s => s.id.toString() === formData.subcategory_id);
    const selectedPaymentMethod = PAYMENT_METHODS.find(m => m.value === formData.payment_method);

    const CustomSelect = ({
        value,
        onChange,
        options,
        placeholder,
        error,
        showIcon = true
    }: {
        value: string;
        onChange: (v: string) => void;
        options: { id: number | string; name: string; label?: string; icon?: string; color?: string; value?: string }[];
        placeholder: string;
        error?: boolean;
        showIcon?: boolean;
    }) => {
        const selectedOption = options.find(o => (o.value || o.id.toString()) === value);
        const SelectedIcon = selectedOption?.icon ? getIconComponent(selectedOption.icon) : null;

        return (
            <div className="relative">
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className={`${inputClass} appearance-none cursor-pointer pr-10 ${showIcon && selectedOption?.icon ? 'pl-10 sm:pl-11' : ''} ${error ? 'border-rose-500/50' : ''}`}
                >
                    <option value="">{placeholder}</option>
                    {options.map(opt => (
                        <option key={opt.value || opt.id} value={opt.value || opt.id.toString()}>
                            {opt.label || opt.name}
                        </option>
                    ))}
                </select>
                {showIcon && SelectedIcon && (
                    <div
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center pointer-events-none"
                        style={{ backgroundColor: `${selectedOption?.color || '#6b7280'}20` }}
                    >
                        <SelectedIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" style={{ color: selectedOption?.color || '#6b7280' }} />
                    </div>
                )}
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </div>
        );
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 p-4 sm:p-6">
            {/* Section: Basic Info */}
            <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                    <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Basic Info</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                </div>

                <div className="space-y-2">
                    <label className={labelClass}>Template Name <span className="text-rose-400">*</span></label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="e.g., Monthly Salary"
                        className={`${inputClass} ${errors.name ? 'border-rose-500/50 focus:border-rose-500' : ''}`}
                    />
                    {errors.name && <p className={errorClass}><AlertCircle className="h-3 w-3" /> {errors.name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                        <label className={labelClass}>Icon</label>
                        <IconPicker value={formData.icon} onChange={(icon) => handleChange('icon', icon)} />
                    </div>
                    <div className="space-y-2">
                        <label className={labelClass}>Color</label>
                        <ColorPicker value={formData.color} onChange={(color) => handleChange('color', color)} />
                    </div>
                </div>
            </div>

            {/* Section: Transaction */}
            <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                    <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Transaction</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                    {(['income', 'expense', 'transfer'] as const).map(type => {
                        const config = typeConfig[type];
                        const TypeIcon = config.icon;
                        const isActive = formData.type === type;
                        return (
                            <button
                                key={type}
                                type="button"
                                disabled={isEditing}
                                onClick={() => handleChange('type', type)}
                                className={`h-10 sm:h-12 rounded-xl border-2 flex items-center justify-center gap-1 sm:gap-2 transition-all duration-200 ${
                                    isActive
                                        ? `${config.activeClass} shadow-lg`
                                        : 'border-zinc-200/60 dark:border-zinc-700/60 text-zinc-400 dark:text-zinc-500 hover:border-zinc-300 dark:hover:border-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-300 bg-white/40 dark:bg-zinc-800/40'
                                } ${isEditing ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                                <TypeIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                <span className="text-[10px] sm:text-xs font-semibold">{config.label}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="space-y-2">
                    <label className={labelClass}>Default Amount <span className="text-zinc-400 dark:text-zinc-500 normal-case">(optional)</span></label>
                    <div className="relative">
                        <span className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500 text-sm font-medium">৳</span>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.default_amount}
                            onChange={(e) => handleChange('default_amount', e.target.value)}
                            placeholder="0.00"
                            className={`${inputClass} pl-7 sm:pl-8 text-right font-mono`}
                        />
                    </div>
                </div>
            </div>

            {/* Section: Accounts */}
            <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                    <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Accounts</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                </div>

                <div className="space-y-2">
                    <label className={labelClass}>{formData.type === 'transfer' ? 'From Account' : 'Account'} <span className="text-rose-400">*</span></label>
                    <CustomSelect
                        value={formData.account_id}
                        onChange={(v) => handleChange('account_id', v)}
                        options={accounts}
                        placeholder="Select account"
                        error={!!errors.account_id}
                    />
                    {errors.account_id && <p className={errorClass}><AlertCircle className="h-3 w-3" /> {errors.account_id}</p>}
                </div>

                {formData.type === 'transfer' && (
                    <div className="space-y-2">
                        <label className={labelClass}>To Account <span className="text-rose-400">*</span></label>
                        <CustomSelect
                            value={formData.to_account_id}
                            onChange={(v) => handleChange('to_account_id', v)}
                            options={accounts.filter(acc => acc.id.toString() !== formData.account_id)}
                            placeholder="Select destination"
                            error={!!errors.to_account_id}
                        />
                        {errors.to_account_id && <p className={errorClass}><AlertCircle className="h-3 w-3" /> {errors.to_account_id}</p>}
                    </div>
                )}
            </div>

            {/* Section: Category */}
            <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                    <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Category</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                </div>

                <div className="space-y-2">
                    <label className={labelClass}>Category <span className="text-rose-400">*</span></label>
                    <CustomSelect
                        value={formData.category_id}
                        onChange={(v) => handleChange('category_id', v)}
                        options={filteredCategories}
                        placeholder="Select category"
                        error={!!errors.category_id}
                    />
                    {errors.category_id && <p className={errorClass}><AlertCircle className="h-3 w-3" /> {errors.category_id}</p>}
                </div>

                {subcategories.length > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className={labelClass}>Subcategory</label>
                            {formData.subcategory_id && (
                                <button type="button" onClick={() => handleChange('subcategory_id', '')} className="text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center gap-0.5">
                                    <X className="h-2.5 w-2.5" /> Clear
                                </button>
                            )}
                        </div>
                        <CustomSelect
                            value={formData.subcategory_id}
                            onChange={(v) => handleChange('subcategory_id', v)}
                            options={subcategories}
                            placeholder="Optional"
                        />
                    </div>
                )}

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className={labelClass}>Payment Method</label>
                        {formData.payment_method && (
                            <button type="button" onClick={() => handleChange('payment_method', '')} className="text-[10px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center gap-0.5">
                                <X className="h-2.5 w-2.5" /> Clear
                            </button>
                        )}
                    </div>
                    <CustomSelect
                        value={formData.payment_method}
                        onChange={(v) => handleChange('payment_method', v)}
                        options={PAYMENT_METHODS.map(m => ({ id: m.value, value: m.value, name: m.label, label: m.label, icon: m.icon, color: '#6b7280' }))}
                        placeholder="Optional"
                    />
                </div>
            </div>

            {/* Section: Additional */}
            <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                    <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Additional</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-700 to-transparent" />
                </div>

                <div className="space-y-2">
                    <label className={labelClass}>Default Note</label>
                    <textarea
                        value={formData.default_note}
                        onChange={(e) => handleChange('default_note', e.target.value)}
                        placeholder="Add a default note..."
                        rows={2}
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm bg-white/60 dark:bg-zinc-800/60 backdrop-blur-sm border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/10 focus:border-zinc-300 dark:focus:border-zinc-600 transition-all resize-none"
                    />
                </div>

                {tags.length > 0 && (
                    <div className="space-y-2">
                        <label className={labelClass}>Tags <span className="text-zinc-400 dark:text-zinc-500 normal-case">({formData.tags.length})</span></label>
                        <div className="flex flex-wrap gap-1.5 p-2.5 sm:p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-700/60 bg-white/40 dark:bg-zinc-800/40 max-h-24 sm:max-h-28 overflow-y-auto">
                            {tags.map(tag => {
                                const isSelected = formData.tags.includes(tag.id);
                                const TagIcon = getIconComponent(tag.icon);
                                return (
                                    <button
                                        key={tag.id}
                                        type="button"
                                        onClick={() => handleTagToggle(tag.id)}
                                        className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-sm text-[8px] sm:text-[9px] font-medium transition-all duration-200 ${
                                            isSelected
                                                ? 'text-white shadow-lg scale-105'
                                                : 'bg-white/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 text-gray-300 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600 hover:scale-105'
                                        }`}
                                        style={isSelected ? { backgroundColor: tag.color, boxShadow: `0 4px 14px ${tag.color}40` } : {}}
                                    >
                                        {isSelected && <Check className="h-2 w-2 sm:h-2.5 sm:w-2.5" />}
                                        <TagIcon className="h-2 w-2 sm:h-2.5 sm:w-2.5" style={!isSelected ? { color: tag.color } : {}} />
                                        <p style={!isSelected ? { color: tag.color } : {}} >{tag.name}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Favorite Toggle */}
                <label className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-700/60 bg-white/60 dark:bg-zinc-800/60 backdrop-blur-sm cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-600 transition-all group">
                    <input
                        type="checkbox"
                        checked={formData.is_favorite}
                        onChange={(e) => handleChange('is_favorite', e.target.checked)}
                        className="sr-only peer"
                    />
                    <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
                        formData.is_favorite
                            ? 'border-amber-400 bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/30'
                            : 'border-zinc-300 dark:border-zinc-600 group-hover:border-amber-300 dark:group-hover:border-amber-600'
                    }`}>
                        {formData.is_favorite && <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-white fill-white" />}
                    </div>
                    <div>
                        <span className="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300">Mark as Favorite</span>
                        <p className="text-[10px] sm:text-xs text-zinc-400 dark:text-zinc-500">Quick access from favorites section</p>
                    </div>
                </label>
            </div>

            {/* Footer */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-3 pt-4 sm:pt-6 border-t border-zinc-200/60 dark:border-zinc-700/60">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="w-full sm:w-auto h-10 sm:h-11 px-5 sm:px-6 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto h-10 sm:h-11 px-5 sm:px-6 bg-zinc-900 dark:bg-zinc-100 !text-white dark:text-zinc-900 text-sm font-semibold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-lg shadow-zinc-900/20 dark:shadow-zinc-100/20 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Check className="h-4 w-4" />
                            {submitLabel}
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
