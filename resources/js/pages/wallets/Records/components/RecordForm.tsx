// resources/js/pages/wallets/Records/Components/RecordForm.tsx
// SAFE VERSION - Won't crash

import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';

interface Account {
    id: number;
    name: string;
    amount: number;
}

interface Category {
    id: number;
    name: string;
    type: string;
    subcategories?: Subcategory[];
}

interface Subcategory {
    id: number;
    category_id: number;
    name: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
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
        payment_method: initialData?.payment_method || '',
        reference_number: initialData?.reference_number || '',
        transfer_fee: initialData?.transfer_fee || '',
        is_recurring: initialData?.is_recurring || false,
        recurring_frequency: initialData?.recurring_frequency || '',
        status: initialData?.status || 'completed',
        tags: initialData?.tags || [],
    });

    const [errors, setErrors] = useState<any>({});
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

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        if (errors[field]) {
            setErrors((prev: any) => {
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
                ? prev.tags.filter((id: number) => id !== tagId)
                : [...prev.tags, tagId]
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Basic validation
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

        // Prepare data
        const submitData: any = {
            type: formData.type,
            amount: parseFloat(formData.amount),
            account_id: parseInt(formData.account_id),
            category_id: parseInt(formData.category_id),
            transaction_date: formData.transaction_date,
            status: formData.status,
            is_recurring: formData.is_recurring,
            tags: formData.tags,
        };

        // Optional fields
        if (formData.subcategory_id) {
            submitData.subcategory_id = parseInt(formData.subcategory_id);
        }
        if (formData.note) submitData.note = formData.note;
        if (formData.payment_method) submitData.payment_method = formData.payment_method;
        if (formData.reference_number) submitData.reference_number = formData.reference_number;

        // Transfer fields
        if (formData.type === 'transfer') {
            if (!formData.to_account_id) {
                toast.error('Please select destination account');
                setIsSubmitting(false);
                return;
            }
            submitData.to_account_id = parseInt(formData.to_account_id);
            if (formData.transfer_fee) {
                submitData.transfer_fee = parseFloat(formData.transfer_fee);
            }
        }

        // Recurring
        if (formData.is_recurring && formData.recurring_frequency) {
            submitData.recurring_frequency = formData.recurring_frequency;
        }

        console.log('Submitting:', submitData);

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
                console.error('Errors:', errors);
                setErrors(errors);
                toast.error('Please fix the errors');
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Show Errors */}
            {Object.keys(errors).length > 0 && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-lg">
                    <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-1">Errors:</p>
                    <ul className="text-sm text-red-700 list-disc list-inside">
                        {Object.entries(errors).map(([field, message]: any) => (
                            <li key={field}>{message}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Type */}
            <div>
                <label className="block text-sm font-medium mb-2">Transaction Type *</label>
                <div className="grid grid-cols-3 gap-2">
                    {['income', 'expense', 'transfer'].map(type => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => handleChange('type', type)}
                            className={`p-3 rounded-lg border-2 text-sm font-medium ${
                                formData.type === type
                                    ? type === 'income'
                                        ? 'border-green-500 bg-green-50 text-green-700'
                                        : type === 'expense'
                                        ? 'border-red-500 bg-red-50 text-red-700'
                                        : 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-300 hover:border-gray-400'
                            }`}
                        >
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Amount */}
            <div>
                <label className="block text-sm font-medium mb-1">Amount *</label>
                <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.amount}
                    onChange={(e) => handleChange('amount', e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                />
            </div>

            {/* Accounts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">
                        {formData.type === 'transfer' ? 'From Account *' : 'Account *'}
                    </label>
                    <select
                        required
                        value={formData.account_id}
                        onChange={(e) => handleChange('account_id', e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select Account</option>
                        {accounts.map(account => (
                            <option key={account.id} value={account.id}>
                                {account.name} (৳{Number(account.amount).toFixed(2)})
                            </option>
                        ))}
                    </select>
                </div>

                {formData.type === 'transfer' && (
                    <div>
                        <label className="block text-sm font-medium mb-1">To Account *</label>
                        <select
                            required
                            value={formData.to_account_id}
                            onChange={(e) => handleChange('to_account_id', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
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
                    </div>
                )}
            </div>

            {/* Category & Subcategory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Category *</label>
                    <select
                        required
                        value={formData.category_id}
                        onChange={(e) => handleChange('category_id', e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select Category</option>
                        {filteredCategories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {subcategories.length > 0 && (
                    <div>
                        <label className="block text-sm font-medium mb-1">Subcategory</label>
                        <select
                            value={formData.subcategory_id}
                            onChange={(e) => handleChange('subcategory_id', e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select Subcategory</option>
                            {subcategories.map(sub => (
                                <option key={sub.id} value={sub.id}>
                                    {sub.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Date & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Date *</label>
                    <input
                        type="date"
                        required
                        value={formData.transaction_date}
                        onChange={(e) => handleChange('transaction_date', e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Status *</label>
                    <select
                        value={formData.status}
                        onChange={(e) => handleChange('status', e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            {/* Note */}
            <div>
                <label className="block text-sm font-medium mb-1">Note</label>
                <textarea
                    value={formData.note}
                    onChange={(e) => handleChange('note', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a note (optional)"
                />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
                </button>
            </div>
        </form>
    );
}
