// resources/js/pages/wallets/Category/CategoryFormModal.tsx
// VERSION: 3.0 - Added Type field (income/expense/transfer)
// LAST UPDATED: 2025-01-13

import IconPicker from '@/components/IconPicker';
import ColorPicker from '@/components/ColorPicker';
import { toastMixin } from '../../../utils/toast';
import { useForm } from '@inertiajs/react';
import { Check, Layers, Pencil, Plus, RotateCcw, Save, X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import IconDisplay from './IconDisplay';

interface Category {
    id: number;
    name: string;
    type: string;
    category_icon: string;
    color: string;
    category_nature: string;
    status: string;
}

interface CategoryFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    category?: Category | null;
    recentColors?: string[];
}

export default function CategoryFormModal({
    isOpen,
    onClose,
    category,
    recentColors = []
}: CategoryFormModalProps) {
    const isEditMode = !!category;

    const { data, setData, errors, post, put, reset, processing } = useForm({
        name: '',
        type: 'expense' as 'income' | 'expense' | 'transfer',
        category_nature: 'none' as 'none' | 'want' | 'must' | 'need',
        category_icon: 'Layers',
        color: '#a855f7',
        status: 'active' as 'active' | 'inactive' | 'archive',
    });

    useEffect(() => {
        if (category) {
            setData({
                name: category.name || '',
                type: (category.type as any) || 'expense',
                category_nature: (category.category_nature as any) || 'none',
                category_icon: category.category_icon || 'Layers',
                color: category.color || '#a855f7',
                status: (category.status as any) || 'active',
            });
        }
    }, [category]);

    const handleSubmit = (e: React.FormEvent, createAnother: boolean = false) => {
        e.preventDefault();

        if (isEditMode && category) {
            put(`/walletcat/${category.id}`, {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    reset();
                    onClose();
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Category updated',
                        animation: false,
                    });
                },
                onError: (errors) => {
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to update',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                },
            });
        } else {
            post('/walletcat', {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    if (createAnother) {
                        reset();
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Created! Add another',
                            animation: false,
                        });
                    } else {
                        reset();
                        onClose();
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Category created',
                            animation: false,
                        });
                    }
                },
                onError: (errors) => {
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to create',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                },
            });
        }
    };

    const handleReset = () => {
        reset();
    };

    const previewTypeBadge = useMemo(() => {
        switch (data.type) {
            case 'income':
                return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200';
            case 'expense':
                return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200';
            case 'transfer':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200';
            default:
                return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200';
        }
    }, [data.type]);

    const previewNatureBadge = useMemo(() => {
        switch (data.category_nature) {
            case 'must':
                return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200';
            case 'need':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200';
            case 'want':
                return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200';
            default:
                return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200';
        }
    }, [data.category_nature]);

    const previewStatusBadge = useMemo(() => {
        return data.status === 'active'
            ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200'
            : data.status === 'archive'
            ? 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200'
            : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200';
    }, [data.status]);

    if (!isOpen) return null;

    const headerConfig = isEditMode
        ? {
            gradient: 'from-emerald-600 to-teal-700 dark:from-emerald-700 dark:to-teal-800',
            icon: Pencil,
            title: 'Edit Category',
            subtitle: 'Update category details'
          }
        : {
            gradient: 'from-emerald-600 to-teal-700 dark:from-emerald-700 dark:to-teal-800',
            icon: Plus,
            title: 'Create Category',
            subtitle: 'Add new wallet category'
          };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
            <div className="absolute inset-0 animate-fadeIn bg-black/50 backdrop-blur-sm" />

            <div className="animate-slideUp relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className={`relative overflow-hidden rounded-t-xl bg-gradient-to-br ${headerConfig.gradient} p-4`}>
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10" />

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <headerConfig.icon className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">{headerConfig.title}</h3>
                                <p className="text-xs text-white/80">{headerConfig.subtitle}</p>
                            </div>
                        </div>
                        <button type="button" onClick={onClose} className="cursor-pointer rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Live Preview */}
                    {data.name && (
                        <div className="relative mt-3 rounded-lg border border-white/30 bg-white/10 p-2.5 backdrop-blur-sm">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg shadow-lg" style={{ backgroundColor: data.color }}>
                                    <IconDisplay iconName={data.category_icon} size="md" className="text-white" />
                                </div>

                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-white">{data.name}</p>
                                    <div className="mt-0.5 flex items-center gap-1.5">
                                        <span className={`inline-flex rounded-full px-1.5 py-0.5 text-xs font-semibold ${previewTypeBadge}`}>
                                            {data.type.toUpperCase()}
                                        </span>
                                        <span className={`inline-flex rounded-full px-1.5 py-0.5 text-xs font-semibold ${previewNatureBadge}`}>
                                            {data.category_nature.toUpperCase()}
                                        </span>
                                        <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-semibold ${previewStatusBadge}`}>
                                            <span className="h-1 w-1 rounded-full bg-current" />
                                            {data.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Form Body */}
                <form onSubmit={(e) => handleSubmit(e, false)} className="p-4">
                    <div className="space-y-3">
                        {/* Category Name */}
                        <div>
                            <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                                Category Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="e.g., Food & Dining, Salary, Investment"
                                className="w-full cursor-text rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            />
                            {errors.name && <p className="mt-0.5 text-xs text-red-600">{errors.name}</p>}
                        </div>

                        {/* Type + Nature */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {/* Type */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                                    Type <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value as any)}
                                    className="w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                >
                                    <option value="income">Income</option>
                                    <option value="expense">Expense</option>
                                    <option value="transfer">Transfer</option>
                                </select>
                                {errors.type && <p className="mt-0.5 text-xs text-red-600">{errors.type}</p>}
                            </div>

                            {/* Nature */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                                    Nature <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.category_nature}
                                    onChange={(e) => setData('category_nature', e.target.value as any)}
                                    className="w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                >
                                    <option value="none">None</option>
                                    <option value="want">Want</option>
                                    <option value="need">Need</option>
                                    <option value="must">Must</option>
                                </select>
                                {errors.category_nature && <p className="mt-0.5 text-xs text-red-600">{errors.category_nature}</p>}
                            </div>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">Status</label>
                            <div className="flex gap-2">
                                {(['active', 'inactive', 'archive'] as const).map((statusOption) => (
                                    <button
                                        key={statusOption}
                                        type="button"
                                        onClick={() => setData('status', statusOption)}
                                        className={`flex-1 cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-medium transition-all ${
                                            data.status === statusOption
                                                ? statusOption === 'active'
                                                    ? 'border-green-300 bg-green-50 text-green-800 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200'
                                                    : statusOption === 'archive'
                                                    ? 'border-neutral-300 bg-neutral-50 text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900/30 dark:text-neutral-200'
                                                    : 'border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200'
                                                : 'border-neutral-300 bg-white text-neutral-700 dark:border-neutral-600 dark:bg-neutral-700 dark:text-neutral-300'
                                        }`}
                                    >
                                        {statusOption}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Icon + Color */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <IconPicker selectedIcon={data.category_icon} onSelectIcon={(icon) => setData('category_icon', icon)} />
                            <ColorPicker value={data.color} onChange={(color) => setData('color', color)} recentColors={recentColors} />
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-700">
                        {!isEditMode && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 transition-all hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-700"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reset
                            </button>
                        )}

                        <div className={`flex gap-2 ${isEditMode ? 'ml-auto' : ''}`}>
                            <button
                                type="button"
                                onClick={onClose}
                                className="cursor-pointer rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium transition-all hover:bg-neutral-50 dark:border-neutral-600 dark:hover:bg-neutral-700"
                            >
                                Cancel
                            </button>

                            {!isEditMode && (
                                <button
                                    type="button"
                                    onClick={(e) => handleSubmit(e, true)}
                                    disabled={processing}
                                    className="cursor-pointer rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 transition-all hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                                >
                                    Create & Add Another
                                </button>
                            )}

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        {isEditMode ? 'Updating...' : 'Creating...'}
                                    </>
                                ) : (
                                    <>
                                        {isEditMode ? <Save className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                                        {isEditMode ? 'Update' : 'Create'}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
