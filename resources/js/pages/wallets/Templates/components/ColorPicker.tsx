// resources/js/pages/wallets/Templates/components/ColorPicker.tsx
// VERSION: DEBUG - Full console logging to find the issue

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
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

    console.log('🔵 ColorPicker RENDER:', { value, isOpen, customColor });

    useEffect(() => {
        console.log('🟢 ColorPicker MOUNTED');
        return () => console.log('🔴 ColorPicker UNMOUNTED');
    }, []);

    useEffect(() => {
        console.log('🟡 isOpen changed:', isOpen);
    }, [isOpen]);

    useEffect(() => {
        console.log('🟣 value prop changed:', value);
        setCustomColor(value);
    }, [value]);

    const selectedColor = COLOR_PALETTE.find(c => c.value === value);

    const handleTriggerClick = (e: React.MouseEvent) => {
        console.log('🔷 Color trigger button clicked');
        console.log('  - Event type:', e.type);
        console.log('  - Current isOpen:', isOpen);
        e.preventDefault();
        e.stopPropagation();
        console.log('  - Event prevented and stopped');
    };

    const handleOpenChange = (open: boolean) => {
        console.log('🔶 Color onOpenChange called:', open);
        console.log('  - Previous isOpen:', isOpen);
        setIsOpen(open);
        console.log('  - setIsOpen called with:', open);
    };

    const handleColorSelect = (colorValue: string) => {
        console.log('✅ handleColorSelect called:', colorValue);
        console.log('  - Current value:', value);
        console.log('  - Calling onChange...');
        onChange(colorValue);
        setCustomColor(colorValue);
        console.log('  - onChange called');
        console.log('  - Setting isOpen to false...');
        setTimeout(() => {
            setIsOpen(false);
            console.log('  - Popover closed');
        }, 100);
    };

    const handleColorClick = (e: React.MouseEvent, colorValue: string) => {
        console.log('🔸 Color button clicked:', colorValue);
        console.log('  - Event:', e.type);
        e.preventDefault();
        e.stopPropagation();
        console.log('  - Event prevented and stopped');
        handleColorSelect(colorValue);
    };

    const handleColorMouseDown = (e: React.MouseEvent) => {
        console.log('🔹 Color mouseDown');
        e.preventDefault();
        e.stopPropagation();
        console.log('  - MouseDown prevented and stopped');
    };

    const handleCustomColorApply = () => {
        console.log('🎨 Custom color apply clicked');
        console.log('  - Custom color value:', customColor);
        if (/^#[0-9A-F]{6}$/i.test(customColor)) {
            console.log('  - Valid hex color');
            handleColorSelect(customColor);
        } else {
            console.log('  - Invalid hex color!');
        }
    };

    return (
        <div className="w-full">
            <p className="text-xs text-gray-500 mb-1">
                DEBUG: isOpen={isOpen.toString()}, value={value}
            </p>
            <Popover
                open={isOpen}
                onOpenChange={handleOpenChange}
                modal={false}
            >
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full h-12 justify-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        onClick={handleTriggerClick}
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
                    className="w-80 p-0 z-[100] bg-white dark:bg-gray-800 border-2 border-blue-500" // Blue border for visibility
                    align="start"
                    sideOffset={5}
                    onOpenAutoFocus={(e) => {
                        console.log('📍 Color onOpenAutoFocus called');
                        e.preventDefault();
                    }}
                    onCloseAutoFocus={(e) => {
                        console.log('📍 Color onCloseAutoFocus called');
                        e.preventDefault();
                    }}
                >
                    <div className="p-4 border-b dark:border-gray-700 bg-gradient-to-r from-yellow-100 to-yellow-200 dark:from-yellow-900 dark:to-yellow-800">
                        <h4 className="text-sm font-bold text-red-600 mb-1">
                            COLOR POPOVER IS OPEN!
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            Select a color for your template
                        </p>
                    </div>

                    <div className="p-4 space-y-4 bg-white dark:bg-gray-800">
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
                                            onMouseDown={handleColorMouseDown}
                                            onClick={(e) => handleColorClick(e, color.value)}
                                            className={`relative h-10 w-10 rounded-lg border-2 transition-all hover:scale-110 shadow-sm ${
                                                isSelected
                                                    ? 'border-gray-900 dark:border-white scale-110 shadow-md'
                                                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                                            }`}
                                            style={{ backgroundColor: color.value }}
                                            title={color.name}
                                        >
                                            {isSelected && (
                                                <div className="absolute inset-0 flex items-center justify-center">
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
                                            console.log('🎨 Color input changed:', e.target.value);
                                            setCustomColor(e.target.value);
                                        }}
                                        onClick={(e) => {
                                            console.log('🎨 Color input clicked');
                                            e.stopPropagation();
                                        }}
                                        className="h-10 w-10 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                                    />
                                </div>
                                <Input
                                    type="text"
                                    value={customColor}
                                    onChange={(e) => {
                                        console.log('📝 Hex input changed:', e.target.value);
                                        setCustomColor(e.target.value);
                                    }}
                                    onClick={(e) => {
                                        console.log('📝 Hex input clicked');
                                        e.stopPropagation();
                                    }}
                                    placeholder="#000000"
                                    className="flex-1 h-10 font-mono text-sm"
                                    maxLength={7}
                                    autoFocus={false}
                                />
                                <Button
                                    type="button"
                                    onMouseDown={handleColorMouseDown}
                                    onClick={(e) => {
                                        console.log('✓ Apply button clicked');
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleCustomColorApply();
                                    }}
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 text-white px-4"
                                >
                                    <Check className="h-4 w-4" />
                                </Button>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                Enter hex color code (e.g., #FF5733)
                            </p>
                        </div>
                    </div>
                    <div className="p-2 bg-blue-100 dark:bg-blue-900 border-t border-gray-200">
                        <p className="text-xs text-blue-800 dark:text-blue-200">
                            Current: {customColor}
                        </p>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
