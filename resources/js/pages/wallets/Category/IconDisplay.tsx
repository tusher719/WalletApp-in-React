// resources/js/pages/wallets/Category/IconDisplay.tsx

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
    LucideIcon,
    Luggage,
    Music,
    Palette,
    PawPrint,
    Pizza,
    Plane,
    Plug,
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
    Zap,
} from 'lucide-react';

// Icon mapping object
const iconMap: Record<string, LucideIcon> = {
    Home,
    Wallet,
    ShoppingCart,
    ShoppingBag,
    Coffee,
    Pizza,
    UtensilsCrossed,
    ChefHat,
    Wine,
    Car,
    Bus,
    Bike,
    Train,
    Plane,
    Fuel,
    Heart,
    Stethoscope,
    Dumbbell,
    Gift,
    Smartphone,
    Laptop,
    Tv,
    Wifi,
    Camera,
    Gamepad2,
    Film,
    Music,
    Book,
    GraduationCap,
    Briefcase,
    Building,
    Store,
    CreditCard,
    Banknote,
    TrendingUp,
    Calculator,
    Hotel,
    Luggage,
    Lightbulb,
    Plug,
    Zap,
    Wrench,
    PawPrint,
    Baby,
    Church,
    Palette,
    Sparkles,
    Tag,
    AlertCircle,
    Trash,
};

interface IconDisplayProps {
    iconName?: string;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

export default function IconDisplay({ iconName, className = '', size = 'md' }: IconDisplayProps) {
    if (!iconName) {
        return <span className={`text-neutral-400 ${className}`}>—</span>;
    }

    const IconComponent = iconMap[iconName];

    if (!IconComponent) {
        return <span className={`text-neutral-400 ${className}`}>{iconName}</span>;
    }

    const sizeClass = {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6',
    }[size];

    return <IconComponent className={`${sizeClass} ${className}`} />;
}
