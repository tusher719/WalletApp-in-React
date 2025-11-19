// resources/js/components/DateRangePicker/Views/WeeksView.tsx
// VERSION: 1.0 - Weeks Selection View
// LAST UPDATED: 2025-01-17

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    startOfMonth,
    endOfMonth,
    eachWeekOfInterval,
    startOfWeek,
    endOfWeek,
    format,
    addMonths,
    subMonths,
    isSameDay
} from 'date-fns';
import { DateRange } from '../index';

interface WeeksViewProps {
    value: DateRange;
    onChange: (range: DateRange) => void;
}

export default function WeeksView({ value, onChange }: WeeksViewProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    // ✅ Get all weeks in current month
    const weeks = eachWeekOfInterval(
        {
            start: startOfMonth(currentMonth),
            end: endOfMonth(currentMonth)
        },
        { weekStartsOn: 1 } // Monday
    ).map(weekStart => ({
        start: startOfWeek(weekStart, { weekStartsOn: 1 }),
        end: endOfWeek(weekStart, { weekStartsOn: 1 })
    }));

    // ✅ Check if week is selected
    const isWeekSelected = (weekStart: Date, weekEnd: Date) => {
        if (!value.from || !value.to) return false;
        return isSameDay(value.from, weekStart) && isSameDay(value.to, weekEnd);
    };

    // ✅ Select week
    const selectWeek = (weekStart: Date, weekEnd: Date) => {
        onChange({
            from: weekStart,
            to: weekEnd
        });
    };

    return (
        <div className="w-80">
            {/* Month Navigation */}
            <div className="mb-4 flex items-center justify-between">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="h-8 w-8 p-0"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="text-sm font-semibold">
                    {format(currentMonth, 'MMMM yyyy')}
                </span>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="h-8 w-8 p-0"
                    disabled={currentMonth >= new Date()}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>

            {/* Week Headers */}
            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-600 dark:text-gray-400">
                <div>Mo</div>
                <div>Tu</div>
                <div>We</div>
                <div>Th</div>
                <div>Fr</div>
                <div>Sa</div>
                <div>Su</div>
            </div>

            {/* Weeks Grid */}
            <div className="space-y-2">
                {weeks.map((week, index) => {
                    const selected = isWeekSelected(week.start, week.end);

                    return (
                        <button
                            key={index}
                            onClick={() => selectWeek(week.start, week.end)}
                            className={cn(
                                'w-full rounded-lg border p-2 text-left text-sm transition-all',
                                selected
                                    ? 'border-green-600 bg-green-600 text-white shadow-md'
                                    : 'border-gray-200 bg-white hover:border-green-300 hover:bg-green-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-green-950'
                            )}
                        >
                            <div className="flex items-center justify-between">
                                <span className="font-medium">
                                    Week {index + 1}
                                </span>
                                <span className={cn(
                                    'text-xs',
                                    selected ? 'text-green-100' : 'text-gray-500'
                                )}>
                                    {format(week.start, 'MMM d')} - {format(week.end, 'MMM d')}
                                </span>
                            </div>

                            {/* Week dates preview */}
                            <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
                                {Array.from({ length: 7 }).map((_, dayIndex) => {
                                    const date = new Date(week.start);
                                    date.setDate(date.getDate() + dayIndex);

                                    return (
                                        <div
                                            key={dayIndex}
                                            className={cn(
                                                'rounded px-1 py-0.5',
                                                selected
                                                    ? 'bg-green-700 text-white'
                                                    : 'text-gray-600 dark:text-gray-400'
                                            )}
                                        >
                                            {format(date, 'd')}
                                        </div>
                                    );
                                })}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
