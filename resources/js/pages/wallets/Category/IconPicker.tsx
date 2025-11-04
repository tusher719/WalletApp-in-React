// resources/js/pages/wallets/Category/IconPicker.tsx

import {
    AlertCircle,
    Baby,
    Banknote,
    Bike,
    Book,
    Briefcase,
    Building,
    Bus,
    Calculator,
    Camera,
    Car,
    ChefHat,
    Church,
    Coffee,
    CreditCard,
    Dumbbell,
    Film,
    Fuel,
    Gamepad2,
    Gift,
    GraduationCap,
    Heart,
    Home,
    Hotel,
    Laptop,
    Lightbulb,
    Luggage,
    Music,
    Palette,
    PawPrint,
    Plane,
    Pizza,
    Plug,
    Plus,
    ShoppingBag,
    ShoppingCart,
    Smartphone,
    Sparkles,
    Stethoscope,
    Store,
    Tag,
    Train,
    Trash,
    TrendingUp,
    Tv,
    UtensilsCrossed,
    Wallet,
    Wifi,
    Wine,
    Wrench,
    X,
    Zap,
} from 'lucide-react';
import { useState } from 'react';

// Icon list with names
const iconList = [
    { name: 'Home', icon: Home, category: 'general' },
    { name: 'Wallet', icon: Wallet, category: 'finance' },
    { name: 'ShoppingCart', icon: ShoppingCart, category: 'shopping' },
    { name: 'ShoppingBag', icon: ShoppingBag, category: 'shopping' },
    { name: 'Coffee', icon: Coffee, category: 'food' },
    { name: 'Pizza', icon: Pizza, category: 'food' },
    { name: 'UtensilsCrossed', icon: UtensilsCrossed, category: 'food' },
    { name: 'ChefHat', icon: ChefHat, category: 'food' },
    { name: 'Wine', icon: Wine, category: 'food' },
    { name: 'Car', icon: Car, category: 'transport' },
    { name: 'Bus', icon: Bus, category: 'transport' },
    { name: 'Bike', icon: Bike, category: 'transport' },
    { name: 'Train', icon: Train, category: 'transport' },
    { name: 'Plane', icon: Plane, category: 'transport' },
    { name: 'Fuel', icon: Fuel, category: 'transport' },
    { name: 'Heart', icon: Heart, category: 'health' },
    { name: 'Stethoscope', icon: Stethoscope, category: 'health' },
    { name: 'Dumbbell', icon: Dumbbell, category: 'health' },
    { name: 'Gift', icon: Gift, category: 'general' },
    { name: 'Smartphone', icon: Smartphone, category: 'tech' },
    { name: 'Laptop', icon: Laptop, category: 'tech' },
    { name: 'Tv', icon: Tv, category: 'tech' },
    { name: 'Wifi', icon: Wifi, category: 'tech' },
    { name: 'Camera', icon: Camera, category: 'tech' },
    { name: 'Gamepad2', icon: Gamepad2, category: 'entertainment' },
    { name: 'Film', icon: Film, category: 'entertainment' },
    { name: 'Music', icon: Music, category: 'entertainment' },
    { name: 'Book', icon: Book, category: 'education' },
    { name: 'GraduationCap', icon: GraduationCap, category: 'education' },
    { name: 'Briefcase', icon: Briefcase, category: 'work' },
    { name: 'Building', icon: Building, category: 'work' },
    { name: 'Store', icon: Store, category: 'work' },
    { name: 'CreditCard', icon: CreditCard, category: 'finance' },
    { name: 'Banknote', icon: Banknote, category: 'finance' },
    { name: 'TrendingUp', icon: TrendingUp, category: 'finance' },
    { name: 'Calculator', icon: Calculator, category: 'finance' },
    { name: 'Hotel', icon: Hotel, category: 'travel' },
    { name: 'Luggage', icon: Luggage, category: 'travel' },
    { name: 'Lightbulb', icon: Lightbulb, category: 'utilities' },
    { name: 'Plug', icon: Plug, category: 'utilities' },
    { name: 'Zap', icon: Zap, category: 'utilities' },
    { name: 'Wrench', icon: Wrench, category: 'utilities' },
    { name: 'PawPrint', icon: PawPrint, category: 'pets' },
    { name: 'Baby', icon: Baby, category: 'family' },
    { name: 'Church', icon: Church, category: 'general' },
    { name: 'Palette', icon: Palette, category: 'general' },
    { name: 'Sparkles', icon: Sparkles, category: 'general' },
    { name: 'Tag', icon: Tag, category: 'general' },
    { name: 'AlertCircle', icon: AlertCircle, category: 'general' },
    { name: 'Trash', icon: Trash, category: 'general' },
];

