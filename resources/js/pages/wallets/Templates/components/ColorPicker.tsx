// resources/js/pages/wallets/Templates/components/ColorPicker.tsx
// VERSION: 1.0 - Color Picker Component

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
    value: string;
    onChange: (color: string) => void;
}

// Preset colors for templates
const PRESET_COLORS = [
    { name: 'Green', value: '#10b981' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Yellow', value: '#eab308' },
    { name: 'Teal', value: '#14b8a6' },
    { name: 'Cyan', value: '#06b6d4' },
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Violet', value: '#a855f7' },
    { name: 'Fuchsia', value: '#d946ef' },
    { name: 'Rose', value: '#f43f5e' },
    { name: 'Lime', value: '#84cc16' },
    { name: 'Emerald', value: '#10b981' },
    { name: 'Sky', value: '#0ea5e9' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Gray', value: '#6b7280' },
];

export default function ColorPicker({ value, onChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [customColor, setCustomColor] = useState(value);

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 justify-start gap-2"
                >
                    <div
                        className="h-6 w-6 rounded border border-gray-300 dark:border-gray-600"
                        style={{ backgroundColor: value }}
                    />
                    <span className="text-sm font-mono">{value}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="start">
                <div className="space-y-3">
                    {/* Preset Colors */}
                    <div>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Preset Colors
                        </p>
                        <div className="grid grid-cols-6 gap-2">
                            {PRESET_COLORS.map(color => {
                                const isSelected = value === color.value;
                                return (
                                    <button
                                        key={color.value}
                                        type="button"
                                        onClick={() => {
                                            onChange(color.value);
                                            setCustomColor(color.value);
                                            setIsOpen(false);
                                        }}
                                        className={cn(
                                            "relative h-10 w-10 rounded-md border-2 transition-all hover:scale-110",
                                            isSelected
                                                ? "border-gray-900 dark:border-white scale-110"
                                                : "border-transparent"
                                        )}
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                    >
                                        {isSelected && (
                                            <Check className="absolute inset-0 m-auto h-5 w-5 text-white drop-shadow" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Custom Color */}
                    <div>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Custom Color
                        </p>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={customColor}
                                onChange={(e) => setCustomColor(e.target.value)}
                                className="h-10 w-10 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={customColor}
                                onChange={(e) => setCustomColor(e.target.value)}
                                placeholder="#000000"
                                className="flex-1 h-10 px-3 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-mono"
                            />
                        </div>
                        <Button
                            type="button"
                            onClick={() => {
                                onChange(customColor);
                                setIsOpen(false);
                            }}
                            className="w-full mt-2 bg-green-600 hover:bg-green-700 text-white"
                            size="sm"
                        >
                            Apply Custom Color
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
