// resources/js/components/DateRangePicker/Views/CustomRangeView.tsx
// VERSION: 1.0 - Custom Range with Calendar
// LAST UPDATED: 2025-01-17

import React from 'react';
import { Calendar } from '@/components/ui/calendar';
import { DateRange } from '../index';

interface CustomRangeViewProps {
    value: DateRange;
    onChange: (range: DateRange) => void;
}

export default function CustomRangeView({ value, onChange }: CustomRangeViewProps) {
    const handleSelect = (range: any) => {
        if (range) {
            onChange({
                from: range.from,
                to: range.to
            });
        }
    };

    return (
        <div className="flex justify-center">
            <Calendar
                mode="range"
                selected={value}
                onSelect={handleSelect}
                numberOfMonths={1}
                disabled={(date) => date > new Date()}
                initialFocus
                className="rounded-md border"
                classNames={{
                    day_selected: 'bg-green-600 text-white hover:bg-green-700 focus:bg-green-700',
                    day_today: 'bg-transparent text-green-700 font-bold ring-2 ring-green-600',
                    day_range_middle: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-100'
                }}
            />
        </div>
    );
}
