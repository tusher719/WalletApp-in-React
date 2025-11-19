// resources/js/components/DateRangePicker/Views/YearsView.tsx
// VERSION: 1.0 - Years Selection Grid (3x3 Decade)
// LAST UPDATED: 2025-01-17

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { startOfYear, endOfYear } from 'date-fns';
import { DateRange } from '../index';

interface YearsViewProps {
    value: DateRange;
    onChange: (range: DateRange) => void;
}

export default function YearsView({ value, onChange }: YearsViewProps) {
    const currentYear = new Date().getFullYear();
    const [decadeStart, setDecadeStart] = useState(Math.floor(currentYear / 10) * 10);

    // ✅ Generate 9 years (3x3 grid) for the decade
    const years = Array.from({ length: 9 }, (_, i) => decadeStart + i);

    // ✅ Check if year is selected
    const isYearSelected = (year: number) => {
        if (!value.from || !value.to) return false;
        return value.from.getFullYear() === year;
    };

    // ✅ Check if year is current
    const isCurrentYear = (year: number) => {
        return year === currentYear;
    };

    // ✅ Check if year is disabled (future)
    const isYearDisabled = (year: number) => {
        return year > currentYear;
    };

    // ✅ Select year
    const selectYear = (year: number) => {
        if (isYearDisabled(year)) return;

        const yearStart = startOfYear(new Date(year, 0, 1));
        const yearEnd = endOfYear(new Date(year, 11, 31));

        onChange({
            from: yearStart,
            to: yearEnd
        });
    };

    // ✅ Navigate decade
    const prevDecade = () => {
        setDecadeStart(decadeStart - 10);
    };

    const nextDecade = () => {
        if (decadeStart + 10 <= Math.floor(currentYear / 10) * 10) {
            setDecadeStart(decadeStart + 10);
        }
    };

    return (
        <div className="w-80">
            {/* Decade Navigation */}
            <div className="mb-4 flex items-center justify-between">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={prevDecade}
                    className="h-8 w-8 p-0"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="text-lg font-bold">
                    {decadeStart} – {decadeStart + 9}
                </span>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={nextDecade}
                    className="h-8 w-8 p-0"
                    disabled={decadeStart + 10 > Math.floor(currentYear / 10) * 10}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>

            {/* Years Grid - 3x3 */}
            <div className="grid grid-cols-3 gap-3">
                {years.map((year) => {
                    const selected = isYearSelected(year);
                    const current = isCurrentYear(year);
                    const disabled = isYearDisabled(year);

                    return (
                        <button
                            key={year}
                            onClick={() => selectYear(year)}
                            disabled={disabled}
                            className={cn(
                                'rounded-lg px-4 py-4 text-base font-semibold transition-all',
                                selected
                                    ? 'bg-green-600 text-white shadow-md ring-2 ring-green-600 ring-offset-2'
                                    : current
                                    ? 'border-2 border-green-600 bg-white text-green-700 dark:bg-gray-900 dark:text-green-400'
                                    : disabled
                                    ? 'cursor-not-allowed bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600'
                                    : 'border border-gray-200 bg-white text-gray-900 hover:border-green-300 hover:bg-green-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-green-950'
                            )}
                        >
                            {year}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
