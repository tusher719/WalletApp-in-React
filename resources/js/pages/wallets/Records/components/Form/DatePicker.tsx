// resources/js/pages/wallets/Records/Components/Form/DatePicker.tsx
// VERSION: 6.0 - PURE SHADCN CALENDAR (NO CUSTOM STYLING)
// LAST UPDATED: 2025-01-16
// PURPOSE: Simple date picker using shadcn calendar component directly

import React from 'react';
import { format, subDays, isAfter, isBefore, isSameDay } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DatePickerProps {
    value: Date | undefined;
    onChange: (date: Date | undefined) => void;
    label?: string;
    placeholder?: string;
    required?: boolean;
    error?: string;
    className?: string;
    disabled?: boolean;
    minDate?: Date;
    maxDate?: Date;
    allowFutureDates?: boolean;
}

const QUICK_SELECT = [
    { label: 'Today', days: 0, icon: '📅' },
    { label: 'Yesterday', days: -1, icon: '⏮️' },
    { label: '7 days ago', days: -7, icon: '📆' },
    { label: '30 days ago', days: -30, icon: '🗓️' },
];

export default function DatePicker({
    value,
    onChange,
    label = 'Transaction Date',
    placeholder = 'Select date',
    required = false,
    error,
    className,
    disabled = false,
    minDate = new Date('1900-01-01'),
    maxDate = new Date(),
    allowFutureDates = false,
}: DatePickerProps) {
    const [isOpen, setIsOpen] = React.useState(false);

    // ✅ Calculate effective max date
    const effectiveMaxDate = allowFutureDates ? maxDate : new Date();

    // ✅ Handle quick date selection
    const handleQuickDate = (days: number) => {
        const selectedDate = subDays(new Date(), Math.abs(days));
        
        if (isBefore(selectedDate, minDate) || isAfter(selectedDate, effectiveMaxDate)) {
            return;
        }
        
        onChange(selectedDate);
    };

    // ✅ Handle date selection from calendar
    const handleDateSelect = (selectedDate: Date | undefined) => {
        if (!selectedDate) return;
        
        if (isAfter(selectedDate, effectiveMaxDate) || isBefore(selectedDate, minDate)) {
            return;
        }
        
        onChange(selectedDate);
        setIsOpen(false);
    };

    // ✅ Check if date should be disabled
    const isDateDisabled = (date: Date) => {
        return isAfter(date, effectiveMaxDate) || isBefore(date, minDate);
    };

    return (
        <div className={cn('space-y-1.5', className)}>
            {label && (
                <Label className="text-xs font-medium">
                    {label} {required && <span className="text-red-500">*</span>}
                </Label>
            )}
            
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={disabled}
                        className={cn(
                            'h-12 w-full justify-start text-left font-normal',
                            !value && 'text-muted-foreground',
                            error && 'border-red-500'
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {value ? (
                            <div className="flex flex-col">
                                <span className="font-semibold">
                                    {format(value, 'MMMM dd, yyyy')}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {format(value, 'EEEE')}
                                </span>
                            </div>
                        ) : (
                            <span>{placeholder}</span>
                        )}
                    </Button>
                </PopoverTrigger>
                
                <PopoverContent className="w-auto p-0" align="start">
                    <div className="space-y-3 p-3">
                        {/* ✅ Quick Select Buttons */}
                        <div className="space-y-2">
                            <div className="text-xs font-semibold text-muted-foreground">
                                Quick Select
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {QUICK_SELECT.map((option) => {
                                    const targetDate = subDays(new Date(), Math.abs(option.days));
                                    const isDisabled = isAfter(targetDate, effectiveMaxDate) || isBefore(targetDate, minDate);
                                    const isSelected = value && isSameDay(value, targetDate);
                                    
                                    return (
                                        <Button
                                            key={option.label}
                                            type="button"
                                            variant={isSelected ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => handleQuickDate(option.days)}
                                            disabled={isDisabled}
                                            className="h-9 text-xs font-medium"
                                        >
                                            <span className="mr-1.5">{option.icon}</span>
                                            {option.label}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="border-t pt-3">
                            {/* ✅ Shadcn Calendar Component - No customization */}
                            <Calendar
                                mode="single"
                                selected={value}
                                onSelect={handleDateSelect}
                                disabled={isDateDisabled}
                                fromDate={minDate}
                                toDate={effectiveMaxDate}
                                initialFocus
                            />
                        </div>

                        {/* ✅ Warning Footer */}
                        {!allowFutureDates && (
                            <div className="border-t pt-3 text-center">
                                <p className="text-xs text-muted-foreground">
                                    ⚠️ Future dates are not allowed
                                </p>
                            </div>
                        )}
                    </div>
                </PopoverContent>
            </Popover>
            
            {/* ✅ Error Message */}
            {error && (
                <p className="text-xs text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}