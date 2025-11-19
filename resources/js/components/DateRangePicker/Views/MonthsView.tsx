// resources/js/components/DateRangePicker/Views/MonthsView.tsx
// VERSION: 1.0 - Months Selection Grid (3x4)
// LAST UPDATED: 2025-01-17

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    startOfMonth,
    endOfMonth,
    startOfYear,
    addYears,
    subYears,
    isSameMonth
} from 'date-fns';
import { DateRange } from '../index';

interface MonthsViewProps {
    value: DateRange;
    onChange: (range: DateRange) => void;
}

const months = [
    'Jan', 'Feb', 'Mar',
    'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep',
    'Oct', 'Nov', 'Dec'
];

export default function MonthsView({ value, onChange }: MonthsViewProps) {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const today = new Date();

    // ✅ Check if month is selected
    const isMonthSelected = (monthIndex: number) => {
        if (!value.from || !value.to) return false;
        const monthDate = new Date(currentYear, monthIndex, 1);
        return isSameMonth(value.from, monthDate);
    };

    // ✅ Check if month is current
    const isCurrentMonth = (monthIndex: number) => {
        return today.getFullYear() === currentYear && today.getMonth() === monthIndex;
    };

    // ✅ Check if month is disabled (future)
    const isMonthDisabled = (monthIndex: number) => {
        const monthDate = new Date(currentYear, monthIndex, 1);
        return monthDate > today;
    };

    // ✅ Select month
    const selectMonth = (monthIndex: number) => {
        if (isMonthDisabled(monthIndex)) return;

        const monthStart = startOfMonth(new Date(currentYear, monthIndex, 1));
        const monthEnd = endOfMonth(new Date(currentYear, monthIndex, 1));

        onChange({
            from: monthStart,
            to: monthEnd
        });
    };

    return (
        <div className="w-80">
            {/* Year Navigation */}
            <div className="mb-4 flex items-center justify-between">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentYear(currentYear - 1)}
                    className="h-8 w-8 p-0"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="text-lg font-bold">
                    {currentYear}
                </span>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentYear(currentYear + 1)}
                    className="h-8 w-8 p-0"
                    disabled={currentYear >= today.getFullYear()}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>

            {/* Months Grid - 3x4 */}
            <div className="grid grid-cols-3 gap-3">
                {months.map((month, index) => {
                    const selected = isMonthSelected(index);
                    const current = isCurrentMonth(index);
                    const disabled = isMonthDisabled(index);

                    return (
                        <button
                            key={month}
                            onClick={() => selectMonth(index)}
                            disabled={disabled}
                            className={cn(
                                'rounded-lg px-4 py-3 text-sm font-medium transition-all',
                                selected
                                    ? 'bg-green-600 text-white shadow-md ring-2 ring-green-600 ring-offset-2'
                                    : current
                                    ? 'border-2 border-green-600 bg-white text-green-700 dark:bg-gray-900 dark:text-green-400'
                                    : disabled
                                    ? 'cursor-not-allowed bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600'
                                    : 'border border-gray-200 bg-white text-gray-900 hover:border-green-300 hover:bg-green-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-green-950'
                            )}
                        >
                            {month}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
