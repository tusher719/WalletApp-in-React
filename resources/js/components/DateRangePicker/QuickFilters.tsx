// resources/js/components/DateRangePicker/QuickFilters.tsx
// VERSION: 1.0 - Quick Filter Preset Buttons
// LAST UPDATED: 2025-01-17

import React from 'react';
import { Button } from '@/components/ui/button';
import { DateRange } from './index';
import {
    startOfToday,
    endOfToday,
    startOfWeek,
    endOfWeek,
    startOfMonth,
    endOfMonth,
    startOfYear,
    endOfYear,
    subDays,
    subMonths
} from 'date-fns';

interface QuickFiltersProps {
    onSelectRange: (range: DateRange, preset: string) => void;
}

interface PresetFilter {
    label: string;
    value: string;
    getRange: () => DateRange;
}

export default function QuickFilters({ onSelectRange }: QuickFiltersProps) {
    const today = new Date();

    const presets: PresetFilter[] = [
        {
            label: 'Today',
            value: 'today',
            getRange: () => ({
                from: startOfToday(),
                to: endOfToday()
            })
        },
        {
            label: 'This week',
            value: 'week',
            getRange: () => ({
                from: startOfWeek(today, { weekStartsOn: 1 }),
                to: endOfWeek(today, { weekStartsOn: 1 })
            })
        },
        {
            label: 'This month',
            value: 'month',
            getRange: () => ({
                from: startOfMonth(today),
                to: endOfMonth(today)
            })
        },
        {
            label: 'This year',
            value: 'year',
            getRange: () => ({
                from: startOfYear(today),
                to: endOfYear(today)
            })
        },
        {
            label: '7 days',
            value: '7days',
            getRange: () => ({
                from: subDays(today, 6),
                to: today
            })
        },
        {
            label: '30 days',
            value: '30days',
            getRange: () => ({
                from: subDays(today, 29),
                to: today
            })
        },
        {
            label: '90 days',
            value: '90days',
            getRange: () => ({
                from: subDays(today, 89),
                to: today
            })
        },
        {
            label: '12 months',
            value: '12months',
            getRange: () => ({
                from: subMonths(startOfMonth(today), 11),
                to: endOfMonth(today)
            })
        },
        {
            label: 'All',
            value: 'all',
            getRange: () => ({
                from: new Date('2020-01-01'),
                to: today
            })
        }
    ];

    return (
        <div className="border-b bg-gray-50 p-3 dark:bg-gray-900">
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-5">
                {presets.map((preset) => (
                    <Button
                        key={preset.value}
                        variant="outline"
                        size="sm"
                        onClick={() => onSelectRange(preset.getRange(), preset.value)}
                        className="h-8 text-xs font-medium hover:border-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950 dark:hover:text-green-400"
                    >
                        {preset.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}
