// resources/js/pages/wallets/Records/components/Form/FormField.tsx
// VERSION: 1.0 - Reusable Form Field Component
// PURPOSE: DRY principle - Single field component for all form inputs

import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LucideIcon } from 'lucide-react';

interface Option {
    value: string | number;
    label: string;
    icon?: string;
}

interface FormFieldProps {
    label: string;
    id?: string;
    type?: 'text' | 'number' | 'time' | 'date' | 'textarea' | 'select';
    value: string | number;
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    icon?: LucideIcon;
    className?: string;
    options?: Option[];
    min?: number;
    max?: number;
    step?: string;
    rows?: number;
    prefix?: string;
    suffix?: string;
    error?: string;
    helpText?: string;
}

export default function FormField({
    label,
    id,
    type = 'text',
    value,
    onChange,
    placeholder,
    required = false,
    icon: Icon,
    className = '',
    options = [],
    min,
    max,
    step,
    rows = 3,
    prefix,
    suffix,
    error,
    helpText
}: FormFieldProps) {
    const labelText = required ? `${label} *` : label;

    const renderInput = () => {
        switch (type) {
            case 'select':
                return (
                    <Select value={value?.toString()} onValueChange={onChange}>
                        <SelectTrigger className="h-10">
                            <SelectValue placeholder={placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map(opt => (
                                <SelectItem key={opt.value} value={opt.value.toString()}>
                                    {opt.icon && <span className="mr-2">{opt.icon}</span>}
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                );

            case 'textarea':
                return (
                    <Textarea
                        id={id}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder}
                        rows={rows}
                        className={`resize-none ${className}`}
                    />
                );

            case 'number':
            case 'time':
            case 'text':
            default:
                return (
                    <div className="relative">
                        {prefix && (
                            <span className="absolute left-3 top-2.5 text-sm text-gray-500">
                                {prefix}
                            </span>
                        )}
                        <Input
                            id={id}
                            type={type}
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            placeholder={placeholder}
                            min={min}
                            max={max}
                            step={step}
                            required={required}
                            className={`h-10 ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-8' : ''} ${className}`}
                        />
                        {suffix && (
                            <span className="absolute right-3 top-2.5 text-sm text-gray-500">
                                {suffix}
                            </span>
                        )}
                    </div>
                );
        }
    };

    return (
        <div className="space-y-1.5">
            <Label htmlFor={id} className="text-xs flex items-center gap-1">
                {Icon && <Icon className="h-3 w-3" />}
                {labelText}
            </Label>
            {renderInput()}
            {error && (
                <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
            )}
            {helpText && !error && (
                <p className="text-[10px] text-gray-500 dark:text-gray-400">{helpText}</p>
            )}
        </div>
    );
}
