import { Palette, X, Calendar, User, Hash, Eye } from 'lucide-react';
import type { Color } from './types';

interface ShowColorProps {
    isOpen: boolean;
    onClose: () => void;
    color: Color;
}

export default function ShowColor({ isOpen, onClose, color }: ShowColorProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

            <div
                className="relative w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header with Dynamic Color Gradient */}
                <div
                    className="relative p-5 text-white"
                    style={{
                        background: `linear-gradient(135deg, ${color.color_code || '#10b981'}dd 0%, ${color.color_code || '#10b981'}99 100%)`,
                    }}
                >
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10" />

                    <div className="relative flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm shadow-inner">
                                <Palette className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    {color.color_name || 'Color Details'}
                                </h3>
                                <p className="text-xs text-white/80 font-mono">
                                    {color.color_code}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                            title="Close modal"
                            aria-label="Close"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="space-y-4 p-5 sm:p-6 text-neutral-900 dark:text-white">
                    {/* Color Swatch Card */}
                    <div className="flex items-center gap-4 rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-neutral-700/60 dark:bg-neutral-900/50">
                        <div
                            className="h-16 w-16 rounded-xl border-2 border-white shadow-md flex-shrink-0"
                            style={{ backgroundColor: color.color_code }}
                        />
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">HEX Code</p>
                            <p className="font-mono text-lg font-bold">{color.color_code}</p>
                            <p className="text-xs text-neutral-400 truncate">{color.color_slug || 'No slug'}</p>
                        </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg border border-neutral-200/80 bg-neutral-50/50 p-3 dark:border-neutral-700/50 dark:bg-neutral-900/30">
                            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                                <Hash className="h-3.5 w-3.5" />
                                <span>ID</span>
                            </div>
                            <p className="mt-1 font-semibold text-sm">#{color.id}</p>
                        </div>

                        <div className="rounded-lg border border-neutral-200/80 bg-neutral-50/50 p-3 dark:border-neutral-700/50 dark:bg-neutral-900/30">
                            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                                <User className="h-3.5 w-3.5" />
                                <span>Created By</span>
                            </div>
                            <p className="mt-1 font-semibold text-sm truncate">{color.user?.name || 'System'}</p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="pt-2 flex justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
