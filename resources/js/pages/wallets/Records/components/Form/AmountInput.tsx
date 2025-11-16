// resources/js/pages/wallets/Records/Components/Form/AmountInput.tsx
// VERSION: 1.0 - Enhanced Amount Input with Formatting
// LAST UPDATED: 2025-01-16
// PURPOSE: Beautiful amount input with Bangladeshi currency formatting

import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface AmountInputProps {
    value: string | number;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
    required?: boolean;
    error?: string;
    className?: string;
    disabled?: boolean;
}

export default function AmountInput({
    value,
    onChange,
    label = 'Amount',
    placeholder = '0.00',
    required = false,
    error,
    className,
    disabled = false
}: AmountInputProps) {
    const [displayValue, setDisplayValue] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    // Format number with commas for display
    const formatNumber = (num: string): string => {
        if (!num || num === '') return '';
        
        // Remove non-numeric characters except decimal point
        const cleanNum = num.replace(/[^\d.]/g, '');
        
        // Split by decimal
        const parts = cleanNum.split('.');
        
        // Format integer part with commas (Bangladeshi style)
        const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        
        // Return formatted number
        return parts.length > 1 ? `${intPart}.${parts[1].slice(0, 2)}` : intPart;
    };

    // Update display value when prop value changes
    useEffect(() => {
        if (!isFocused) {
            setDisplayValue(value ? formatNumber(value.toString()) : '');
        }
    }, [value, isFocused]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;
        
        // Remove commas for actual value
        const rawValue = inputValue.replace(/,/g, '');
        
        // Validate: only numbers and one decimal point
        if (rawValue === '' || /^\d*\.?\d{0,2}$/.test(rawValue)) {
            setDisplayValue(inputValue);
            onChange(rawValue);
        }
    };

    const handleFocus = () => {
        setIsFocused(true);
        // Remove formatting on focus for easier editing
        const rawValue = displayValue.replace(/,/g, '');
        setDisplayValue(rawValue);
    };

    const handleBlur = () => {
        setIsFocused(false);
        // Re-apply formatting on blur
        if (displayValue) {
            setDisplayValue(formatNumber(displayValue));
        }
    };

    return (
        <div className={cn('space-y-1.5', className)}>
            {label && (
                <Label htmlFor="amount" className="text-xs">
                    {label} {required && <span className="text-red-500">*</span>}
                </Label>
            )}
            
            <div className="relative">
                {/* Currency Symbol */}
                <span className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-sm font-semibold text-gray-500">
                    ৳
                </span>
                
                {/* Input Field */}
                <Input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    required={required}
                    disabled={disabled}
                    value={displayValue}
                    onChange={handleChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    className={cn(
                        'h-12 pl-8 pr-4 text-right text-xl font-bold transition-all',
                        'focus:ring-2 focus:ring-offset-0',
                        error && 'border-red-500 focus:ring-red-500',
                        'dark:bg-gray-900/50'
                    )}
                />
                
                {/* Animated Border Effect */}
                {isFocused && !error && (
                    <div className="pointer-events-none absolute inset-0 rounded-lg border-2 border-blue-500 opacity-50 animate-pulse" />
                )}
            </div>
            
            {/* Error Message */}
            {error && (
                <p className="text-xs text-red-500 animate-in fade-in slide-in-from-top-1">
                    {error}
                </p>
            )}
            
            {/* Helper Text */}
            {!error && displayValue && !isFocused && (
                <p className="text-xs text-gray-500">
                    Formatted: ৳{formatNumber(displayValue)}
                </p>
            )}
        </div>
    );
}