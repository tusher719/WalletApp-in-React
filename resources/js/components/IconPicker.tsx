import React, { useMemo, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { ChevronDown, Search, Sparkles } from 'lucide-react';
import { Modal, TextInput, Tabs, Button, Badge, ActionIcon, ScrollArea } from '@mantine/core';

export interface IconPickerProps {
    selectedIcon?: string;
    onSelectIcon?: (icon: string) => void;
    value?: string;
    onChange?: (icon: string) => void;
    label?: string;
    error?: string;
    compact?: boolean;
}

const CATEGORIES: Record<string, string[]> = {
    Popular: [
        'Wallet', 'DollarSign', 'CreditCard', 'PiggyBank', 'Banknote', 'Coins', 'Receipt',
        'TrendingUp', 'TrendingDown', 'ShoppingCart', 'ShoppingBag', 'Home', 'Car', 'Coffee',
        'Utensils', 'Smartphone', 'Gift', 'Heart', 'Star', 'Briefcase', 'Zap', 'Award',
    ],
    Finance: [
        'Wallet', 'DollarSign', 'Euro', 'Pound', 'Bitcoin', 'CreditCard', 'PiggyBank', 'Banknote',
        'Coins', 'Receipt', 'Calculator', 'TrendingUp', 'TrendingDown', 'PieChart', 'BarChart',
        'Activity', 'Target', 'Landmark', 'Scale', 'Building', 'Building2', 'Vault',
    ],
    Shopping: [
        'ShoppingCart', 'ShoppingBag', 'ShoppingBasket', 'Package', 'Box', 'Boxes', 'Gift',
        'Tag', 'Tags', 'Percent', 'BadgePercent', 'BadgeDollarSign', 'Ticket', 'Store', 'Storefront',
    ],
    Food: [
        'Coffee', 'Pizza', 'Apple', 'Soup', 'Utensils', 'UtensilsCrossed', 'Cookie', 'Cake',
        'IceCream', 'Wine', 'Beer', 'Sandwich', 'Salad', 'CookingPot', 'Milk', 'Egg',
    ],
    Transport: [
        'Car', 'CarFront', 'Bike', 'Bus', 'Train', 'Plane', 'Ship', 'Fuel', 'MapPin',
        'Navigation', 'Compass', 'Route', 'Anchor', 'Truck',
    ],
    Tech: [
        'Laptop', 'Monitor', 'Smartphone', 'Tablet', 'Watch', 'Headphones', 'Cpu', 'HardDrive',
        'Server', 'Database', 'Cloud', 'Wifi', 'Battery', 'Power', 'Zap', 'Cable',
    ],
    Life: [
        'Home', 'Heart', 'Smile', 'Sun', 'Moon', 'Music', 'Camera', 'Book', 'Film',
        'GraduationCap', 'Plane', 'Luggage', 'Shirt', 'Sparkles', 'Dumbbell', 'Gamepad',
    ],
};

const ALL_ICONS: string[] = Array.from(
    new Set(Object.values(CATEGORIES).flat())
);

export default function IconPicker({
    compact = false,
    selectedIcon,
    onSelectIcon,
    value,
    onChange,
    label = 'Icon',
    error,
}: IconPickerProps) {
    const currentIcon = value || selectedIcon || 'Wallet';
    const setIcon = onChange || onSelectIcon || (() => {});

    const [opened, setOpened] = useState(false);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<string | null>('Popular');

    const filteredIcons = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (query) {
            return ALL_ICONS.filter((icon) => icon.toLowerCase().includes(query));
        }
        if (activeTab === 'All') {
            return ALL_ICONS;
        }
        return CATEGORIES[activeTab || 'Popular'] || ALL_ICONS;
    }, [search, activeTab]);

    const CurrentIconComponent = ((LucideIcons as any)[currentIcon] || LucideIcons.Wallet) as React.ElementType;

    const handleSelect = (iconName: string) => {
        setIcon(iconName);
        setOpened(false);
        setSearch('');
    };

    return (
        <div>
            {label && (
                <label className="mb-1 block text-xs font-medium text-neutral-900 dark:text-white">
                    {label}
                </label>
            )}

            <button
                type="button"
                onClick={() => setOpened(true)}
                aria-label={compact ? `Change icon, selected ${currentIcon}` : undefined}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg border border-neutral-300 bg-white transition-all hover:border-emerald-500 hover:shadow-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 ${compact ? 'h-10 px-3' : 'p-2.5'}`}
            >
                {compact ? (
                    <>
                        <span className="flex min-w-0 items-center gap-2">
                            <CurrentIconComponent className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span className="truncate text-sm font-medium">{currentIcon}</span>
                        </span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-neutral-500" />
                    </>
                ) : <>
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                        <CurrentIconComponent className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Selected Icon</p>
                        <p className="text-sm font-semibold text-neutral-900 dark:text-white">{currentIcon}</p>
                    </div>
                </div>
                <Badge variant="light" color="emerald" size="sm">
                    Change
                </Badge>
                </>}
            </button>

            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}

            <Modal
                opened={opened}
                onClose={() => setOpened(false)}
                title={
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-emerald-500" />
                        <span className="font-semibold text-neutral-900 dark:text-white">Select an Icon</span>
                    </div>
                }
                size="lg"
                radius="md"
            >
                <div className="space-y-4">
                    <TextInput
                        placeholder="Search icons (e.g. wallet, cart, coffee)..."
                        leftSection={<Search className="h-4 w-4 text-neutral-400" />}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        size="sm"
                        radius="md"
                        autoFocus
                    />

                    {!search && (
                        <Tabs value={activeTab} onChange={setActiveTab} variant="pills" radius="md">
                            <Tabs.List className="flex-wrap gap-1">
                                <Tabs.Tab value="Popular">Popular</Tabs.Tab>
                                <Tabs.Tab value="Finance">Finance</Tabs.Tab>
                                <Tabs.Tab value="Shopping">Shopping</Tabs.Tab>
                                <Tabs.Tab value="Food">Food</Tabs.Tab>
                                <Tabs.Tab value="Transport">Transport</Tabs.Tab>
                                <Tabs.Tab value="Tech">Tech</Tabs.Tab>
                                <Tabs.Tab value="Life">Life</Tabs.Tab>
                                <Tabs.Tab value="All">All ({ALL_ICONS.length})</Tabs.Tab>
                            </Tabs.List>
                        </Tabs>
                    )}

                    <ScrollArea h={300} offsetScrollbars>
                        <div className="grid grid-cols-6 gap-2 p-1 sm:grid-cols-8">
                            {filteredIcons.map((iconName) => {
                                const IconComp = ((LucideIcons as any)[iconName] || LucideIcons.HelpCircle) as React.ElementType;
                                const isSelected = iconName === currentIcon;

                                return (
                                    <button
                                        key={iconName}
                                        type="button"
                                        onClick={() => handleSelect(iconName)}
                                        title={iconName}
                                        className={`flex flex-col items-center justify-center gap-1.5 rounded-lg p-2.5 transition-all ${
                                            isSelected
                                                ? 'bg-emerald-500 text-white shadow-md'
                                                : 'text-neutral-700 hover:bg-neutral-100 hover:text-emerald-600 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-emerald-400'
                                        }`}
                                    >
                                        <IconComp className="h-5 w-5" />
                                        <span className="max-w-[48px] truncate text-[10px]">{iconName}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </ScrollArea>
                </div>
            </Modal>
        </div>
    );
}
