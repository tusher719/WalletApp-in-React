// resources/js/pages/wallets/subcategory/ColorPicker.tsx
// VERSION: 5.0 - No animation on refresh + smaller footer
// LAST UPDATED: 2025-01-13

import { Clock, Palette, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';

interface ColorPickerProps {
    value: string;
    onChange: (color: string) => void;
    recentColors?: string[];
}

const PRESET_COLORS = [
    '#3b82f6', '#06b6d4', '#0ea5e9', '#0284c7', '#0369a1', '#1e40af', '#1e3a8a',
    '#a855f7', '#9333ea', '#7c3aed', '#6366f1', '#ec4899', '#f43f5e', '#e11d48',
    '#f97316', '#fb923c', '#f59e0b', '#fbbf24', '#facc15', '#eab308', '#ca8a04',
    '#10b981', '#059669', '#22c55e', '#16a34a', '#14b8a6', '#0d9488', '#047857',
    '#dc2626', '#b91c1c', '#991b1b', '#6b7280', '#4b5563', '#374151', '#1f2937',
];

const generateRandomColors = (count: number = 10): string[] => {
    const colors: string[] = [];
    for (let i = 0; i < count; i++) {
        const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
        colors.push(randomColor);
    }
    return colors;
};

export default function ColorPicker({ value, onChange, recentColors = [] }: ColorPickerProps) {
    const [showPicker, setShowPicker] = useState(false);
    const [customColor, setCustomColor] = useState(value);
    const [hoveredColor, setHoveredColor] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const randomColors = useMemo(() => generateRandomColors(14), [refreshKey]);

    const handleCustomColorChange = (color: string) => {
        setCustomColor(color);
        if (/^#[0-9A-F]{6}$/i.test(color)) {
            onChange(color);
        }
    };

    const handlePresetClick = (color: string) => {
        onChange(color);
        setCustomColor(color);
        setShowPicker(false);
    };

    const handleRandomRefresh = () => {
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div>
            <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                Color <span className="text-red-500">*</span>
            </label>

            <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-neutral-300 bg-white p-2 transition-all hover:border-purple-500 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-800"
            >
                <div
                    className="h-10 w-16 flex-shrink-0 rounded-lg border-2 border-neutral-200 shadow-sm dark:border-neutral-600"
                    style={{ backgroundColor: value }}
                />
                <div className="flex-1 text-left">
                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Selected Color</p>
                    <p className="font-mono text-sm font-semibold uppercase text-neutral-900 dark:text-white">{value}</p>
                </div>
                <Palette className="h-5 w-5 text-neutral-400" />
            </button>

            {showPicker && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fadeIn"
                        onClick={() => setShowPicker(false)}
                    />

                    <div className="animate-slideUp relative z-10 w-full max-w-md rounded-xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-700 dark:bg-neutral-800 mt-40">
                        <div className="flex items-center justify-between border-b border-neutral-200 p-4 dark:border-neutral-700">
                            <div className="flex items-center gap-2">
                                <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900">
                                    <Palette className="h-5 w-5 text-purple-600 dark:text-purple-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-neutral-900 dark:text-white">Choose Color</h3>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Pick from presets or enter custom</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPicker(false)}
                                className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="max-h-[70vh] overflow-y-auto p-4">
                            <div className="mb-4">
                                <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                    <Palette className="h-3.5 w-3.5" />
                                    Custom Color
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={customColor}
                                        onChange={(e) => handleCustomColorChange(e.target.value.toUpperCase())}
                                        placeholder="#A855F7"
                                        maxLength={7}
                                        className="flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm uppercase transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                                    />
                                    <input
                                        type="color"
                                        value={value}
                                        onChange={(e) => {
                                            onChange(e.target.value.toUpperCase());
                                            setCustomColor(e.target.value.toUpperCase());
                                        }}
                                        className="h-10 w-12 cursor-pointer rounded-lg border-2 border-neutral-300 dark:border-neutral-600"
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <div className="mb-2 flex items-center justify-between">
                                    <label className="flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        <Sparkles className="h-3.5 w-3.5" />
                                        Random Suggestions
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleRandomRefresh}
                                        className="cursor-pointer rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                                    >
                                        Refresh
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {randomColors.map((color, index) => (
                                        <button
                                            key={`random-${refreshKey}-${index}`}
                                            type="button"
                                            onClick={() => handlePresetClick(color)}
                                            onMouseEnter={() => setHoveredColor(color)}
                                            onMouseLeave={() => setHoveredColor(null)}
                                            className="group relative h-7 w-7 cursor-pointer rounded-lg border-2 transition-all hover:scale-110 hover:shadow-lg"
                                            style={{
                                                backgroundColor: color,
                                                borderColor: value === color ? '#a855f7' : '#e5e7eb',
                                            }}
                                        >
                                            {hoveredColor === color && (
                                                <div className="absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-neutral-900 px-2 py-1 text-xs font-mono text-white shadow-lg dark:bg-neutral-700">
                                                    {color}
                                                    <div className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-4 border-transparent border-t-neutral-900 dark:border-t-neutral-700" />
                                                </div>
                                            )}
                                            {value === color && (
                                                <svg className="h-full w-full text-white drop-shadow-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {recentColors.length > 0 && (
                                <div className="mb-4">
                                    <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        <Clock className="h-3.5 w-3.5" />
                                        Recent Colors
                                    </label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {recentColors.slice(0, 14).map((color, index) => (
                                            <button
                                                key={`recent-${color}-${index}`}
                                                type="button"
                                                onClick={() => handlePresetClick(color)}
                                                onMouseEnter={() => setHoveredColor(color)}
                                                onMouseLeave={() => setHoveredColor(null)}
                                                className="group relative h-7 w-7 cursor-pointer rounded-lg border-2 transition-all hover:scale-110 hover:shadow-lg"
                                                style={{
                                                    backgroundColor: color,
                                                    borderColor: value === color ? '#a855f7' : '#e5e7eb',
                                                }}
                                            >
                                                {hoveredColor === color && (
                                                    <div className="absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-neutral-900 px-2 py-1 text-xs font-mono text-white shadow-lg dark:bg-neutral-700">
                                                        {color}
                                                        <div className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-4 border-transparent border-t-neutral-900 dark:border-t-neutral-700" />
                                                    </div>
                                                )}
                                                {value === color && (
                                                    <svg className="h-full w-full text-white drop-shadow-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                                        <polyline points="20 6 9 17 4 12" />
                                                    </svg>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                    <Palette className="h-3.5 w-3.5" />
                                    Preset Colors
                                </label>
                                <div className="grid grid-cols-10 gap-1.5">
                                    {PRESET_COLORS.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => handlePresetClick(color)}
                                            onMouseEnter={() => setHoveredColor(color)}
                                            onMouseLeave={() => setHoveredColor(null)}
                                            className="group relative h-7 w-7 cursor-pointer rounded-lg border-2 transition-all hover:scale-110 hover:shadow-lg"
                                            style={{
                                                backgroundColor: color,
                                                borderColor: value === color ? '#a855f7' : '#e5e7eb',
                                            }}
                                        >
                                            {hoveredColor === color && (
                                                <div className="absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-neutral-900 px-2 py-1 text-xs font-mono text-white shadow-lg dark:bg-neutral-700">
                                                    {color}
                                                    <div className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-4 border-transparent border-t-neutral-900 dark:border-t-neutral-700" />
                                                </div>
                                            )}
                                            {value === color && (
                                                <svg className="h-full w-full text-white drop-shadow-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Smaller Footer */}
                        <div className="border-t border-neutral-200 p-3 dark:border-neutral-700">
                            <div className="flex items-center gap-2.5">
                                <div
                                    className="h-10 w-14 flex-shrink-0 rounded-lg border-2 border-neutral-300 shadow-sm dark:border-neutral-600"
                                    style={{ backgroundColor: value }}
                                />
                                <div className="flex-1">
                                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Selected</p>
                                    <p className="font-mono text-sm font-bold uppercase text-neutral-900 dark:text-white">{value}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPicker(false)}
                                    className="cursor-pointer rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-1.5 text-sm font-medium text-white shadow-lg transition-all hover:from-purple-700 hover:to-pink-700"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
