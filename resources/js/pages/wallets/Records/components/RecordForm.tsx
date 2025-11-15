// resources/js/pages/wallets/Records/Components/RecordForm.tsx

import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import * as Icon from 'lucide-react';
import { X } from 'lucide-react';

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
    account_type: string;
    amount: number;
}

interface Category {
    id: number;
    name: string;
    type: string;
    category_icon: string;
    color: string;
    subcategories?: Subcategory[];
}

interface Subcategory {
    id: number;
    category_id: number;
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

interface FormData {
    type: 'income' | 'expense' | 'transfer';
    amount: string;
    account_id: string;
    to_account_id?: string;
    category_id: string;
    subcategory_id?: string;
    transaction_date: string;
    note?: string;
    payment_method?: string;
    reference_number?: string;
    transfer_fee?: string;
    is_recurring: boolean;
    recurring_frequency?: string;
    status: string;
    tags: number[];
}

interface Props {
    initialData?: Partial<FormData>;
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
    accounts,
    categories,
    tags,
    isEditing = false,
    recordId,
    onSuccess,
    onCancel
}: Props) {
    const [formData, setFormData] = useState<FormData>({
        type: initialData?.type || 'expense',
        amount: initialData?.amount || '',
        account_id: initialData?.account_id || '',
        to_account_id: initialData?.to_account_id || '',
        category_id: initialData?.category_id || '',
        subcategory_id: initialData?.subcategory_id || '',
        transaction_date: initialData?.transaction_date || new Date().toISOString().split('T')[0],
        note: initialData?.note || '',
        payment_method: initialData?.payment_method || '',
        reference_number: initialData?.reference_number || '',
        transfer_fee: initialData?.transfer_fee || '',
        is_recurring: initialData?.is_recurring || false,
        recurring_frequency: initialData?.recurring_frequency || '',
        status: initialData?.status || 'completed',
        tags: initialData?.tags || [],
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

    // Filter categories by type
    const filteredCategories = categories.filter(cat => {
        if (formData.type === 'transfer') return true;
        return cat.type === formData.type;
    });

    // Update subcategories when category changes
    useEffect(() => {
        if (formData.category_id) {
            const category = categories.find(c => c.id === Number(formData.category_id));
            setSubcategories(category?.subcategories || []);
        } else {
            setSubcategories([]);
        }
    }, [formData.category_id, categories]);

    const handleChange = (field: keyof FormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }

        // Reset subcategory when category changes
        if (field === 'category_id') {
            setFormData(prev => ({ ...prev, subcategory_id: '' }));
        }

        // Reset transfer fields when type changes
        if (field === 'type' && value !== 'transfer') {
            setFormData(prev => ({ ...prev, to_account_id: '', transfer_fee: '' }));
        }
    };

    const handleTagToggle = (tagId: number) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.includes(tagId)
                ? prev.tags.filter(id => id !== tagId)
                : [...prev.tags, tagId]
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const endpoint = isEditing && recordId
            ? route('record.update', recordId)
            : route('record.store');

        const method = isEditing ? 'put' : 'post';

        router[method](endpoint, formData, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(isEditing ? 'Transaction updated successfully' : 'Transaction created successfully');
                onSuccess?.();
            },
            onError: (errors) => {
                setErrors(errors as Record<string, string>);
                toast.error('Please fix the errors and try again');
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type Selection */}
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Transaction Type *
                </label>
                <div className="grid grid-cols-3 gap-2">
                    {(['income', 'expense', 'transfer'] as const).map(type => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => handleChange('type', type)}
                            className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                                formData.type === type
                                    ? type === 'income'
                                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                        : type === 'expense'
                                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                        : 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                            }`}
                        >
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Amount */}
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Amount *
                </label>
                <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => handleChange('amount', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                />
                {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
            </div>

            {/* Account Selection */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {formData.type === 'transfer' ? 'From Account *' : 'Account *'}
                    </label>
                    <select
                        value={formData.account_id}
                        onChange={(e) => handleChange('account_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select Account</option>
                        {accounts.map(account => (
                            <option key={account.id} value={account.id}>
                                {account.name} (৳{account.amount.toLocaleString('en-BD')})
                            </option>
                        ))}
                    </select>
                    {errors.account_id && <p className="mt-1 text-sm text-red-600">{errors.account_id}</p>}
                </div>

                {formData.type === 'transfer' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            To Account *
                        </label>
                        <select
                            value={formData.to_account_id}
                            onChange={(e) => handleChange('to_account_id', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select Account</option>
                            {accounts
                                .filter(acc => acc.id !== Number(formData.account_id))
                                .map(account => (
                                    <option key={account.id} value={account.id}>
                                        {account.name}
                                    </option>
                                ))}
                        </select>
                        {errors.to_account_id && <p className="mt-1 text-sm text-red-600">{errors.to_account_id}</p>}
                    </div>
                )}
            </div>

            {/* Category & Subcategory */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Category *
                    </label>
                    <select
                        value={formData.category_id}
                        onChange={(e) => handleChange('category_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select Category</option>
                        {filteredCategories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    {errors.category_id && <p className="mt-1 text-sm text-red-600">{errors.category_id}</p>}
                </div>

                {subcategories.length > 0 && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Subcategory
                        </label>
                        <select
                            value={formData.subcategory_id}
                            onChange={(e) => handleChange('subcategory_id', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select Subcategory</option>
                            {subcategories.map(subcat => (
                                <option key={subcat.id} value={subcat.id}>
                                    {subcat.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Date & Status */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Date *
                    </label>
                    <input
                        type="date"
                        value={formData.transaction_date}
                        onChange={(e) => handleChange('transaction_date', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.transaction_date && <p className="mt-1 text-sm text-red-600">{errors.transaction_date}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Status *
                    </label>
                    <select
                        value={formData.status}
                        onChange={(e) => handleChange('status', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Transfer Fee (only for transfers) */}
            {formData.type === 'transfer' && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Transfer Fee
                    </label>
                    <input
                        type="number"
                        step="0.01"
                        value={formData.transfer_fee}
                        onChange={(e) => handleChange('transfer_fee', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        placeholder="0.00"
                    />
                </div>
            )}

            {/* Payment Method & Reference */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Payment Method
                    </label>
                    <input
                        type="text"
                        value={formData.payment_method}
                        onChange={(e) => handleChange('payment_method', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Cash, Card, Online"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Reference Number
                    </label>
                    <input
                        type="text"
                        value={formData.reference_number}
                        onChange={(e) => handleChange('reference_number', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        placeholder="Transaction reference"
                    />
                </div>
            </div>

            {/* Note */}
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Note
                </label>
                <textarea
                    value={formData.note}
                    onChange={(e) => handleChange('note', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a note (optional)"
                />
            </div>

            {/* Tags */}
            {tags.length > 0 && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tags
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {tags.map(tag => {
                            const TagIcon = Icon[tag.icon as keyof typeof Icon] as any || Icon.Tag;
                            return (
                                <button
                                    key={tag.id}
                                    type="button"
                                    onClick={() => handleTagToggle(tag.id)}
                                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 text-sm font-medium transition-colors ${
                                        formData.tags.includes(tag.id)
                                            ? 'border-current'
                                            : 'border-gray-300 dark:border-gray-600 opacity-50 hover:opacity-100'
                                    }`}
                                    style={{
                                        backgroundColor: formData.tags.includes(tag.id) ? tag.color + '20' : undefined,
                                        color: formData.tags.includes(tag.id) ? tag.color : undefined
                                    }}
                                >
                                    <TagIcon className="w-3.5 h-3.5" />
                                    {tag.name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Recurring (Optional) */}
            <div className="flex items-center gap-3">
                <input
                    type="checkbox"
                    id="is_recurring"
                    checked={formData.is_recurring}
                    onChange={(e) => handleChange('is_recurring', e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="is_recurring" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Make this a recurring transaction
                </label>
            </div>

            {formData.is_recurring && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Frequency
                    </label>
                    <select
                        value={formData.recurring_frequency}
                        onChange={(e) => handleChange('recurring_frequency', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select Frequency</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                    </select>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isSubmitting ? 'Saving...' : isEditing ? 'Update Transaction' : 'Create Transaction'}
                </button>
            </div>
        </form>
    );
}
