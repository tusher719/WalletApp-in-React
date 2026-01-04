// resources/js/pages/wallets/Templates/components/IconPicker.tsx
// VERSION: 10.0 - Modern Minimal Glass UI with Dark Mode

import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Search, ChevronDown } from 'lucide-react';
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
        <Popover open={isOpen} onOpenChange={setIsOpen} modal={true}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className="w-full h-11 px-3 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl flex items-center justify-between hover:border-zinc-300 dark:hover:border-zinc-600 hover:bg-white dark:hover:bg-zinc-800 transition-all duration-200 group"
                >
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-50 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center shadow-sm border border-zinc-200/50 dark:border-zinc-600/50">
                            <SelectedIcon className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                        </div>
                        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{value}</span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors" />
                </button>
            </PopoverTrigger>

            <PopoverContent
                className="w-72 p-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-zinc-200/60 dark:border-zinc-700/60 shadow-2xl shadow-zinc-900/10 dark:shadow-black/30 rounded-2xl overflow-hidden"
                align="start"
                sideOffset={8}
                style={{ zIndex: 9999 }}
            >
                {/* Search */}
                <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search icons..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="w-full h-9 pl-9 pr-3 text-sm bg-zinc-50/80 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 rounded-xl text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/10 focus:border-zinc-300 dark:focus:border-zinc-600 transition-all"
                            autoFocus
                        />
                    </div>
                </div>

                {/* Icons Grid */}
                <div className="p-2 max-h-56 overflow-y-auto">
                    {filteredIcons.length > 0 ? (
                        <div className="grid grid-cols-7 gap-1">
                            {filteredIcons.map(iconName => {
                                const IconComponent = (LucideIcons as any)[iconName];
                                if (!IconComponent) return null;
                                const isSelected = value === iconName;

                                return (
                                    <button
                                        key={iconName}
                                        type="button"
                                        onClick={() => handleIconSelect(iconName)}
                                        className={`relative w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 ${
                                            isSelected
                                                ? 'bg-zinc-900 dark:bg-zinc-100 shadow-lg shadow-zinc-900/20 dark:shadow-zinc-100/20 scale-110'
                                                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:scale-105 active:scale-95'
                                        }`}
                                        title={iconName}
                                    >
                                        <IconComponent className={`h-4 w-4 ${
                                            isSelected ? 'text-white dark:text-zinc-900' : 'text-zinc-600 dark:text-zinc-400'
                                        }`} />
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-8 text-center">
                            <p className="text-sm text-zinc-400 dark:text-zinc-500">No icons found</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-3 py-2 bg-zinc-50/80 dark:bg-zinc-800/50 border-t border-zinc-100 dark:border-zinc-800">
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500 text-center">{filteredIcons.length} icons</p>
                </div>
            </PopoverContent>
        </Popover>
    );
}
