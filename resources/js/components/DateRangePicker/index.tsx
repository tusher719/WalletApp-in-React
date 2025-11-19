// resources/js/components/DateRangePicker/index.tsx
// VERSION: 1.0 - Main DateRangePicker Component
// LAST UPDATED: 2025-01-17

import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import DateRangeHeader from './Header';
import ModeTabs from './ModeTabs';
import QuickFilters from './QuickFilters';
import CustomRangeView from './Views/CustomRangeView';
import WeeksView from './Views/WeeksView';
import MonthsView from './Views/MonthsView';
import YearsView from './Views/YearsView';

export type DateRangeMode = 'custom' | 'weeks' | 'months' | 'years';

export interface DateRange {
    from: Date | undefined;
    to: Date | undefined;
}

export interface DateRangeOutput {
    from: Date | undefined;
    to: Date | undefined;
    start_date: string;
    end_date: string;
    preset?: string;
}

interface DateRangePickerProps {
    value?: DateRange;
    onChange?: (range: DateRangeOutput) => void;
    className?: string;
    placeholder?: string;
}

export default function DateRangePicker({
    value,
    onChange,
    className,
    placeholder = 'Select date range'
}: DateRangePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [mode, setMode] = useState<DateRangeMode>('custom');
    const [dateRange, setDateRange] = useState<DateRange>({
        from: value?.from,
        to: value?.to
    });

    // ✅ Handle date range change
    const handleRangeChange = (range: DateRange, preset?: string) => {
        setDateRange(range);

        if (onChange && range.from && range.to) {
            const output: DateRangeOutput = {
                from: range.from,
                to: range.to,
                start_date: format(range.from, 'yyyy-MM-dd'),
                end_date: format(range.to, 'yyyy-MM-dd'),
                preset
            };
            onChange(output);
        }
    };

    // ✅ Handle apply button
    const handleApply = () => {
        if (dateRange.from && dateRange.to && onChange) {
            const output: DateRangeOutput = {
                from: dateRange.from,
                to: dateRange.to,
                start_date: format(dateRange.from, 'yyyy-MM-dd'),
                end_date: format(dateRange.to, 'yyyy-MM-dd')
            };
            onChange(output);
        }
        setIsOpen(false);
    };

    // ✅ Handle cancel
    const handleCancel = () => {
        setDateRange({
            from: value?.from,
            to: value?.to
        });
        setIsOpen(false);
    };

    // ✅ Format display text
    const getDisplayText = () => {
        if (dateRange.from && dateRange.to) {
            return `${format(dateRange.from, 'MMM d, yyyy')} - ${format(dateRange.to, 'MMM d, yyyy')}`;
        }
        return placeholder;
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        'justify-start text-left font-normal',
                        !dateRange.from && 'text-muted-foreground',
                        className
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {getDisplayText()}
                </Button>
            </PopoverTrigger>

            <PopoverContent
                className="w-auto p-0"
                align="start"
                side="bottom"
                sideOffset={8}
            >
                <div className="flex flex-col">
                    {/* Header with Navigation */}
                    <DateRangeHeader
                        dateRange={dateRange}
                        mode={mode}
                        onNavigate={(direction) => {
                            // Handle navigation based on mode
                            console.log('Navigate:', direction);
                        }}
                    />

                    {/* Mode Tabs */}
                    <ModeTabs activeMode={mode} onModeChange={setMode} />

                    {/* Quick Filters */}
                    <QuickFilters
                        onSelectRange={(range, preset) => {
                            handleRangeChange(range, preset);
                        }}
                    />

                    {/* Views based on mode */}
                    <div className="p-4">
                        {mode === 'custom' && (
                            <CustomRangeView
                                value={dateRange}
                                onChange={setDateRange}
                            />
                        )}
                        {mode === 'weeks' && (
                            <WeeksView
                                value={dateRange}
                                onChange={setDateRange}
                            />
                        )}
                        {mode === 'months' && (
                            <MonthsView
                                value={dateRange}
                                onChange={setDateRange}
                            />
                        )}
                        {mode === 'years' && (
                            <YearsView
                                value={dateRange}
                                onChange={setDateRange}
                            />
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-2 border-t p-3">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleCancel}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleApply}
                            disabled={!dateRange.from || !dateRange.to}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
