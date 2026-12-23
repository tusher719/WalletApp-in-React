import { formatRange, preferences, startOfWeek } from '@/lib/preferences';
import React, { useState, useEffect } from 'react';
import { Popover, Button, Badge } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import dayjs from 'dayjs';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

export type DateRangeMode = 'date' | 'week' | 'month' | 'year';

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
    showRecordCount?: boolean;
    recordCount?: number;
    /** Without dates show everything ("All dates") instead of this month. The choice comes back as empty strings. */
    allowAll?: boolean;
}

const STORAGE_KEY = 'date_picker_range';

export default function DateRangePicker({
    value,
    onChange,
    className,
    placeholder = 'Select date range',
    showRecordCount = false,
    recordCount = 0,
    allowAll = false,
}: DateRangePickerProps) {
    const [opened, setOpened] = useState(false);

    // Initial value setup
    const [range, setRange] = useState<[string | null, string | null]>(() => {
        if (value?.from && value?.to) {
            return [
                dayjs(value.from).format('YYYY-MM-DD'),
                dayjs(value.to).format('YYYY-MM-DD'),
            ];
        }
        if (allowAll) return [null, null];
        return [
            dayjs().startOf('month').format('YYYY-MM-DD'),
            dayjs().endOf('month').format('YYYY-MM-DD'),
        ];
    });

    useEffect(() => {
        if (value?.from && value?.to) {
            setRange([
                dayjs(value.from).format('YYYY-MM-DD'),
                dayjs(value.to).format('YYYY-MM-DD'),
            ]);
        } else if (allowAll) {
            setRange([null, null]);
        }
    }, [value?.from, value?.to, allowAll]);

    const handleApply = (fromVal: string | null, toVal: string | null, presetName?: string) => {
        if (!fromVal) return;
        const finalTo = toVal || fromVal;
        setRange([fromVal, finalTo]);

        const fromDate = dayjs(fromVal).toDate();
        const toDate = dayjs(finalTo).toDate();

        const out: DateRangeOutput = {
            from: fromDate,
            to: toDate,
            start_date: fromVal,
            end_date: finalTo,
            preset: presetName,
        };

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
        } catch {
            // ignore
        }

        onChange?.(out);
    };

    const handlePreset = (type: 'today' | 'yesterday' | 'this_week' | 'this_month' | 'last_month' | 'this_year') => {
        let from = dayjs();
        let to = dayjs();

        switch (type) {
            case 'today':
                from = dayjs().startOf('day');
                to = dayjs().endOf('day');
                break;
            case 'yesterday':
                from = dayjs().subtract(1, 'day').startOf('day');
                to = dayjs().subtract(1, 'day').endOf('day');
                break;
            case 'this_week':
                from = startOfWeek();
                to = from.add(6, 'day');
                break;
            case 'this_month':
                from = dayjs().startOf('month');
                to = dayjs().endOf('month');
                break;
            case 'last_month':
                from = dayjs().subtract(1, 'month').startOf('month');
                to = dayjs().subtract(1, 'month').endOf('month');
                break;
            case 'this_year':
                from = dayjs().startOf('year');
                to = dayjs().endOf('year');
                break;
        }

        handleApply(from.format('YYYY-MM-DD'), to.format('YYYY-MM-DD'), type);
        setOpened(false);
    };

    const handleAll = () => {
        setRange([null, null]);
        setOpened(false);
        onChange?.({ from: undefined, to: undefined, start_date: '', end_date: '', preset: 'all' });
    };

    const navigateStep = (direction: 'prev' | 'next') => {
        if (!range[0] || !range[1]) return;
        const currentFrom = dayjs(range[0]);
        const currentTo = dayjs(range[1]);

        // Months differ in length, so whole months move by months and not by days.
        if (currentFrom.date() === 1 && currentTo.isSame(currentTo.endOf('month'), 'day')) {
            const months = (currentTo.diff(currentFrom.startOf('month'), 'month') + 1) * (direction === 'next' ? 1 : -1);
            handleApply(currentFrom.add(months, 'month').format('YYYY-MM-DD'), currentTo.startOf('month').add(months, 'month').endOf('month').format('YYYY-MM-DD'));
            return;
        }

        const diffDays = currentTo.diff(currentFrom, 'day') + 1;

        const newFrom = direction === 'next'
            ? currentFrom.add(diffDays, 'day')
            : currentFrom.subtract(diffDays, 'day');
        const newTo = direction === 'next'
            ? currentTo.add(diffDays, 'day')
            : currentTo.subtract(diffDays, 'day');

        handleApply(newFrom.format('YYYY-MM-DD'), newTo.format('YYYY-MM-DD'));
    };

    const displayText = range[0] && range[1]
        ? formatRange(range[0], range[1])
        : allowAll ? 'All dates' : placeholder;

    return (
        <div className={`flex items-center gap-1.5 ${className || ''}`}>
            <Button
                variant="default"
                size="sm"
                radius="md"
                p="xs"
                onClick={() => navigateStep('prev')}
                title="Previous Period"
                disabled={!range[0]}
            >
                <ChevronLeft className="h-4 w-4" />
            </Button>

            <Popover opened={opened} onChange={setOpened} position="bottom-start" shadow="md" radius="md">
                <Popover.Target>
                    <button
                        type="button"
                        onClick={() => setOpened((o) => !o)}
                        className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition-all hover:border-emerald-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                    >
                        <Calendar className="h-4 w-4 text-primary" />
                        <span>{displayText}</span>
                        {showRecordCount && (
                            <Badge size="xs" variant="light" color="emerald">
                                {recordCount} records
                            </Badge>
                        )}
                        <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
                    </button>
                </Popover.Target>

                <Popover.Dropdown p="sm" className="max-w-[95vw] sm:max-w-none overflow-x-auto">
                    <div className="flex flex-col sm:flex-row items-start gap-3">
                        {/* Preset Quick Links */}
                        <div className="flex flex-row flex-wrap sm:flex-col gap-1 w-full sm:w-28 border-b sm:border-b-0 sm:border-r border-neutral-200 dark:border-neutral-700 pb-2 sm:pb-0 sm:pr-3">
                            <span className="w-full text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5">Presets</span>
                            {allowAll && <Button variant="subtle" size="compact-xs" justify="start" onClick={handleAll} className="text-xs">
                                All Dates
                            </Button>}
                            <Button variant="subtle" size="compact-xs" justify="start" onClick={() => handlePreset('today')} className="text-xs">
                                Today
                            </Button>
                            <Button variant="subtle" size="compact-xs" justify="start" onClick={() => handlePreset('yesterday')} className="text-xs">
                                Yesterday
                            </Button>
                            <Button variant="subtle" size="compact-xs" justify="start" onClick={() => handlePreset('this_week')} className="text-xs">
                                This Week
                            </Button>
                            <Button variant="subtle" size="compact-xs" justify="start" onClick={() => handlePreset('this_month')} className="text-xs">
                                This Month
                            </Button>
                            <Button variant="subtle" size="compact-xs" justify="start" onClick={() => handlePreset('last_month')} className="text-xs">
                                Last Month
                            </Button>
                            <Button variant="subtle" size="compact-xs" justify="start" onClick={() => handlePreset('this_year')} className="text-xs">
                                This Year
                            </Button>
                        </div>

                        <div className="w-full sm:w-auto">
                            <DatePicker
                                type="range"
                                firstDayOfWeek={preferences().week_start}
                                value={range}
                                onChange={(val: [string | null, string | null]) => {
                                    setRange(val);
                                    if (val[0] && val[1]) {
                                        handleApply(val[0], val[1]);
                                        setOpened(false);
                                    }
                                }}
                                maxDate={dayjs().add(2, 'year').format('YYYY-MM-DD')}
                            />
                        </div>
                    </div>
                </Popover.Dropdown>
            </Popover>

            <Button
                variant="default"
                size="sm"
                radius="md"
                p="xs"
                onClick={() => navigateStep('next')}
                title="Next Period"
                disabled={!range[0]}
            >
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    );
}
