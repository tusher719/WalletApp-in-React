// resources/js/pages/wallets/Records/Form/RecordForm.tsx
// VERSION: 24.0 - COMPLETE: SearchableSelect for Account, Category, Subcategory + All Fixes

import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Check, TrendingUp, TrendingDown, ArrowRightLeft, Star, Clock, Sparkles, Hash, DollarSign, CreditCard } from 'lucide-react';
import * as Icon from 'lucide-react';
import { cn } from '@/lib/utils';
import TransactionDatePicker from './TransactionDatePicker';
import TransactionTimePicker from './TransactionTimePicker';

interface Account {
    id: number;
    name: string;
    icon?: string;
    color?: string;
    amount: number;
    account_type: string;
}

interface Category {
    id: number;
    name: string;
    type: string;
    category_icon?: string;
    color?: string;
    subcategories?: Subcategory[];
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon?: string;
    color?: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Template {
    id: number;
    name: string;
    icon?: string;
    color?: string;
    type: string;
    default_amount?: number;
    account: { id: number; name: string };
    category: { id: number; name: string };
    subcategory?: { id: number; name: string };
    to_account?: { id: number; name: string };
    default_note?: string;
    payment_method?: string;
    tags: Tag[];
}

interface Props {
    initialData?: any;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    templates?: Template[];
    noteSuggestions?: string[];
    loadedTemplate?: Template | null;
    isEditing?: boolean;
    recordId?: number;
    onSuccess?: () => void;
    onCancel?: () => void;
}

const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'card', label: 'Card', icon: '💳' },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' },
    { value: 'mobile_banking', label: 'Mobile Banking', icon: '📱' },
    { value: 'check', label: 'Check', icon: '📝' },
    { value: 'other', label: 'Other', icon: '➕' },
];

const FEE_APPLICABLE_TYPES = ['bank', 'card', 'mobile', 'investment', 'other'];

const STORAGE_KEYS = {
    LAST_ACCOUNT: 'record_last_account_id',
    LAST_CATEGORY: 'record_last_category_id',
    LAST_PAYMENT_METHOD: 'record_last_payment_method',
};

