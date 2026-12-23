// resources/js/pages/wallets/Records/components/Display/PaymentMethodBadge.tsx
// VERSION: 1.0 - Payment Method Display Badge
// PURPOSE: Consistent payment method display across app

import React from 'react';
import { CreditCard, Banknote, Building2, Smartphone, FileCheck, MoreHorizontal } from 'lucide-react';

interface PaymentMethodBadgeProps {
    method: string;
    size?: 'sm' | 'md' | 'lg';
}

const PAYMENT_METHOD_CONFIG: Record<string, { icon: React.ElementType; label: string; color: string }> = {
    cash: { icon: Banknote, label: 'Cash', color: 'text-emerald-600 dark:text-emerald-400' },
    card: { icon: CreditCard, label: 'Card', color: 'text-emerald-700 dark:text-emerald-300' },
    bank_transfer: { icon: Building2, label: 'Bank Transfer', color: 'text-teal-600 dark:text-teal-400' },
    mobile_banking: { icon: Smartphone, label: 'Mobile Banking', color: 'text-teal-700 dark:text-teal-300' },
    check: { icon: FileCheck, label: 'Check', color: 'text-amber-600 dark:text-amber-400' },
    other: { icon: MoreHorizontal, label: 'Other', color: 'text-neutral-600 dark:text-neutral-400' },
};

export default function PaymentMethodBadge({ method, size = 'sm' }: PaymentMethodBadgeProps) {
    if (!method) return null;

    const config = PAYMENT_METHOD_CONFIG[method] || PAYMENT_METHOD_CONFIG.other;
    const Icon = config.icon;

    const sizeClasses = {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
    };

    const iconSizes = {
        sm: 'h-3 w-3',
        md: 'h-4 w-4',
        lg: 'h-5 w-5',
    };

    return (
        <div className={`flex items-center gap-1 ${sizeClasses[size]} ${config.color} dark:opacity-80`}>
            <Icon className={iconSizes[size]} />
            <span className="capitalize">{config.label}</span>
        </div>
    );
}
