// resources/js/pages/wallets/Templates/components/IconPicker.tsx
// VERSION: 1.0 - Icon Picker Component

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import * as Icon from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
    value: string;
    onChange: (icon: string) => void;
}

// Popular icons for templates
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
    'Lock', 'Bell', 'Calendar', 'Clock', 'Timer'
];

export default function IconPicker({ value, onChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    const SelectedIcon = (Icon as any)[value] || Icon.Star;

    const filteredIcons = POPULAR_ICONS.filter(iconName =>
        iconName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 justify-center"
                >
                    <SelectedIcon className="h-5 w-5" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
                <div className="p-3 border-b">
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
                        const IconComponent = (Icon as any)[iconName];
                        const isSelected = value === iconName;
                        return (
                            <button
                                key={iconName}
                                type="button"
                                onClick={() => {
                                    onChange(iconName);
                                    setIsOpen(false);
                                }}
                                className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-md border transition-all hover:bg-gray-100 dark:hover:bg-gray-700",
                                    isSelected
                                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                                        : "border-gray-200 dark:border-gray-700"
                                )}
                                title={iconName}
                            >
                                <IconComponent className={cn(
                                    "h-5 w-5",
                                    isSelected ? "text-green-600 dark:text-green-400" : "text-gray-600 dark:text-gray-400"
                                )} />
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
