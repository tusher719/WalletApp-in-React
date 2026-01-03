// resources/js/pages/wallets/Templates/components/ColorPicker.tsx
// VERSION: 7.0 - ULTIMATE FIX: Works inside nested modals

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, Palette } from 'lucide-react';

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
    { name: 'Gray', value: '#6b7280' },
    { name: 'Slate', value: '#64748b' },
    { name: 'Zinc', value: '#71717a' },
];

export default function ColorPicker({ value, onChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [customColor, setCustomColor] = useState(value);
    const hexInputRef = useRef<HTMLInputElement>(null);


    const selectedColor = COLOR_PALETTE.find(c => c.value === value);

    const handleColorSelect = (colorValue: string) => {
        onChange(colorValue);
        setCustomColor(colorValue);
        setIsOpen(false);
    };

    const handleCustomColorApply = () => {
        if (/^#[0-9A-F]{6}$/i.test(customColor)) {
            handleColorSelect(customColor);
        }
    };

    return (
        <div className="w-full">
            <Popover
                open={isOpen}
                onOpenChange={(open) => {
                    setIsOpen(open);
                    if (open) setCustomColor(value);
                }}
                modal={true}
            >
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full h-12 justify-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                        <div className="flex items-center gap-2 flex-1">
                            <div
                                className="h-8 w-8 rounded-lg border-2 border-white dark:border-gray-900 shadow-sm flex-shrink-0"
                                style={{ backgroundColor: value }}
                            />
                            <div className="text-left flex-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {selectedColor?.name || 'Custom'}
                                </p>
                                <p className="text-xs font-mono text-gray-500 dark:text-gray-400">{value}</p>
                            </div>
                        </div>
                        <Palette className="h-4 w-4 text-gray-400" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-80 p-0"
                    align="start"
                    sideOffset={5}
                    style={{ zIndex: 9999 }}
                >
                    <div className="p-4 border-b dark:border-gray-700 bg-purple-50 dark:bg-purple-900/20">
                        <h4 className="text-xs font-semibold text-purple-700 dark:text-purple-300 mb-1">
                            Choose a Color
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            Select a color for your template
                        </p>
                    </div>

                    <div className="p-4 space-y-4">
                        <div>
                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-3">
                                Preset Colors
                            </p>
                            <div className="grid grid-cols-10 gap-2">
                                {COLOR_PALETTE.map(color => {
                                    const isSelected = value === color.value;
                                    return (
                                        <button
                                            key={color.value}
                                            type="button"
                                            onPointerDown={(e) => {
                                                e.stopPropagation();
                                            }}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation()
                                                handleColorSelect(color.value);
                                            }}
                                            className={`relative h-10 w-10 rounded-lg border-2 transition-all hover:scale-110 shadow-sm cursor-pointer ${
                                                isSelected
                                                    ? 'border-gray-900 dark:border-white scale-110 shadow-md'
                                                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                                            }`}
                                            style={{ backgroundColor: color.value }}
                                            title={color.name}
                                        >
                                            {isSelected && (
                                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                                    <Check className="h-5 w-5 text-white drop-shadow-md" strokeWidth={3} />
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="pt-3 border-t dark:border-gray-700">
                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-3">
                                Custom Color
                            </p>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <input
                                        type="color"
                                        value={customColor}
                                        onChange={(e) => {
                                            setCustomColor(e.target.value);
                                        }}
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onClick={(e) => e.stopPropagation()}
                                        className="h-10 w-10 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                                    />
                                </div>
                                <input
                                    ref={hexInputRef}
                                    type="text"
                                    value={customColor}
                                    onChange={(e) => {
                                        setCustomColor(e.target.value);
                                    }}
                                    onMouseDown={(e) => {
                                        e.stopPropagation();
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        e.currentTarget.focus();
                                    }}
                                    onFocus={(e) => {
                                        e.stopPropagation();
                                    }}
                                    onKeyDown={(e) => {
                                        e.stopPropagation();
                                    }}
                                    placeholder="#000000"
                                    className="flex h-10 flex-1 rounded-md border border-input bg-transparent px-3 py-1 text-sm font-mono shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                    maxLength={7}
                                    autoComplete="off"
                                />
                                <Button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleCustomColorApply();
                                    }}
                                    size="sm"
                                    disabled={!/^#[0-9A-F]{6}$/i.test(customColor)}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 disabled:opacity-50"
                                >
                                    <Check className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                Enter hex color code (e.g., #FF5733)
                            </p>
                        </div>
                    </div>

                    <div className="p-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                            Selected: {value}
                        </p>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
