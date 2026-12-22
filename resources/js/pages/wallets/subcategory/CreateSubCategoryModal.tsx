// resources/js/pages/wallets/subcategory/CreateSubCategoryModal.tsx
// VERSION: 4.0 - Optimized layout & beautiful preview
// LAST UPDATED: 2025-01-13

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import IconPicker from '@/components/IconPicker';
import { useForm } from '@inertiajs/react';
import { Check, Plus, RotateCcw, X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { toastMixin } from '../../../utils/toast';
import ColorPicker from '@/components/ColorPicker';
import type { SubCategoryCreateModalProps } from './types';

interface ExtendedCreateProps extends SubCategoryCreateModalProps {
    recentColors?: string[];
}

export default function CreateSubCategoryModal({ isOpen, onClose, categories, selectedCategoryId, recentColors = [] }: ExtendedCreateProps) {
    const { data, setData, errors, post, reset, processing } = useForm({
        category_id: selectedCategoryId ?? categories?.[0]?.id ?? 0,
        name: '',
        nature: 'none' as 'none' | 'want' | 'must' | 'need',
        subcat_icon: 'Layers',
        color: '#a855f7',
        status: 'active',
    });

    useEffect(() => {
        if (selectedCategoryId) {
            setData('category_id', selectedCategoryId);
        }
    }, [selectedCategoryId, setData]);

    const handleSubmit = (e: React.FormEvent, createAnother: boolean = false) => {
        e.preventDefault();
        post('/walletsubcat', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                if (createAnother) {
                    const currentCategoryId = data.category_id;
                    reset();
                    setData('category_id', currentCategoryId);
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
                        title: 'Created successfully',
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
    };

    const selectedParentCategory = categories?.find((cat) => cat.id === data.category_id) ?? null;

    const handleReset = () => {
        const currentCategoryId = data.category_id;
        reset();
        setData('category_id', currentCategoryId);
    };

    const previewBadgeColor = useMemo(() => {
        switch (data.nature) {
            case 'must':
                return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200';
            case 'need':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200';
            case 'want':
                return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200';
            default:
                return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200';
        }
    }, [data.nature]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

            <div className="relative w-full max-w-3xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-r from-emerald-600 to-teal-700 p-4 dark:from-emerald-700 dark:to-teal-800">
                    <div className="absolute top-0 right-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10" />

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Plus className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">Create Subcategory</h3>
                                <p className="text-xs text-emerald-100">Add new item to your wallet</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20"
                            title="Close modal"
                            aria-label="Close"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Live Preview */}
                    {data.name && (
                        <div className="relative mt-3 rounded-lg border border-white/30 bg-white/10 p-2.5 backdrop-blur-sm">
                            <div className="flex items-center gap-2.5">
                                {/* Parent Category Badge */}
                                <div className="flex items-center gap-1.5 rounded-lg bg-white/20 px-2 py-1">
                                    <IconDisplay iconName={selectedParentCategory?.category_icon} size="sm" className="text-white" />
                                    <span className="text-xs font-medium text-white">{selectedParentCategory?.name}</span>
                                </div>

                                <div className="h-4 w-px bg-white/30" />

                                {/* Icon */}
                                <div
                                    className="flex h-9 w-9 items-center justify-center rounded-lg shadow-lg"
                                    style={{ backgroundColor: data.color }}
                                >
                                    <IconDisplay iconName={data.subcat_icon} size="sm" className="text-white" />
                                </div>

                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-white">{data.name}</p>
                                    <div className="mt-0.5 flex items-center gap-1.5">
                                        <span className={`inline-flex rounded-full px-1.5 py-0.5 text-xs font-semibold ${previewBadgeColor}`}>
                                            {data.nature.toUpperCase()}
                                        </span>
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                                                data.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}
                                        >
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
                        {/* Row 1: Parent Category + Name */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                                    Parent Category <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', parseInt(e.target.value))}
                                    className="w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm transition-all focus:border-gray-500 focus:ring-2 focus:ring-gray-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.category_id && <p className="mt-0.5 text-xs text-red-600">{errors.category_id}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                                    Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g., Groceries, Rent, Salary"
                                    className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm transition-all focus:border-gray-500 focus:ring-2 focus:ring-gray-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                />
                                {errors.name && <p className="mt-0.5 text-xs text-red-600">{errors.name}</p>}
                            </div>
                        </div>

                        {/* Row 2: Nature + Status */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                                    Nature <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={data.nature}
                                    onChange={(e) => setData('nature', e.target.value as any)}
                                    className="w-full cursor-pointer rounded-lg border border-neutral-300 bg-white px-2.5 py-2 text-sm transition-all focus:border-gray-500 focus:ring-2 focus:ring-gray-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                >
                                    <option value="none">None</option>
                                    <option value="want">Want</option>
                                    <option value="need">Need</option>
                                    <option value="must">Must</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">Status</label>
                                <button
                                    type="button"
                                    onClick={() => setData('status', data.status === 'active' ? 'inactive' : 'active')}
                                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-sm font-medium transition-all ${
                                        data.status === 'active'
                                            ? 'border-green-300 bg-green-50 text-green-800 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200'
                                            : 'border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200'
                                    }`}
                                >
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                        {data.status === 'active' ? 'Active' : 'Inactive'}
                                    </span>
                                    <div
                                        className={`relative h-5 w-9 rounded-full transition-colors ${data.status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}
                                    >
                                        <div
                                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                                                data.status === 'active' ? 'translate-x-4' : 'translate-x-0.5'
                                            }`}
                                        />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Row 3: Icon + Color */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <IconPicker selectedIcon={data.subcat_icon} onSelectIcon={(icon) => setData('subcat_icon', icon)} />
                            <ColorPicker value={data.color} onChange={(color) => setData('color', color)} recentColors={recentColors} />
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-700">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 transition-all hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-700"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reset
                        </button>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="cursor-pointer rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium transition-all hover:bg-neutral-50 dark:border-neutral-600 dark:hover:bg-neutral-700"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={(e) => handleSubmit(e, true)}
                                disabled={processing}
                                className="cursor-pointer rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 transition-all hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                            >
                                Create & Add Another
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <Check className="h-3.5 w-3.5" />
                                        Create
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
