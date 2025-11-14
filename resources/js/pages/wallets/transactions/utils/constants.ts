// resources/js/pages/wallets/transactions/utils/constants.ts

import {
    Wallet,
    ShoppingCart,
    Home,
    Car,
    GraduationCap,
    Heart,
    Plane,
    Coffee,
    Gift,
    Smartphone,
    Monitor,
    Book,
} from 'lucide-react';

export const TRANSACTION_ICONS = {
    wallet: Wallet,
    shopping: ShoppingCart,
    home: Home,
    car: Car,
    education: GraduationCap,
    health: Heart,
    travel: Plane,
    food: Coffee,
    gift: Gift,
    phone: Smartphone,
    tech: Monitor,
    learning: Book,
};

export const TRANSACTION_COLORS = {
    blue: '#3b82f6',
    green: '#10b981',
    red: '#ef4444',
    yellow: '#f59e0b',
    purple: '#8b5cf6',
    pink: '#ec4899',
    indigo: '#6366f1',
    teal: '#14b8a6',
    orange: '#f97316',
    cyan: '#06b6d4',
};

export const DATE_FILTERS = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'tomorrow', label: 'Tomorrow' },
    { value: 'this_week', label: 'This Week' },
    { value: 'last_week', label: 'Last Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'this_year', label: 'This Year' },
    { value: 'last_year', label: 'Last Year' },
];

export const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash' },
    { value: 'bkash', label: 'bKash' },
    { value: 'nagad', label: 'Nagad' },
    { value: 'rocket', label: 'Rocket' },
    { value: 'bank', label: 'Bank' },
    { value: 'other', label: 'Other' },
];
