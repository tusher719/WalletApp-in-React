// resources/js/pages/wallets/Templates/components/IconPicker.tsx
// VERSION: 3.0 - Simplified bug-free version

import React, { useState } from 'react';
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

    const SelectedIconComponent = (LucideIcons as any)[value];
    const SelectedIcon = SelectedIconComponent || LucideIcons.Star;

    const filteredIcons = POPULAR_ICONS.filter(iconName =>
        iconName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                    <SelectedIcon className="h-6 w-6" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
                <div className="p-3 border-b dark:border-gray-700">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search icons..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-6 gap-2 p-3 max-h-64 overflow-y-auto">
                    {filteredIcons.map(iconName => {
                        const IconComponent = (LucideIcons as any)[iconName];
                        if (!IconComponent) return null;

                        const isSelected = value === iconName;
                        return (
                            <button
                                key={iconName}
                                type="button"
                                onClick={() => {
                                    onChange(iconName);
                                    setIsOpen(false);
                                }}
                                className={`relative flex h-10 w-10 items-center justify-center rounded-md border transition-all hover:scale-110 ${
                                    isSelected
                                        ? 'border-green-500 bg-green-50 dark:bg-green-900/30 shadow-sm'
                                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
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
                    <div className="p-4 text-center text-sm text-gray-500">
                        No icons found
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}
