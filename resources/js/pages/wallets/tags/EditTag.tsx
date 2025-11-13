// resources/js/pages/wallets/tags/EditTag.tsx
// VERSION: 1.0 - Beautiful tag editing
// LAST UPDATED: 2025-01-13

import { useForm } from '@inertiajs/react';
import { toastMixin } from '../../../utils/toast';
import { Pencil, Save, X } from 'lucide-react';
import { useEffect } from 'react';
import ColorPicker from '../../../components/ColorPicker';
import IconPicker from '../Category/IconPicker';
import IconDisplay from '../Category/IconDisplay';

interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
}

interface EditTagProps {
    tag: Tag | null;
    onClose: () => void;
}

export default function EditTag({ tag, onClose }: EditTagProps) {
    const { data, setData, put, processing, errors, reset } = useForm({
        name: '',
        icon: 'Tag',
        color: '#ec4899',
        status: 'active',
    });

    useEffect(() => {
        if (tag) {
            setData({
                name: tag.name || '',
                icon: tag.icon || 'Tag',
                color: tag.color || '#ec4899',
                status: tag.status || 'active',
            });
        }
    }, [tag]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!tag) return;

        put(`/wallettags/${tag.id}`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                onClose();
                toastMixin.fire({
                    icon: 'success',
                    title: 'Tag updated successfully',
                    animation: false,
                });
            },
            onError: (errors) => {
                toastMixin.fire({
                    icon: 'error',
                    title: 'Failed to update tag',
                    animation: false,
                    text: Object.values(errors).join(', '),
                });
            },
        });
    };

    if (!tag) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 p-6">
                    <div className="absolute right-0 top-0 h-40 w-40 translate-x-12 -translate-y-12 rounded-full bg-white/10"></div>
                    <div className="absolute bottom-0 left-0 h-32 w-32 -translate-x-10 translate-y-10 rounded-full bg-white/10"></div>

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Pencil className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">Edit Tag</h3>
                                <p className="mt-1 text-sm text-orange-100">Update tag details</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg p-2 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Live Preview */}
                    {data.name && (
                        <div className="relative mt-4 rounded-lg border border-white/30 bg-white/10 p-4 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                                <div
                                    className="flex h-12 w-12 items-center justify-center rounded-lg shadow-lg"
                                    style={{ backgroundColor: data.color }}
                                >
                                    <IconDisplay iconName={data.icon} size="md" className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold text-white">{data.name}</p>
                                    <p className="text-xs text-white/70">Tag Preview</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-white/80">Status:</span>
                                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
                                        data.status === 'active'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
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
                        {/* Tag Name */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Tag Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="block w-full cursor-text rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 transition-colors focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                            />
                            {errors.name && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name}</p>}
                        </div>

                        {/* Status Toggle */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                                Status
                            </label>
                            <button
                                type="button"
                                onClick={() => setData('status', data.status === 'active' ? 'inactive' : 'active')}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                                    data.status === 'active'
                                        ? 'border-green-300 bg-green-50 text-green-800 dark:border-green-700 dark:bg-green-900 dark:text-green-200'
                                        : 'border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-900 dark:text-red-200'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-current"></span>
                                    {data.status === 'active' ? 'Active' : 'Inactive'}
                                </span>
                                <div className={`relative h-6 w-11 rounded-full transition-colors ${
                                    data.status === 'active' ? 'bg-green-600' : 'bg-red-600'
                                }`}>
                                    <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                                        data.status === 'active' ? 'translate-x-5' : 'translate-x-0.5'
                                    }`}></div>
                                </div>
                            </button>
                        </div>

                        {/* Icon Picker */}
                        <div>
                            <IconPicker
                                selectedIcon={data.icon}
                                onSelectIcon={(iconName) => setData('icon', iconName)}
                            />
                            {errors.icon && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.icon}</p>}
                        </div>

                        {/* Color Picker */}
                        <div>
                            <ColorPicker
                                value={data.color}
                                onChange={(color) => setData('color', color)}
                            />
                            {errors.color && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.color}</p>}
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex justify-end gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-700">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-500 dark:border-neutral-600 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-amber-500/30 transition-all hover:from-amber-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Save className="h-4 w-4" />
                                    Update Tag
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
