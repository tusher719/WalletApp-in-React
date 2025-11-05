// resources/js/pages/wallets/Subcategory/SubCategoryEditModal.tsx

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import IconPicker from '@/pages/wallets/Category/IconPicker';
import { toastMixin } from '../../../../utils/toast';
import { useForm } from '@inertiajs/react';
import { Pencil, Save, X } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { SubCategoryModalProps } from './types';

export default function SubCategoryEditModal({ subcategory, onClose, categories }: SubCategoryModalProps) {
    const { data, setData, put, processing, errors, reset } = useForm({
        category_id: 0,
        name: '',
        nature: 'none' as 'none' | 'want' | 'must' | 'need',
        subcat_icon: 'Layers',
        color: '#a855f7',
        status: 'active',
    });

    useEffect(() => {
        if (subcategory) {
            setData({
                category_id: subcategory.category_id,
                name: subcategory.name || '',
                nature: subcategory.nature || 'none',
                subcat_icon: subcategory.subcat_icon || 'Layers',
                color: subcategory.color || '#a855f7',
                status: subcategory.status || 'active',
            });
        }
    }, [subcategory]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!subcategory) return;

        put(`/walletsubcat/${subcategory.id}`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                onClose();
                toastMixin.fire({
                    icon: 'success',
                    title: 'Subcategory updated successfully',
                    animation: false,
                });
            },
            onError: (errors) => {
                toastMixin.fire({
                    icon: 'error',
                    title: 'Failed to update subcategory',
                    animation: false,
                    text: Object.values(errors).join(', '),
                });
            },
        });
    };

    const selectedParent = categories?.find((cat) => cat.id === data.category_id);

    const previewBadge = useMemo(() => {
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

    if (!subcategory) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800" onClick={(e) => e.stopPropagation()}>
                {/* Header - Violet Theme */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-6">
                    <div className="absolute right-0 top-0 h-40 w-40 translate-x-12 -translate-y-12 rounded-full bg-white/10"></div>

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Pencil className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">Edit Subcategory</h3>
                                <p className="mt-1 text-sm text-violet-100">Update subcategory details</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-white/80 hover:bg-white/20 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Preview */}
                    {data.name && (
                        <div className="relative mt-4 rounded-lg border border-white/30 bg-white/10 p-4 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 rounded-lg bg-white/20 px-3 py-1.5">
                                    <IconDisplay iconName={selectedParent?.category_icon} size="sm" className="text-white" />
                                    <span className="text-xs font-medium text-white">{selectedParent?.name}</span>
                                </div>
                                <div className="h-6 w-px bg-white/30"></div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg shadow-lg" style={{ backgroundColor: data.color }}>
                                    <IconDisplay iconName={data.subcat_icon} size="md" className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold text-white">{data.name}</p>
                                    <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${previewBadge}`}>
                                        {data.nature.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Parent Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.category_id}
                                onChange={(e) => setData('category_id', parseInt(e.target.value))}
                                className="block w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            >
                                {categories?.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && <p className="mt-1 text-sm text-red-600">{errors.category_id}</p>}
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="block w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            />
                            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Nature <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.nature}
                                onChange={(e) => setData('nature', e.target.value as 'none' | 'want' | 'need' | 'must')}
                                className="block w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            >
                                <option value="none">None</option>
                                <option value="want">Want</option>
                                <option value="need">Need</option>
                                <option value="must">Must</option>
                            </select>
                            {errors.nature && <p className="mt-1 text-sm text-red-600">{errors.nature}</p>}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">Status</label>
                            <button
                                type="button"
                                onClick={() => setData('status', data.status === 'active' ? 'inactive' : 'active')}
                                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium ${
                                    data.status === 'active'
                                        ? 'border-green-300 bg-green-50 text-green-800'
                                        : 'border-red-300 bg-red-50 text-red-800'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-current"></span>
                                    {data.status === 'active' ? 'Active' : 'Inactive'}
                                </span>
                                <div className={`relative h-6 w-11 rounded-full ${data.status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}>
                                    <div
                                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                                            data.status === 'active' ? 'translate-x-5' : 'translate-x-0.5'
                                        }`}
                                    ></div>
                                </div>
                            </button>
                        </div>

                        <div className="md:col-span-2">
                            <IconPicker selectedIcon={data.subcat_icon} onSelectIcon={(icon) => setData('subcat_icon', icon)} />
                            {errors.subcat_icon && <p className="mt-1 text-sm text-red-600">{errors.subcat_icon}</p>}
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">Color</label>
                            <div className="flex gap-3">
                                <input
                                    type="color"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    className="h-12 w-24 cursor-pointer rounded-lg border"
                                />
                                <input
                                    type="text"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                />
                            </div>
                            {errors.color && <p className="mt-1 text-sm text-red-600">{errors.color}</p>}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border px-5 py-2.5 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-600 dark:hover:bg-neutral-700"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg hover:from-violet-700 hover:to-fuchsia-700 disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Save className="h-4 w-4" />
                                    Update
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
