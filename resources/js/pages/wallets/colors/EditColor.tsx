import { useForm } from '@inertiajs/react';
import { Palette, X, Edit2 } from 'lucide-react';
import { useEffect } from 'react';

import type { Color } from './types';

interface EditColorProps {
    isOpen: boolean;
    onClose: () => void;
    color?: Color | null;
}

export default function EditColor({ isOpen, onClose, color }: EditColorProps) {
    const { data, setData, post, errors, processing, reset } = useForm({
        color_name: color?.color_name || '',
        color_code: color?.color_code || '#10b981',
    });

    useEffect(() => {
        if (color) {
            setData({
                color_name: color.color_name || '',
                color_code: color.color_code || '#10b981',
            });
        }
    }, [color]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!color) return;
        post(`/colors/${color.id}/update`, {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    if (!isOpen || !color) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

            <div
                className="relative w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10" />

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Edit2 className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">Edit Color</h3>
                                <p className="text-xs text-emerald-100">Update color #{color.id}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                            title="Close modal"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={submit} className="space-y-4 p-5 sm:p-6 text-neutral-900 dark:text-white">
                    {/* Color Name */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                            Color Name *
                        </label>
                        <input
                            type="text"
                            value={data.color_name}
                            onChange={(e) => setData('color_name', e.target.value)}
                            className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                            placeholder="e.g. Emerald Green"
                            required
                        />
                        {errors.color_name && <p className="mt-1 text-xs text-rose-500">{errors.color_name}</p>}
                    </div>

                    {/* Color Picker & Swatch */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                            Color Value *
                        </label>
                        <div className="flex items-center gap-3">
                            <input
                                type="color"
                                value={data.color_code}
                                onChange={(e) => setData('color_code', e.target.value)}
                                className="h-11 w-14 cursor-pointer rounded-lg border border-neutral-300 p-1 bg-white dark:border-neutral-700 dark:bg-neutral-900"
                                required
                            />
                            <input
                                type="text"
                                value={data.color_code}
                                onChange={(e) => setData('color_code', e.target.value)}
                                className="flex-1 font-mono uppercase rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                                placeholder="#000000"
                                required
                            />
                            <div
                                className="h-10 w-10 rounded-lg shadow-sm border border-black/10 flex-shrink-0"
                                style={{ backgroundColor: data.color_code }}
                            />
                        </div>
                        {errors.color_code && <p className="mt-1 text-xs text-rose-500">{errors.color_code}</p>}
                    </div>

                    {/* Actions */}
                    <div className="pt-2 flex items-center justify-end gap-2 border-t border-neutral-100 dark:border-neutral-700/60">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                        >
                            {processing ? 'Updating...' : 'Update Color'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