interface IconPickerProps {
    selectedIcon: string;
    onSelectIcon: (iconName: string) => void;
}

export default function IconPicker({ selectedIcon, onSelectIcon }: IconPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        { value: 'all', label: 'All' },
        { value: 'general', label: 'General' },
        { value: 'finance', label: 'Finance' },
        { value: 'food', label: 'Food' },
        { value: 'transport', label: 'Transport' },
        { value: 'health', label: 'Health' },
        { value: 'tech', label: 'Technology' },
        { value: 'entertainment', label: 'Entertainment' },
        { value: 'education', label: 'Education' },
        { value: 'work', label: 'Work' },
        { value: 'travel', label: 'Travel' },
        { value: 'utilities', label: 'Utilities' },
    ];

    const filteredIcons = iconList.filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const getIconComponent = (iconName: string) => {
        const iconItem = iconList.find((item) => item.name === iconName);
        return iconItem ? iconItem.icon : null;
    };

    const SelectedIcon = selectedIcon ? getIconComponent(selectedIcon) : null;

    return (
        <div className="relative">
            <label className="mb-2 block text-sm font-medium text-neutral-900 dark:text-white">
                Category Icon
            </label>

            {/* Selected Icon Display */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors hover:border-blue-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-neutral-600 dark:bg-neutral-700 dark:hover:border-blue-400"
            >
                <div className="flex items-center gap-2">
                    {SelectedIcon ? (
                        <>
                            <SelectedIcon className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                            <span className="text-neutral-900 dark:text-white">{selectedIcon}</span>
                        </>
                    ) : (
                        <span className="text-neutral-500 dark:text-neutral-400">Select an icon</span>
                    )}
                </div>
                {isOpen ? (
                    <X className="h-4 w-4 text-neutral-500" />
                ) : (
                    <Plus className="h-4 w-4 text-neutral-500" />
                )}
            </button>

            {/* Icon Picker Dropdown */}
            {isOpen && (
                <div className="absolute z-50 mt-2 w-full rounded-lg border border-neutral-200 bg-white shadow-xl dark:border-neutral-700 dark:bg-neutral-800">
                    <div className="p-3">
                        {/* Search Input */}
                        <input
                            type="text"
                            placeholder="Search icons..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="mb-3 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-neutral-600 dark:bg-neutral-700 dark:text-white"
                        />

                        {/* Category Filter */}
                        <div className="mb-3 flex gap-1 overflow-x-auto pb-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat.value}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat.value)}
                                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                                        selectedCategory === cat.value
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>

                        {/* Icon Grid */}
                        <div className="max-h-64 overflow-y-auto">
                            <div className="grid grid-cols-6 gap-2">
                                {filteredIcons.map((item) => {
                                    const IconComponent = item.icon;
                                    const isSelected = selectedIcon === item.name;
                                    return (
                                        <button
                                            key={item.name}
                                            type="button"
                                            onClick={() => {
                                                onSelectIcon(item.name);
                                                setIsOpen(false);
                                            }}
                                            className={`flex flex-col items-center justify-center rounded-lg p-2 transition-all ${
                                                isSelected
                                                    ? 'bg-blue-600 text-white'
                                                    : 'hover:bg-neutral-100 dark:hover:bg-neutral-700'
                                            }`}
                                            title={item.name}
                                        >
                                            <IconComponent className="h-5 w-5" />
                                            <span className="mt-1 text-[10px]">{item.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {filteredIcons.length === 0 && (
                            <div className="py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                                No icons found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
