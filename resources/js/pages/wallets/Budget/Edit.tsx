import AuthenticatedLayout from '@/layouts/app-layout';
import { MultiSelect, MultiSelectOption } from '@/pages/wallets/Records/components/UI/multi-select';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Bell, BellOff, Calendar, DollarSign, Save, X } from 'lucide-react';
import React from 'react';

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
    subcategories?: Subcategory[];
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon: string;
    color: string;
}

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
}

interface Tag {
    id: number;
    name: string;
    icon: string;
    color: string;
}

interface Props {
    auth: any;
    budget: {
        id: number;
        name: string;
        amount: number;
        period: string;
        start_date: string | null;
        end_date: string | null;
        category_ids: number[];
        subcategory_ids: number[];
        tag_ids: number[];
        account_ids: number[];
        overspent_alert: boolean;
        risk_alert: boolean;
        alert_threshold: number;
        status: string;
    };
    categories: Category[];
    accounts: Account[];
    tags: Tag[];
}

export default function Edit({ auth, budget, categories = [], accounts = [], tags = [] }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: budget.name,
        amount: budget.amount,
        period: budget.period,
        start_date: budget.start_date || '',
        end_date: budget.end_date || '',
        category_ids: budget.category_ids,
        subcategory_ids: budget.subcategory_ids,
        tag_ids: budget.tag_ids,
        account_ids: budget.account_ids,
        overspent_alert: budget.overspent_alert,
        risk_alert: budget.risk_alert,
        alert_threshold: budget.alert_threshold,
        status: budget.status,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/wallet/budgets/${budget.id}`);
    };

    const handleCancel = () => {
        router.visit(`/wallet/budgets/${budget.id}`);
    };

    // Build category + subcategory options
    const categorySubcategoryOptions: MultiSelectOption[] = [];
    const sortedCategories = [...categories].sort((a, b) => a.name.localeCompare(b.name));

    sortedCategories.forEach((cat) => {
        // Label
        categorySubcategoryOptions.push({
            value: `label_${cat.id}`,
            label: cat.name,
            color: cat.color,
            isLabel: true,
        });

        // Category
        categorySubcategoryOptions.push({
            value: `cat_${cat.id}`,
            label: cat.name,
            icon: cat.category_icon,
            color: cat.color,
            isCategory: true,
        });

        // Subcategories
        if (cat.subcategories && cat.subcategories.length > 0) {
            const sortedSubcategories = [...cat.subcategories].sort((a, b) => a.name.localeCompare(b.name));
            sortedSubcategories.forEach((sub) => {
                categorySubcategoryOptions.push({
                    value: `sub_${sub.id}`,
                    label: sub.name,
                    icon: sub.subcat_icon,
                    color: sub.color,
                    isSubcategory: true,
                });
            });
        }
    });

    // Account options
    const accountOptions: MultiSelectOption[] = accounts.map((acc) => ({
        value: Number(acc.id),
        label: acc.name,
        icon: acc.icon,
        color: acc.color,
    }));

    // Tag options
    const tagOptions: MultiSelectOption[] = tags.map((tag) => ({
        value: Number(tag.id),
        label: tag.name,
        icon: tag.icon,
        color: tag.color,
    }));

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Edit Budget" />

            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white">
                    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-4">
                            <Link href={`/wallet/budgets/${budget.id}`} className="rounded-lg p-2 transition-colors hover:bg-gray-100">
                                <ArrowLeft className="h-5 w-5 text-gray-600" />
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Edit Budget</h1>
                                <p className="mt-1 text-gray-600">Update your budget details</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Info Card */}
                        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-semibold text-gray-900">Basic Information</h2>

                            <div className="space-y-6">
                                {/* Budget Name */}
                                <div>
                                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-700">
                                        Budget Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                                        placeholder="e.g., Monthly Groceries"
                                        required
                                    />
                                    {errors.name && (
                                        <p className="mt-1 flex items-center gap-1 text-sm text-red-600">
                                            <AlertCircle className="h-4 w-4" />
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                {/* Amount */}
                                <div>
                                    <label htmlFor="amount" className="mb-2 block text-sm font-medium text-gray-700">
                                        Budget Amount (৳) <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <DollarSign className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="number"
                                            id="amount"
                                            value={data.amount}
                                            onChange={(e) => setData('amount', parseFloat(e.target.value) || 0)}
                                            className="w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                                            placeholder="15000"
                                            min="0"
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                    {errors.amount && (
                                        <p className="mt-1 flex items-center gap-1 text-sm text-red-600">
                                            <AlertCircle className="h-4 w-4" />
                                            {errors.amount}
                                        </p>
                                    )}
                                </div>

                                {/* Status */}
                                <div>
                                    <label htmlFor="status" className="mb-2 block text-sm font-medium text-gray-700">
                                        Status
                                    </label>
                                    <select
                                        id="status"
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                    <p className="mt-1 text-sm text-gray-500">Inactive budgets won't track new expenses</p>
                                </div>
                            </div>
                        </div>

                        {/* Period Card */}
                        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-semibold text-gray-900">Period Settings</h2>

                            <div className="space-y-6">
                                {/* Period */}
                                <div>
                                    <label htmlFor="period" className="mb-2 block text-sm font-medium text-gray-700">
                                        Period <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        id="period"
                                        value={data.period}
                                        onChange={(e) => setData('period', e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                                        required
                                    >
                                        <option value="daily">Daily</option>
                                        <option value="weekly">Weekly (Saturday - Friday)</option>
                                        <option value="monthly">Monthly</option>
                                        <option value="yearly">Yearly</option>
                                        <option value="one-time">One-Time (Custom Dates)</option>
                                    </select>
                                    {errors.period && (
                                        <p className="mt-1 flex items-center gap-1 text-sm text-red-600">
                                            <AlertCircle className="h-4 w-4" />
                                            {errors.period}
                                        </p>
                                    )}
                                </div>

                                {/* Date Range (only for one-time) */}
                                {data.period === 'one-time' && (
                                    <div className="grid grid-cols-1 gap-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 md:grid-cols-2">
                                        <div>
                                            <label htmlFor="start_date" className="mb-2 block text-sm font-medium text-gray-700">
                                                Start Date <span className="text-red-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <Calendar className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                                <input
                                                    type="date"
                                                    id="start_date"
                                                    value={data.start_date}
                                                    onChange={(e) => setData('start_date', e.target.value)}
                                                    className="w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                                                    required
                                                />
                                            </div>
                                            {errors.start_date && (
                                                <p className="mt-1 flex items-center gap-1 text-sm text-red-600">
                                                    <AlertCircle className="h-4 w-4" />
                                                    {errors.start_date}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="end_date" className="mb-2 block text-sm font-medium text-gray-700">
                                                End Date <span className="text-red-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <Calendar className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                                <input
                                                    type="date"
                                                    id="end_date"
                                                    value={data.end_date}
                                                    onChange={(e) => setData('end_date', e.target.value)}
                                                    className="w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                                                    required
                                                />
                                            </div>
                                            {errors.end_date && (
                                                <p className="mt-1 flex items-center gap-1 text-sm text-red-600">
                                                    <AlertCircle className="h-4 w-4" />
                                                    {errors.end_date}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Filters Card */}
                        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                            <h2 className="mb-2 text-lg font-semibold text-gray-900">Track Specific Items</h2>
                            <p className="mb-4 text-sm text-gray-500">Leave empty to track all</p>

                            <div className="space-y-6">
                                {/* Categories & Subcategories */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">Categories & Subcategories</label>
                                    <MultiSelect
                                        options={categorySubcategoryOptions}
                                        selected={[...data.category_ids.map((id) => `cat_${id}`), ...data.subcategory_ids.map((id) => `sub_${id}`)]}
                                        onChange={(values) => {
                                            const categoryIds: number[] = [];
                                            const subcategoryIds: number[] = [];

                                            values.forEach((val) => {
                                                const strVal = String(val);
                                                if (strVal.startsWith('cat_')) {
                                                    const id = Number(strVal.replace('cat_', ''));
                                                    if (!isNaN(id)) categoryIds.push(id);
                                                } else if (strVal.startsWith('sub_')) {
                                                    const id = Number(strVal.replace('sub_', ''));
                                                    if (!isNaN(id)) subcategoryIds.push(id);
                                                }
                                            });

                                            setData({
                                                ...data,
                                                category_ids: categoryIds,
                                                subcategory_ids: subcategoryIds,
                                            });
                                        }}
                                        placeholder="All categories (default)"
                                    />
                                </div>

                                {/* Accounts */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">Accounts</label>
                                    <MultiSelect
                                        options={accountOptions}
                                        selected={data.account_ids}
                                        onChange={(values) => setData('account_ids', values as number[])}
                                        placeholder="All accounts (default)"
                                    />
                                </div>

                                {/* Tags */}
                                {tagOptions.length > 0 && (
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">Tags</label>
                                        <MultiSelect
                                            options={tagOptions}
                                            selected={data.tag_ids}
                                            onChange={(values) => setData('tag_ids', values as number[])}
                                            placeholder="All tags (default)"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Notifications Card */}
                        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-semibold text-gray-900">Notification Settings</h2>

                            <div className="space-y-6">
                                {/* Alert Toggles */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                                        <div className="flex items-center gap-3">
                                            {data.overspent_alert ? (
                                                <Bell className="h-5 w-5 text-emerald-600" />
                                            ) : (
                                                <BellOff className="h-5 w-5 text-gray-400" />
                                            )}
                                            <div>
                                                <p className="font-medium text-gray-900">Budget Overspent Alert</p>
                                                <p className="text-sm text-gray-500">Get notified when budget is exceeded</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setData('overspent_alert', !data.overspent_alert)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                                data.overspent_alert ? 'bg-primary' : 'bg-gray-200'
                                            }`}
                                        >
                                            <span
                                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                    data.overspent_alert ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                                        <div className="flex items-center gap-3">
                                            {data.risk_alert ? (
                                                <Bell className="h-5 w-5 text-orange-600" />
                                            ) : (
                                                <BellOff className="h-5 w-5 text-gray-400" />
                                            )}
                                            <div>
                                                <p className="font-medium text-gray-900">Risk of Overspending Alert</p>
                                                <p className="text-sm text-gray-500">Get notified when approaching threshold</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setData('risk_alert', !data.risk_alert)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                                data.risk_alert ? 'bg-orange-600' : 'bg-gray-200'
                                            }`}
                                        >
                                            <span
                                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                    data.risk_alert ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                            />
                                        </button>
                                    </div>
                                </div>

                                {/* Alert Threshold */}
                                <div>
                                    <label htmlFor="alert_threshold" className="mb-2 block text-sm font-medium text-gray-700">
                                        Alert Threshold (%)
                                    </label>
                                    <input
                                        type="number"
                                        id="alert_threshold"
                                        value={data.alert_threshold}
                                        onChange={(e) => setData('alert_threshold', Number(e.target.value))}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                                        placeholder="80"
                                        min="0"
                                        max="100"
                                    />
                                    <p className="mt-2 text-sm text-gray-500">
                                        You'll be alerted when spending reaches {data.alert_threshold}% of your budget
                                    </p>
                                    {errors.alert_threshold && (
                                        <p className="mt-1 flex items-center gap-1 text-sm text-red-600">
                                            <AlertCircle className="h-4 w-4" />
                                            {errors.alert_threshold}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-3 pt-6">
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-2 text-gray-700 transition-colors hover:bg-gray-50"
                                disabled={processing}
                            >
                                <X className="h-4 w-4" />
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2 text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm"
                                disabled={processing}
                            >
                                <Save className="h-4 w-4" />
                                {processing ? 'Updating...' : 'Update Budget'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
