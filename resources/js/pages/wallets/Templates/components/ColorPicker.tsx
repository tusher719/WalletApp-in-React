// resources/js/pages/wallets/Templates/components/ColorPicker.tsx
// VERSION: 10.0 - Modern Minimal Glass UI with Dark Mode

import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronDown, Pipette } from 'lucide-react';

interface Props {
    value: string;
    onChange: (color: string) => void;
}

const COLOR_PALETTE = [
    { name: 'Emerald', value: '#10b981' },
    { name: 'Green', value: '#22c55e' },
    { name: 'Lime', value: '#84cc16' },
    { name: 'Yellow', value: '#eab308' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Rose', value: '#f43f5e' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Fuchsia', value: '#d946ef' },
    { name: 'Purple', value: '#a855f7' },
    { name: 'Violet', value: '#8b5cf6' },
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Sky', value: '#0ea5e9' },
    { name: 'Cyan', value: '#06b6d4' },
    { name: 'Teal', value: '#14b8a6' },
    { name: 'Slate', value: '#64748b' },
    { name: 'Gray', value: '#6b7280' },
    { name: 'Zinc', value: '#71717a' },
];

export default function ColorPicker({ value, onChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [customColor, setCustomColor] = useState(value);

    const selectedColor = COLOR_PALETTE.find(c => c.value.toLowerCase() === value.toLowerCase());

    const handleColorSelect = (colorValue: string) => {
        onChange(colorValue);
        setCustomColor(colorValue);
        setIsOpen(false);
    };

    const handleCustomColorChange = (colorValue: string) => {
        setCustomColor(colorValue);
        if (/^#[0-9A-Fa-f]{6}$/.test(colorValue)) {
            onChange(colorValue);
        }
    };

    return (
        <Popover open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (open) setCustomColor(value); }} modal={true}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className="w-full h-11 px-3 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl flex items-center justify-between hover:border-zinc-300 dark:hover:border-zinc-600 hover:bg-white dark:hover:bg-zinc-800 transition-all duration-200 group"
                >
                    <div className="flex items-center gap-2.5">
                        <div
                            className="w-8 h-8 rounded-lg shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                            style={{ backgroundColor: value }}
                        />
                        <div className="text-left">
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 block leading-tight">
                                {selectedColor?.name || 'Custom'}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase">{value}</span>
                        </div>
                    </div>
                    <ChevronDown className="h-4 w-4 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors" />
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-64 p-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-zinc-200/60 dark:border-zinc-700/60 shadow-2xl shadow-zinc-900/10 dark:shadow-black/30 rounded-2xl overflow-hidden"
                align="start"
                sideOffset={8}
                style={{ zIndex: 9999 }}
            >
                {/* Color Grid */}
                <div className="p-3">
                    <div className="grid grid-cols-10 gap-1.5">
                        {COLOR_PALETTE.map(color => {
                            const isSelected = value.toLowerCase() === color.value.toLowerCase();
                            return (
                                <button
                                    key={color.value}
                                    type="button"
                                    onClick={() => handleColorSelect(color.value)}
                                    className={`relative w-5 h-5 rounded-full transition-all duration-150 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 ${
                                        isSelected ? 'ring-2 ring-zinc-900 dark:ring-zinc-100 scale-125' : 'hover:scale-125 active:scale-110'
                                    }`}
                                    style={{ backgroundColor: color.value }}
                                    title={color.name}
                                >
                                    {isSelected && (
                                        <Check className="absolute inset-0 m-auto h-2.5 w-2.5 text-white drop-shadow-sm" strokeWidth={3} />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Custom Color */}
                <div className="px-3 pb-3">
                    <div className="h-px bg-zinc-100 dark:bg-zinc-800 mb-3" />
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <input
                                type="color"
                                value={customColor}
                                onChange={(e) => handleCustomColorChange(e.target.value)}
                                className="w-9 h-9 rounded-lg cursor-pointer border-0 p-0 bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0"
                            />
                            <Pipette className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 text-white/80 pointer-events-none drop-shadow-sm" />
                        </div>
                        <input
                            type="text"
                            value={customColor}
                            onChange={(e) => handleCustomColorChange(e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                            placeholder="#000000"
                            maxLength={7}
                            className="flex-1 h-9 px-2.5 text-xs font-mono bg-zinc-50/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/10 transition-all uppercase"
                        />
                        <button
                            type="button"
                            onClick={() => { if (/^#[0-9A-Fa-f]{6}$/i.test(customColor)) handleColorSelect(customColor); }}
                            disabled={!/^#[0-9A-Fa-f]{6}$/i.test(customColor)}
                            className="h-9 px-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 rounded-lg disabled:opacity-40 transition-colors"
                        >
                            <Check className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
