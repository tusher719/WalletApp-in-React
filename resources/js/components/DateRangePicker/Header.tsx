// resources/js/components/DateRangePicker/Header.tsx
// VERSION: 1.0 - Header with Date Display & Navigation
// LAST UPDATED: 2025-01-17

import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { DateRange, DateRangeMode } from './index';

interface HeaderProps {
    dateRange: DateRange;
    mode: DateRangeMode;
    onNavigate: (direction: 'prev' | 'next') => void;
}

export default function DateRangeHeader({ dateRange, mode, onNavigate }: HeaderProps) {
    // ✅ Format display based on mode
    const getDisplayText = () => {
        if (dateRange.from && dateRange.to) {
            const fromDate = format(dateRange.from, 'MMM d, yyyy');
            const toDate = format(dateRange.to, 'MMM d, yyyy');
            return `${fromDate} - ${toDate}`;
        }

        // Default text based on mode
        switch (mode) {
            case 'weeks':
                return 'Select a week';
            case 'months':
                return 'Select a month';
            case 'years':
                return 'Select a year';
            default:
                return 'Select date range';
        }
    };

    return (
        <div className="flex items-center justify-between border-b bg-gray-50 p-3 dark:bg-gray-900">
            <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('prev')}
                className="h-8 w-8 p-0"
            >
                <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex-1 text-center">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {getDisplayText()}
                </span>
            </div>

            <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('next')}
                className="h-8 w-8 p-0"
            >
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    );
}
