// resources/js/pages/wallets/Templates/components/IconPicker.tsx
// VERSION: DEBUG - Full console logging to find the issue

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Search, Sparkles } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

interface Props {
    value: string;
    onChange: (icon: string) => void;
}

const POPULAR_ICONS = [
    'DollarSign', 'TrendingUp', 'TrendingDown', 'Wallet', 'CreditCard',
    'Home', 'Car', 'ShoppingBag', 'Coffee', 'Utensils',
    'Zap', 'Wifi', 'Smartphone', 'Laptop', 'Tv',
    'Droplet', 'Flame', 'Heart', 'Star', 'Award',
    'Gift', 'Music', 'Film', 'Camera', 'Briefcase',
    'Book', 'GraduationCap', 'Plane', 'MapPin', 'Globe',
    'ShoppingCart', 'Package', 'Truck', 'Bus', 'Train',
    'Bike', 'Pizza', 'Beer', 'IceCream', 'Candy',
    'Shirt', 'Watch', 'Glasses', 'Umbrella', 'Key',
    'Lock', 'Bell', 'Calendar', 'Clock', 'Timer',
    'Banknote', 'Coins', 'PiggyBank', 'Receipt', 'Calculator',
    'Store', 'Gem', 'Crown', 'Fuel', 'Ship'
];

export default function IconPicker({ value, onChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    console.log('🔵 IconPicker RENDER:', { value, isOpen });

    useEffect(() => {
        console.log('🟢 IconPicker MOUNTED');
        return () => console.log('🔴 IconPicker UNMOUNTED');
    }, []);

    useEffect(() => {
        console.log('🟡 isOpen changed:', isOpen);
    }, [isOpen]);

    useEffect(() => {
        console.log('🟣 value prop changed:', value);
    }, [value]);

    const SelectedIconComponent = (LucideIcons as any)[value];
    const SelectedIcon = SelectedIconComponent || LucideIcons.Star;

    const filteredIcons = POPULAR_ICONS.filter(iconName =>
        iconName.toLowerCase().includes(search.toLowerCase())
    );

    const handleTriggerClick = (e: React.MouseEvent) => {
        console.log('🔷 Trigger button clicked');
        console.log('  - Event type:', e.type);
        console.log('  - Current isOpen:', isOpen);
        e.preventDefault();
        e.stopPropagation();
        console.log('  - Event prevented and stopped');
    };

    const handleOpenChange = (open: boolean) => {
        console.log('🔶 onOpenChange called:', open);
        console.log('  - Previous isOpen:', isOpen);
        setIsOpen(open);
        console.log('  - setIsOpen called with:', open);
    };

    const handleIconSelect = (iconName: string) => {
        console.log('✅ handleIconSelect called:', iconName);
        console.log('  - Current value:', value);
        console.log('  - Calling onChange...');
        onChange(iconName);
        console.log('  - onChange called');
        console.log('  - Setting isOpen to false...');
        setTimeout(() => {
            setIsOpen(false);
            setSearch('');
            console.log('  - Popover closed and search cleared');
        }, 100);
    };

    const handleIconClick = (e: React.MouseEvent, iconName: string) => {
        console.log('🔸 Icon button clicked:', iconName);
        console.log('  - Event:', e.type);
        e.preventDefault();
        e.stopPropagation();
        console.log('  - Event prevented and stopped');
        handleIconSelect(iconName);
    };

    const handleIconMouseDown = (e: React.MouseEvent) => {
        console.log('🔹 Icon mouseDown');
        e.preventDefault();
        e.stopPropagation();
        console.log('  - MouseDown prevented and stopped');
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
                        className="w-full h-12 justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        onClick={handleTriggerClick}
                    >
                        <SelectedIcon className="h-6 w-6" />
                        <span className="ml-2 text-xs">Click to open</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-80 p-0 z-[100] bg-white dark:bg-gray-800 border-2 border-red-500" // Red border for visibility
                    align="start"
                    sideOffset={5}
                    onOpenAutoFocus={(e) => {
                        console.log('📍 onOpenAutoFocus called');
                        e.preventDefault();
                    }}
                    onCloseAutoFocus={(e) => {
                        console.log('📍 onCloseAutoFocus called');
                        e.preventDefault();
                    }}
                >
                    <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-yellow-100 dark:bg-yellow-900">
                        <p className="text-xs font-bold text-red-600">POPOVER IS OPEN!</p>
                        <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Search icons..."
                                value={search}
                                onChange={(e) => {
                                    console.log('🔍 Search changed:', e.target.value);
                                    setSearch(e.target.value);
                                }}
                                onClick={(e) => {
                                    console.log('🔍 Search input clicked');
                                    e.stopPropagation();
                                }}
                                className="pl-10"
                                autoFocus={false}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-6 gap-2 p-3 max-h-64 overflow-y-auto bg-white dark:bg-gray-800">
                        {filteredIcons.map(iconName => {
                            const IconComponent = (LucideIcons as any)[iconName];
                            if (!IconComponent) return null;

                            const isSelected = value === iconName;
                            return (
                                <button
                                    key={iconName}
                                    type="button"
                                    onMouseDown={handleIconMouseDown}
                                    onClick={(e) => handleIconClick(e, iconName)}
                                    className={`relative flex h-10 w-10 items-center justify-center rounded-md border-2 transition-all hover:scale-110 ${
                                        isSelected
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/30 shadow-sm'
                                            : 'border-gray-400 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                                    title={iconName}
                                >
                                    <IconComponent className={`h-5 w-5 ${
                                        isSelected ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'
                                    }`} />
                                    {isSelected && (
                                        <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-green-500 animate-pulse" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    {filteredIcons.length === 0 && (
                        <div className="p-4 text-center text-sm text-gray-500 bg-white dark:bg-gray-800">
                            No icons found
                        </div>
                    )}
                    <div className="p-2 bg-blue-100 dark:bg-blue-900 border-t border-gray-200">
                        <p className="text-xs text-blue-800 dark:text-blue-200">
                            Filtered: {filteredIcons.length} icons
                        </p>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
