// resources/js/pages/wallets/Templates/components/IconPicker.tsx
// VERSION: FINAL - Simple search fix

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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

    const SelectedIconComponent = (LucideIcons as any)[value];
    const SelectedIcon = SelectedIconComponent || LucideIcons.Star;

    const filteredIcons = POPULAR_ICONS.filter(iconName =>
        iconName.toLowerCase().includes(search.toLowerCase())
    );

    const handleIconSelect = (iconName: string) => {
        onChange(iconName);
        setIsOpen(false);
        setSearch('');
    };

    return (
        <div className="w-full">
            <Popover
                open={isOpen}
                onOpenChange={setIsOpen}
                modal={true}
            >
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full h-12 justify-start gap-2 hover:bg-gray-50 dark:hover:bg-gray-800"
                        tabIndex={-1}
                    >
                        <SelectedIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {value}
                        </span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-80 p-0"
                    align="start"
                    sideOffset={5}
                    style={{ zIndex: 9999 }}
                >
                    <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                            Select an Icon
                        </p>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Search icons..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.stopPropagation()}
                                className="flex h-9 w-full rounded-md border border-input bg-white dark:bg-gray-800 px-3 py-1 pl-10 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                tabIndex={0}
                                autoFocus
                            />
                        </div>
                    </div>

                    <div
                        className="grid grid-cols-6 gap-2 p-3 max-h-64 overflow-y-auto"
                        style={{
                            touchAction: 'pan-y',
                            overscrollBehavior: 'contain'
                        }}
                    >
                        {filteredIcons.map(iconName => {
                            const IconComponent = (LucideIcons as any)[iconName];
                            if (!IconComponent) return null;

                            const isSelected = value === iconName;
                            return (
                                <button
                                    key={iconName}
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleIconSelect(iconName);
                                    }}
                                    className={`relative flex h-10 w-10 items-center justify-center rounded-md border-2 transition-all hover:scale-110 cursor-pointer ${
                                        isSelected
                                            ? 'border-green-500 bg-green-50 dark:bg-green-900/30 shadow-sm'
                                            : 'border-gray-200 dark:border-gray-600 hover:border-green-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }`}
                                    title={iconName}
                                >
                                    <IconComponent className={`h-5 w-5 pointer-events-none ${
                                        isSelected ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'
                                    }`} />
                                    {isSelected && (
                                        <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-green-500 animate-pulse pointer-events-none" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {filteredIcons.length === 0 && (
                        <div className="p-8 text-center">
                            <p className="text-sm text-gray-500 dark:text-gray-400">No icons found</p>
                        </div>
                    )}

                    <div className="p-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                            {filteredIcons.length} icons available
                        </p>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
