// resources/js/pages/wallets/Subcategory/SubCategoryCreateModal.tsx - V2.2

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import IconPicker from '@/pages/wallets/Category/IconPicker';
import { toastMixin } from '../../../../utils/toast';
import { useForm } from '@inertiajs/react';
import { Check, Layers, RotateCcw, X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { SubCategoryCreateModalProps } from './types';

interface ExtendedCreateProps extends SubCategoryCreateModalProps {
    selectedCategoryId?: number | null; // ✅ Selected category from table
}

export default function CreateSubCategoryModal({ isOpen, onClose, categories, selectedCategoryId }: ExtendedCreateProps) {
    const { data, setData, errors, post, reset, processing } = useForm({
        category_id: categories[0]?.id || 0,
        name: '',
        nature: 'none' as 'none' | 'want' | 'must' | 'need',
        subcat_icon: 'Layers',
        color: '#a855f7',
        status: 'active',
    });

    // ✅ Auto-select category when selectedCategoryId changes
    useEffect(() => {
        if (selectedCategoryId) {
            setData('category_id', selectedCategoryId);
        }
    }, [selectedCategoryId]);

    const handleSubmit = (e: React.FormEvent, createAnother: boolean = false) => {
        e.preventDefault();
        post('/walletsubcat', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                if (createAnother) {
                    // ✅ Reset form but keep category selected
                    const currentCategoryId = data.category_id;
                    reset();
                    setData('category_id', currentCategoryId);
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Subcategory created! Ready for next one',
                        animation: false,
                    });
                } else {
                    reset();
                    onClose();
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Subcategory created successfully',
                        animation: false,
                    });
                }
            },
            onError: (errors) => {
                toastMixin.fire({
                    icon: 'error',
                    title: 'Failed to create subcategory',
                    animation: false,
                    text: Object.values(errors).join(', '),
                });
            },
        });
    };

    const handleReset = () => {
        const currentCategoryId = data.category_id;
        reset();
        setData('category_id', currentCategoryId); // Keep category selected
    };

    const selectedParentCategory = categories.find((cat) => cat.id === data.category_id);

    const previewBadgeColor = useMemo(() => {
        switch (data.nature) {
            case 'must':
                return 'bg-red-100 text-red-800';
            case 'need':
                return 'bg-yellow-100 text-yellow-800';
            case 'want':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-neutral-100 text-neutral-800';
        }
    }, [data.nature]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800" onClick={(e) => e.stopPropagation()}>
                {/* Header - Purple/Pink */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 p-5">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10"></div>

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Layers className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Create Subcategory</h3>
                                <p className="text-sm text-purple-100">Add new subcategory</p>
                            </div>
                        </div>
                        <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-white/80 hover:bg-white/20 hover:text-white">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Live Preview */}
                    {data.name && (
                        <div className="relative mt-3 rounded-lg border border-white/30 bg-white/10 p-3 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 rounded-lg bg-white/20 px-2.5 py-1">
                                    <IconDisplay iconName={selectedParentCategory?.category_icon} size="sm" className="text-white" />
                                    <span className="text-xs font-medium text-white">{selectedParentCategory?.name}</span>
                                </div>
                                <div className="h-5 w-px bg-white/30"></div>
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg shadow-lg" style={{ backgroundColor: data.color }}>
                                    <IconDisplay iconName={data.subcat_icon} size="sm" className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-white">{data.name}</p>
                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${previewBadgeColor}`}>
                                        {data.nature.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Compact Form Body */}
                <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-4 p-5">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Parent Category */}
                        <div className="col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-neutral-900 dark:text-white">
                                Parent Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.category_id}
                                onChange={(e) => setData('category_id', parseInt(e.target.value))}
                                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && <p className="mt-1 text-xs text-red-600">{errors.category_id}</p>}
                        </div>

                        {/* Name */}
                        <div className="col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-neutral-900 dark:text-white">
                                Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="e.g., Groceries, Rent, Salary"
                                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            />
                            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                        </div>

                        {/* Nature + Status */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-neutral-900 dark:text-white">
                                Nature <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.nature}
                                onChange={(e) => setData('nature', e.target.value as any)}
                                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            >
                                <option value="none">None</option>
                                <option value="want">Want</option>
                                <option value="need">Need</option>
                                <option value="must">Must</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-neutral-900 dark:text-white">Status</label>
                            <button
                                type="button"
                                onClick={() => setData('status', data.status === 'active' ? 'inactive' : 'active')}
                                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium ${
                                    data.status === 'active'
                                        ? 'border-green-300 bg-green-50 text-green-800'
                                        : 'border-red-300 bg-red-50 text-red-800'
                                }`}
                            >
                                <span className="flex items-center gap-1.5">
                                    <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                    {data.status === 'active' ? 'Active' : 'Inactive'}
                                </span>
                                <div className={`relative h-5 w-9 rounded-full ${data.status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}>
                                    <div
                                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                                            data.status === 'active' ? 'translate-x-4' : 'translate-x-0.5'
                                        }`}
                                    ></div>
                                </div>
                            </button>
                        </div>

                        {/* Icon Picker */}
                        <div className="col-span-2">
                            <IconPicker selectedIcon={data.subcat_icon} onSelectIcon={(icon) => setData('subcat_icon', icon)} />
                        </div>

                        {/* Color Picker */}
                        <div className="col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-neutral-900 dark:text-white">Color</label>
                            <div className="flex gap-3">
                                <input
                                    type="color"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    className="h-10 w-20 cursor-pointer rounded-lg border border-neutral-300"
                                />
                                <input
                                    type="text"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    placeholder="#a855f7"
                                    className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex justify-between border-t pt-4">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="flex items-center gap-2 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-700"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Reset
                        </button>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-600 dark:hover:bg-neutral-700"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={(e) => handleSubmit(e, true)}
                                disabled={processing}
                                className="rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50"
                            >
                                Create & Add Another
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-sm font-medium text-white shadow-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
                            >
                                {processing ? (
                                    <>
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <Check className="h-4 w-4" />
                                        Create Subcategory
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
