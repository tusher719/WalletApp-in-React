// resources/js/pages/wallets/subcategory/CreateSubCategoryModal.tsx

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import IconPicker from '@/pages/wallets/Category/IconPicker';
import { toastMixin } from '../../../../utils/toast';
import { useForm } from '@inertiajs/react';
import { Check, Layers, X } from 'lucide-react';
import { useMemo } from 'react';
import type { SubCategoryCreateModalProps } from './types';

export default function CreateSubCategoryModal({ isOpen, onClose, categories }: SubCategoryCreateModalProps) {
    const { data, setData, errors, post, reset, processing } = useForm({
        category_id: categories[0]?.id || 0,
        name: '',
        nature: 'none' as 'none' | 'want' | 'must' | 'need',
        subcat_icon: 'Layers',
        color: '#a855f7',
        status: 'active',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/walletsubcat', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                onClose();
                toastMixin.fire({
                    icon: 'success',
                    title: 'Subcategory created successfully',
                    animation: false,
                });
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

    const selectedParentCategory = categories.find((cat) => cat.id === data.category_id);

    const previewBadgeColor = useMemo(() => {
        switch (data.nature) {
            case 'must':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case 'need':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'want':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            default:
                return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200';
        }
    }, [data.nature]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header - Purple/Pink Theme */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 p-6">
                    <div className="absolute right-0 top-0 h-40 w-40 translate-x-12 -translate-y-12 rounded-full bg-white/10"></div>
                    <div className="absolute bottom-0 left-0 h-32 w-32 -translate-x-10 translate-y-10 rounded-full bg-white/10"></div>

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Layers className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">Create Subcategory</h3>
                                <p className="mt-1 text-sm text-purple-100">Add a new subcategory</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Live Preview */}
                    {data.name && (
                        <div className="relative mt-4 rounded-lg border border-white/30 bg-white/10 p-4 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                                {/* Parent Category Badge */}
                                <div className="flex items-center gap-2 rounded-lg bg-white/20 px-3 py-1.5">
                                    <IconDisplay
                                        iconName={selectedParentCategory?.category_icon}
                                        size="sm"
                                        className="text-white"
                                    />
                                    <span className="text-xs font-medium text-white">
                                        {selectedParentCategory?.name}
                                    </span>
                                </div>

                                <div className="h-6 w-px bg-white/30"></div>

                                {/* Subcategory Info */}
                                <div
                                    className="flex h-12 w-12 items-center justify-center rounded-lg shadow-lg"
                                    style={{ backgroundColor: data.color }}
                                >
                                    <IconDisplay iconName={data.subcat_icon} size="md" className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold text-white">{data.name}</p>
                                    <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${previewBadgeColor}`}>
                                        {data.nature.toUpperCase()}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-white/80">Status:</span>
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
                                            data.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                        {data.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {/* Parent Category */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Parent Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.category_id}
                                onChange={(e) => setData('category_id', parseInt(e.target.value))}
                                className="block w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.category_id}</p>
                            )}
                        </div>

                        {/* Subcategory Name */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Subcategory Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="block w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                placeholder="e.g., Groceries, Rent, Salary"
                            />
                            {errors.name && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name}</p>}
                        </div>

                        {/* Nature */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Nature <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.nature}
                                onChange={(e) => setData('nature', e.target.value as 'none' | 'want' | 'must' | 'need')}
                                className="block w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            >
                                <option value="none">None</option>
                                <option value="want">Want</option>
                                <option value="need">Need</option>
                                <option value="must">Must</option>
                            </select>
                            {errors.nature && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.nature}</p>}
                        </div>

                        {/* Status Toggle */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">Status</label>
                            <button
                                type="button"
                                onClick={() => setData('status', data.status === 'active' ? 'inactive' : 'active')}
                                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                                    data.status === 'active'
                                        ? 'border-green-300 bg-green-50 text-green-800 dark:border-green-700 dark:bg-green-900 dark:text-green-200'
                                        : 'border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-900 dark:text-red-200'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-current"></span>
                                    {data.status === 'active' ? 'Active' : 'Inactive'}
                                </span>
                                <div
                                    className={`relative h-6 w-11 rounded-full transition-colors ${
                                        data.status === 'active' ? 'bg-green-600' : 'bg-red-600'
                                    }`}
                                >
                                    <div
                                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                                            data.status === 'active' ? 'translate-x-5' : 'translate-x-0.5'
                                        }`}
                                    ></div>
                                </div>
                            </button>
                        </div>

                        {/* Icon Picker */}
                        <div className="md:col-span-2">
                            <IconPicker
                                selectedIcon={data.subcat_icon}
                                onSelectIcon={(iconName) => setData('subcat_icon', iconName)}
                            />
                            {errors.subcat_icon && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.subcat_icon}</p>
                            )}
                        </div>

                        {/* Color Picker */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">Color</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="color"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    className="h-12 w-24 cursor-pointer rounded-lg border border-neutral-300 dark:border-neutral-600"
                                />
                                <input
                                    type="text"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 focus:border-purple-500 focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                    placeholder="#a855f7"
                                />
                            </div>
                            {errors.color && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.color}</p>}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-700">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-500 dark:border-neutral-600 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-purple-500/30 transition-all hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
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
                </form>
            </div>
        </div>
    );
}
