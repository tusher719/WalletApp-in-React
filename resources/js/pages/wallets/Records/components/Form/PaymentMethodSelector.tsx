// resources/js/pages/wallets/Records/components/Form/PaymentMethodSelector.tsx
// VERSION: 1.0 - Payment Method Selector Component
// PURPOSE: Dedicated component for payment method selection

import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CreditCard } from 'lucide-react';

interface PaymentMethodSelectorProps {
    value: string;
    onChange: (value: string) => void;
}

const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'card', label: 'Card', icon: '💳' },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' },
    { value: 'mobile_banking', label: 'Mobile Banking', icon: '📱' },
    { value: 'check', label: 'Check', icon: '📝' },
    { value: 'other', label: 'Other', icon: '➕' },
];

export default function PaymentMethodSelector({ value, onChange }: PaymentMethodSelectorProps) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1">
                <CreditCard className="h-3 w-3" />
                Payment Method
            </Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                    {PAYMENT_METHODS.map(method => (
                        <SelectItem key={method.value} value={method.value}>
                            <span className="mr-2">{method.icon}</span>
                            {method.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