export default function RecordForm({
    initialData,
    accounts = [],
    categories = [],
    tags = [],
    templates = [],
    noteSuggestions = [],
    loadedTemplate,
    isEditing = false,
    recordId,
    onSuccess,
    onCancel
}: Props) {
    const getLastUsedAccount = () => {
        if (isEditing && initialData?.account_id) return initialData.account_id;
        if (loadedTemplate?.account?.id) return loadedTemplate.account.id.toString();
        const lastAccountId = localStorage.getItem(STORAGE_KEYS.LAST_ACCOUNT);
        return lastAccountId || '';
    };

    const getLastUsedCategory = () => {
        if (isEditing && initialData?.category_id) return initialData.category_id;
        if (loadedTemplate?.category?.id) return loadedTemplate.category.id.toString();
        return localStorage.getItem(STORAGE_KEYS.LAST_CATEGORY) || '';
    };

    const getLastUsedPaymentMethod = () => {
        if (isEditing && initialData?.payment_method) return initialData.payment_method;
        if (loadedTemplate?.payment_method) return loadedTemplate.payment_method;
        return localStorage.getItem(STORAGE_KEYS.LAST_PAYMENT_METHOD) || '';
    };

    const [formData, setFormData] = useState({
        type: loadedTemplate?.type || initialData?.type || 'expense',
        amount: loadedTemplate?.default_amount?.toString() || initialData?.amount || '',
        account_id: getLastUsedAccount(),
        to_account_id: loadedTemplate?.to_account?.id?.toString() || initialData?.to_account_id || '',
        category_id: getLastUsedCategory(),
        subcategory_id: loadedTemplate?.subcategory?.id?.toString() || initialData?.subcategory_id || '',
        transaction_date: initialData?.transaction_date || new Date().toISOString().split('T')[0],
        transaction_time: initialData?.transaction_time || new Date().toTimeString().split(' ')[0].substring(0, 5),
        note: loadedTemplate?.default_note || initialData?.note || '',
        payment_method: getLastUsedPaymentMethod(),
        reference_number: initialData?.reference_number || '',
        transfer_fee: initialData?.transfer_fee || '',
        status: initialData?.status || 'completed',
        tags: loadedTemplate?.tags?.map(t => t.id) || initialData?.tags || [],
    });

    const [errors, setErrors] = useState<any>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

    const [showNoteSuggestions, setShowNoteSuggestions] = useState(false);
    const [filteredNoteSuggestions, setFilteredNoteSuggestions] = useState<string[]>([]);
    const [showTemplates, setShowTemplates] = useState(false);

    // Load template data when template is selected
    useEffect(() => {
        if (loadedTemplate && !isEditing) {
            try {
                setFormData(prev => ({
                    ...prev,
                    type: loadedTemplate.type || 'expense',
                    amount: loadedTemplate.default_amount?.toString() || '',
                    account_id: loadedTemplate.account?.id?.toString() || '',
                    category_id: loadedTemplate.category?.id?.toString() || '',
                    subcategory_id: loadedTemplate.subcategory?.id?.toString() || '',
                    to_account_id: loadedTemplate.to_account?.id?.toString() || '',
                    note: loadedTemplate.default_note || '',
                    payment_method: loadedTemplate.payment_method || '',
                    tags: Array.isArray(loadedTemplate.tags)
                        ? loadedTemplate.tags.map((t: any) => t.id)
                        : [],
                }));
            } catch (error) {
                toast.error('Failed to load template');
            }
        }
    }, [loadedTemplate, isEditing]);

    const filteredCategories = categories.filter(cat => {
        if (formData.type === 'transfer') return true;
        return cat.type === formData.type;
    });

    // Load subcategories when category changes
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

        if (field === 'account_id' && value) {
            localStorage.setItem(STORAGE_KEYS.LAST_ACCOUNT, value.toString());
        }
        if (field === 'category_id' && value) {
            localStorage.setItem(STORAGE_KEYS.LAST_CATEGORY, value.toString());
        }
        if (field === 'payment_method' && value) {
            localStorage.setItem(STORAGE_KEYS.LAST_PAYMENT_METHOD, value);
        }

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
            setFormData(prev => ({ ...prev, to_account_id: '', transfer_fee: '' }));
        }
        if (field === 'payment_method' && value === 'cash') {
            setFormData(prev => ({ ...prev, reference_number: '', transfer_fee: '' }));
        }
    };

    const handleDateChange = (dateString: string) => {
        handleChange('transaction_date', dateString);
    };

    const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        handleChange('note', value);

        if (value.length >= 2 && noteSuggestions.length > 0) {
            const filtered = noteSuggestions.filter(note =>
                note.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredNoteSuggestions(filtered);
            setShowNoteSuggestions(filtered.length > 0);
        } else {
            setFilteredNoteSuggestions([]);
            setShowNoteSuggestions(false);
        }
    };

    const selectNoteSuggestion = (note: string) => {
        handleChange('note', note);
        setShowNoteSuggestions(false);
    };

    const loadTemplate = (template: Template) => {
        setFormData({
            ...formData,
            type: template.type,
            amount: template.default_amount?.toString() || '',
            account_id: template.account.id.toString(),
            category_id: template.category.id.toString(),
            subcategory_id: template.subcategory?.id?.toString() || '',
            to_account_id: template.to_account?.id?.toString() || '',
            note: template.default_note || '',
            payment_method: template.payment_method || '',
            tags: template.tags.map(t => t.id),
        });
        setShowTemplates(false);
        toast.success(`Template "${template.name}" loaded!`);
    };

    const handleTagToggle = (tagId: number) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.includes(tagId) ? prev.tags.filter((id: number) => id !== tagId) : [...prev.tags, tagId]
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
            transaction_time: formData.transaction_time.includes(':') ? formData.transaction_time : formData.transaction_time + ':00',
            status: formData.status,
            tags: formData.tags,
            template_id: loadedTemplate?.id || null,
        };

        if (formData.subcategory_id) submitData.subcategory_id = parseInt(formData.subcategory_id);
        if (formData.note) submitData.note = formData.note;
        if (formData.payment_method) submitData.payment_method = formData.payment_method;
        if (formData.reference_number) submitData.reference_number = formData.reference_number;
        if (formData.transfer_fee) submitData.transfer_fee = parseFloat(formData.transfer_fee);

        if (formData.type === 'transfer') {
            if (!formData.to_account_id) {
                toast.error('Please select destination account');
                setIsSubmitting(false);
                return;
            }
            submitData.to_account_id = parseInt(formData.to_account_id);
        }

        const urlParams = new URLSearchParams(window.location.search);
        const currentFilters: any = {};

        [
            'start_date', 'end_date', 'search', 'type', 'account_id', 'status',
            'category_id', 'subcategory_id', 'tag_ids', 'payment_method',
            'amount_min', 'amount_max', 'sort_by', 'per_page'
        ].forEach(param => {
            const value = urlParams.get(param);
            if (value) {
                currentFilters[param] = value;
            }
        });

        submitData._filters = currentFilters;

        const endpoint = isEditing && recordId ? route('record.update', recordId) : route('record.store');
        const method = isEditing ? 'put' : 'post';

        router[method](endpoint, submitData, {
            preserveScroll: false,
            preserveState: false,
            onSuccess: () => {
                toast.success(isEditing ? 'Transaction updated' : 'Transaction created');

                if (onSuccess) {
                    onSuccess();
                }
            },
            onError: (errors) => {
                setErrors(errors);
                toast.error('Please fix the errors');
                setIsSubmitting(false);
            },
            onFinish: () => setIsSubmitting(false)
        });
    };

    const typeConfig = {
        income: { icon: TrendingUp, color: 'bg-green-600 hover:bg-green-700', label: 'Income' },
        expense: { icon: TrendingDown, color: 'bg-red-600 hover:bg-red-700', label: 'Expense' },
        transfer: { icon: ArrowRightLeft, color: 'bg-blue-600 hover:bg-blue-700', label: 'Transfer' },
    };

    const sourceAccount = accounts.find(a => a.id === Number(formData.account_id));

    const showTransferFee = sourceAccount &&
                           FEE_APPLICABLE_TYPES.includes(sourceAccount.account_type) &&
                           (formData.type === 'transfer' ||
                            (formData.payment_method && formData.payment_method !== 'cash'));

    const showReferenceNumber = formData.payment_method && formData.payment_method !== 'cash';

    return (
        <div className="space-y-4">
            {/* Template Selector */}
            {!isEditing && templates.length > 0 && (
                <div className="space-y-2">
                    <button
                        type="button"
                        onClick={() => setShowTemplates(!showTemplates)}
                        className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                    >
                        <Sparkles className="h-4 w-4" />
                        {showTemplates ? 'Hide Templates' : 'Use Quick Template'}
                    </button>
                    {showTemplates && (
                        <div className="grid grid-cols-2 gap-2 p-3 bg-emerald-50/70 dark:bg-emerald-950/20 rounded-lg border border-emerald-200 dark:border-emerald-800/40">
                            {templates.slice(0, 6).map(template => {
                                const TemplateIcon = template.icon ? (Icon as any)[template.icon] : Star;
                                return (
                                    <button
                                        key={template.id}
                                        type="button"
                                        onClick={() => loadTemplate(template)}
                                        className="border-accent-left-3 flex items-center gap-2 p-2 text-left text-sm rounded-lg border bg-white dark:bg-gray-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
                                        style={{ borderLeftColor: template.color }}
                                    >
                                        {TemplateIcon && <TemplateIcon className="h-4 w-4 flex-shrink-0" style={{ color: template.color }} />}
                                        <span className="truncate font-medium text-gray-900 dark:text-white">{template.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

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
        <span className={`absolute left-3 top-2.5 text-sm font-semibold ${
            formData.type === 'income'
                ? 'text-green-600 dark:text-green-400'
                : formData.type === 'expense'
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-blue-600 dark:text-blue-400'
        }`}>
            ৳
        </span>
        <input
            id="amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            placeholder="0.00"
            className={cn(
                "h-10 w-full pl-8 pr-3 text-right text-lg font-bold bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 transition-colors [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
                formData.type === 'income'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : formData.type === 'expense'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-blue-600 dark:text-blue-400'
            )}
        />
    </div>
</div>

    {/* Account */}
    <div className="space-y-1.5">
        <Label className="text-xs">
            {formData.type === 'transfer' ? 'From Account *' : 'Account *'}
        </Label>
        <SearchableSelect
            options={accounts.map(acc => ({
                value: acc.id,
                label: acc.name,
                icon: acc.icon || 'Wallet',
                color: acc.color || '#6B7280',
                secondary: `৳${acc.amount.toLocaleString('en-BD')} • ${acc.account_type}`,
                secondaryColor: acc.amount > 0
                    ? 'text-green-600 dark:text-green-400 font-semibold'
                    : acc.amount < 0
                        ? 'text-red-600 dark:text-red-400 font-semibold'
                        : 'text-gray-500 dark:text-gray-400 font-semibold'
            }))}
            value={formData.account_id}
            onChange={(value) => handleChange('account_id', value.toString())}
            placeholder="Select Account"
            searchPlaceholder="Search accounts..."
            emptyMessage="No accounts found"
        />
    </div>

    {/* To Account (Transfer only) */}
    {formData.type === 'transfer' && (
        <div className="space-y-1.5">
            <Label className="text-xs">To Account *</Label>
            <SearchableSelect
                options={accounts
                    .filter(acc => acc.id.toString() !== formData.account_id)
                    .map(acc => ({
                        value: acc.id,
                        label: acc.name,
                        icon: acc.icon || 'Wallet',
                        color: acc.color || '#6B7280',
                        secondary: `৳${acc.amount.toLocaleString('en-BD')} • ${acc.account_type}`,
                        secondaryColor: acc.amount > 0
                            ? 'text-green-600 dark:text-green-400 font-semibold'
                            : acc.amount < 0
                                ? 'text-red-600 dark:text-red-400 font-semibold'
                                : 'text-gray-500 dark:text-gray-400 font-semibold'
                    }))}
                value={formData.to_account_id || ''}
                onChange={(value) => handleChange('to_account_id', value.toString())}
                placeholder="Select Destination Account"
                searchPlaceholder="Search accounts..."
                emptyMessage="No accounts available"
            />
        </div>
    )}

    {/* Category */}
    <div className="space-y-1.5">
        <Label className="text-xs">Category *</Label>
        <SearchableSelect
            options={filteredCategories.map(cat => ({
                value: cat.id,
                label: cat.name,
                icon: cat.category_icon || 'Tag',
                color: cat.color || '#6B7280'
            }))}
            value={formData.category_id}
            onChange={(value) => handleChange('category_id', value.toString())}
            placeholder="Select Category"
            searchPlaceholder="Search categories..."
            emptyMessage="No categories found"
        />
    </div>

    {/* Subcategory */}
    {subcategories.length > 0 && (
        <div className="space-y-1.5">
            <Label className="text-xs">Subcategory</Label>
            <SearchableSelect
                options={subcategories.map(sub => ({
                    value: sub.id,
                    label: sub.name,
                    icon: sub.subcat_icon || 'Tag',
                    color: sub.color || '#6B7280'
                }))}
                value={formData.subcategory_id || ''}
                onChange={(value) => handleChange('subcategory_id', value.toString())}
                placeholder="Select Subcategory"
                searchPlaceholder="Search subcategories..."
                emptyMessage="No subcategories found"
            />
        </div>
    )}
</div>

                {/* Right Column */}
                <div className="space-y-3">
                    {/* Date & Time */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1.5">
                            <Label className="text-xs">Date *</Label>
                            <TransactionDatePicker
                                value={formData.transaction_date}
                                onChange={handleDateChange}
                                className="w-full"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Time *
                            </Label>
                            <TransactionTimePicker
                                value={formData.transaction_time}
                                onChange={(time) => handleChange('transaction_time', time)}
                                className="w-full"
                            />
                        </div>
                    </div>

                    {/* Status */}
                    <div className="space-y-1.5">
                        <Label className="text-xs">Status *</Label>
                        <Select value={formData.status} onValueChange={(v) => handleChange('status', v)}>
                            <SelectTrigger className="h-10 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-1.5">
                        <Label className="text-xs flex items-center gap-1">
                            <CreditCard className="h-3 w-3" />
                            Payment Method
                        </Label>
                        <Select value={formData.payment_method} onValueChange={(v) => handleChange('payment_method', v)}>
                            <SelectTrigger className="h-10 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                                <SelectValue placeholder="Select payment method" />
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

                    {/* Transaction/Transfer Fee */}
                    {showTransferFee && (
                        <div className="space-y-1.5">
                            <Label className="text-xs flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                {formData.type === 'transfer' ? 'Transfer Fee' : 'Transaction Fee'} (Optional)
                                <span className="text-[10px] text-gray-500 dark:text-gray-400 ml-1">
                                    ({sourceAccount?.account_type} charges)
                                </span>
                            </Label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-sm text-gray-500 dark:text-gray-400">৳</span>
                                <Input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.transfer_fee}
                                    onChange={(e) => handleChange('transfer_fee', e.target.value)}
                                    placeholder="0.00"
                                    className="h-10 pl-8 text-right bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                                />
                            </div>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                {formData.type === 'transfer'
                                    ? 'Fee will be deducted from source account'
                                    : 'Transaction processing fee charged by the institution'}
                            </p>
                        </div>
                    )}

                    {/* Reference Number */}
                    {showReferenceNumber && (
                        <div className="space-y-1.5">
                            <Label htmlFor="reference" className="text-xs flex items-center gap-1">
                                <Hash className="h-3 w-3" />
                                Reference Number
                            </Label>
                            <Input
                                id="reference"
                                value={formData.reference_number}
                                onChange={(e) => handleChange('reference_number', e.target.value)}
                                placeholder="e.g., INV-12345, TXN-67890"
                                className="h-10 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                            />
                        </div>
                    )}

                    {/* Note with Smart Autocomplete */}
                    <div className="space-y-1.5 relative">
                        <Label className="text-xs">Note</Label>
                        <Textarea
                            value={formData.note}
                            onChange={handleNoteChange}
                            onBlur={() => setTimeout(() => setShowNoteSuggestions(false), 300)}
                            rows={3}
                            placeholder="Type at least 2 characters to see suggestions..."
                            className="resize-none bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                        />

                        {/* Autocomplete Dropdown */}
                        {showNoteSuggestions && filteredNoteSuggestions.length > 0 && (
                            <div className="absolute z-50 left-0 right-0 mt-1 bg-white dark:bg-gray-800 border-2 border-green-500 dark:border-green-600 rounded-lg shadow-2xl max-h-60 overflow-hidden">
                                <div className="bg-green-50 dark:bg-green-900/20 px-3 py-2 border-b border-green-200 dark:border-green-800">
                                    <p className="text-xs font-semibold text-green-700 dark:text-green-400 flex items-center gap-1">
                                        <span>💡</span>
                                        {filteredNoteSuggestions.length} Previous Note{filteredNoteSuggestions.length > 1 ? 's' : ''} Found
                                    </p>
                                </div>

                                <div className="max-h-48 overflow-y-auto scroll-smooth">
                                    {filteredNoteSuggestions.map((note, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => selectNoteSuggestion(note)}
                                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-green-50 dark:hover:bg-green-900/30 text-gray-700 dark:text-gray-300 transition-all border-b border-gray-100 dark:border-gray-700 last:border-b-0 group"
                                        >
                                            <div className="flex items-start gap-2">
                                                <span className="text-green-600 dark:text-green-400 mt-0.5">💬</span>
                                                <span className="flex-1 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                                                    {note}
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-900/50 px-3 py-1.5 border-t border-gray-200 dark:border-gray-700">
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center">
                                        Click to select • Continue typing to filter
                                    </p>
                                </div>
                            </div>
                        )}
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
                                    style={isSelected
                                        ? { backgroundColor: tag.color, borderColor: tag.color, color: 'white' }
                                        : { borderColor: tag.color + '40', color: tag.color, backgroundColor: 'transparent' }
                                    }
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
                    type="button"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                    className="bg-green-600 hover:bg-green-700 text-white border-transparent dark:bg-green-600 dark:hover:bg-green-700"
                >
                    {isSubmitting ? 'Saving...' : isEditing ? 'Update Transaction' : 'Create Transaction'}
                </Button>
            </div>
        </div>
    );
}
