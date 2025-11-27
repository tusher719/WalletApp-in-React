/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: DateRangePicker/index.tsx
Version: v4.3.1
Last Updated: 2025-01-17

✅ Fixed: Return statement outside function error
✅ Added: Complete handleInputNavigation function
========================================
*/

import React, { useState, useRef, useEffect } from 'react';
import { DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import localeData from 'dayjs/plugin/localeData';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { cn } from '@/lib/utils';
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

// Extend dayjs with all plugins
dayjs.extend(weekday);
dayjs.extend(localeData);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(customParseFormat);

// Configure Saturday as week start
dayjs.Ls.en.weekStart = 6;

const { RangePicker } = DatePicker;

// Types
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
}

const MODE_STORAGE_KEY = 'date_picker_mode';
const RANGE_STORAGE_KEY = 'date_picker_range';

// Mode Tabs
const modes: { value: DateRangeMode; label: string }[] = [
    { value: 'date', label: 'Custom range' },
    { value: 'week', label: 'Weeks' },
    { value: 'month', label: 'Months' },
    { value: 'year', label: 'Years' },
];

export default function DateRangePicker({
    value,
    onChange,
    className,
    placeholder = 'Select date range',
    showRecordCount = false,
    recordCount = 0,
}: DateRangePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [currentViewDate, setCurrentViewDate] = useState(dayjs());

    const [mode, setMode] = useState<DateRangeMode>(() => {
        try {
            const saved = localStorage.getItem(MODE_STORAGE_KEY);
            return (saved as DateRangeMode) || 'date';
        } catch {
            return 'date';
        }
    });

    const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(() => {
        if (value?.from && value?.to) {
            return [dayjs(value.from), dayjs(value.to)];
        }

        try {
            const saved = localStorage.getItem(RANGE_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.from && parsed.to) {
                    return [dayjs(parsed.from), dayjs(parsed.to)];
                }
            }
        } catch (error) {
            console.error('Failed to parse saved date range:', error);
        }

        return null;
    });

    const [activePreset, setActivePreset] = useState<string | null>(() => {
        try {
            const saved = localStorage.getItem(RANGE_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                return parsed.preset || null;
            }
        } catch (error) {
            return null;
        }
        return null;
    });

    const handleModeChange = (newMode: DateRangeMode) => {
        setMode(newMode);
        setActivePreset(null);
        try {
            localStorage.setItem(MODE_STORAGE_KEY, newMode);
        } catch (e) {
            console.error('Failed to save mode:', e);
        }
        setDateRange(null);

        if (onChange) {
            onChange({
                from: undefined,
                to: undefined,
                start_date: '',
                end_date: '',
            });
        }
    };

    const getPresetRanges = (): Record<string, [Dayjs, Dayjs]> => {
        const today = dayjs();
        const currentWeekStart = today.day() >= 6 ? today.day(6) : today.day(-1);
        const currentWeekEnd = currentWeekStart.add(6, 'day');
        const previousWeekStart = currentWeekStart.subtract(7, 'day');
        const previousWeekEnd = previousWeekStart.add(6, 'day');

        return {
            'Today': [today.startOf('day'), today.endOf('day')],
            'Yesterday': [
                today.subtract(1, 'day').startOf('day'),
                today.subtract(1, 'day').endOf('day'),
            ],
            'This Week': [currentWeekStart.startOf('day'), currentWeekEnd.endOf('day')],
            'Previous Week': [previousWeekStart.startOf('day'), previousWeekEnd.endOf('day')],
            'This Month': [today.startOf('month'), today.endOf('month')],
            'Previous Month': [
                today.subtract(1, 'month').startOf('month'),
                today.subtract(1, 'month').endOf('month'),
            ],
            'This Year': [today.startOf('year'), today.endOf('year')],
            'Last 7 Days': [today.subtract(6, 'day').startOf('day'), today.endOf('day')],
            'Last 30 Days': [today.subtract(29, 'day').startOf('day'), today.endOf('day')],
            'Last 90 Days': [today.subtract(89, 'day').startOf('day'), today.endOf('day')],
            'Last 12 Months': [
                today.subtract(11, 'month').startOf('month'),
                today.endOf('month'),
            ],
            'All Time': [dayjs('2020-01-01'), today.endOf('day')],
        };
    };

    const handlePresetClick = (presetLabel: string) => {
        const presetRange = getPresetRanges()[presetLabel];
        if (!presetRange) return;

        setDateRange(presetRange);
        setActivePreset(presetLabel);

        try {
            const storageData = {
                from: presetRange[0].toISOString(),
                to: presetRange[1].toISOString(),
                preset: presetLabel,
            };
            localStorage.setItem(RANGE_STORAGE_KEY, JSON.stringify(storageData));
        } catch (e) {
            console.error('Failed to save range:', e);
        }

        if (onChange) {
            const output: DateRangeOutput = {
                from: presetRange[0].toDate(),
                to: presetRange[1].toDate(),
                start_date: presetRange[0].format('YYYY-MM-DD'),
                end_date: presetRange[1].format('YYYY-MM-DD'),
                preset: presetLabel,
            };
            onChange(output);
        }

        setIsOpen(false);
    };

    const handleDateChange = (
        dates: [Dayjs | null, Dayjs | null] | null,
        dateStrings: [string, string]
    ) => {
        setDateRange(dates);
        setActivePreset(null);

        if (dates && dates[0] && dates[1]) {
            try {
                const storageData = {
                    from: dates[0].toISOString(),
                    to: dates[1].toISOString(),
                };
                localStorage.setItem(RANGE_STORAGE_KEY, JSON.stringify(storageData));
            } catch (e) {
                console.error('Failed to save range:', e);
            }

            if (onChange) {
                const output: DateRangeOutput = {
                    from: dates[0].toDate(),
                    to: dates[1].toDate(),
                    start_date: dates[0].format('YYYY-MM-DD'),
                    end_date: dates[1].format('YYYY-MM-DD'),
                };
                onChange(output);
            }
        } else {
            if (onChange) {
                onChange({
                    from: undefined,
                    to: undefined,
                    start_date: '',
                    end_date: '',
                });
            }
        }
    };

    const disabledDate = (current: Dayjs) => {
        return current && current.isAfter(dayjs(), 'day');
    };

    // Check if next navigation is disabled
    const isNextDisabled = () => {
        if (!dateRange || !dateRange[1]) return true;
        return dateRange[1].isAfter(dayjs().subtract(1, 'day'), 'day');
    };

    // Check if current date range matches a preset
    const checkIfMatchesPreset = (start: Dayjs, end: Dayjs): string | null => {
        const presets = getPresetRanges();
        for (const [label, [presetStart, presetEnd]] of Object.entries(presets)) {
            if (start.isSame(presetStart, 'day') && end.isSame(presetEnd, 'day')) {
                return label;
            }
        }
        return null;
    };

    // Handle input-level navigation (prev/next arrows)
    const handleInputNavigation = (direction: 'prev' | 'next') => {
        if (!dateRange || !dateRange[0]) return;

        let newStart: Dayjs;
        let newEnd: Dayjs;
        let checkForPreset = false;

        if (mode === 'date' && activePreset) {
            // Navigate based on active preset
            const presetRanges = getPresetRanges();
            const currentPreset = presetRanges[activePreset];
            if (!currentPreset) return;

            const diff = currentPreset[1].diff(currentPreset[0], 'day');
            if (direction === 'prev') {
                newStart = dateRange[0].subtract(diff + 1, 'day');
                newEnd = dateRange[1].subtract(diff + 1, 'day');
            } else {
                newStart = dateRange[0].add(diff + 1, 'day');
                newEnd = dateRange[1].add(diff + 1, 'day');
            }
            checkForPreset = true;
        } else if (mode === 'week') {
            // Navigate by week
            if (direction === 'prev') {
                newStart = dateRange[0].subtract(1, 'week');
                newEnd = dateRange[1].subtract(1, 'week');
            } else {
                newStart = dateRange[0].add(1, 'week');
                newEnd = dateRange[1].add(1, 'week');
            }
        } else if (mode === 'month') {
            // Navigate by month
            if (direction === 'prev') {
                newStart = dateRange[0].subtract(1, 'month').startOf('month');
                newEnd = dateRange[0].subtract(1, 'month').endOf('month');
            } else {
                newStart = dateRange[0].add(1, 'month').startOf('month');
                newEnd = dateRange[0].add(1, 'month').endOf('month');
            }
            checkForPreset = true;
        } else if (mode === 'year') {
            // Navigate by year
            if (direction === 'prev') {
                newStart = dateRange[0].subtract(1, 'year').startOf('year');
                newEnd = dateRange[0].subtract(1, 'year').endOf('year');
            } else {
                newStart = dateRange[0].add(1, 'year').startOf('year');
                newEnd = dateRange[0].add(1, 'year').endOf('year');
            }
            checkForPreset = true;
        } else {
            // Custom date range - navigate by range length
            const diff = dateRange[1].diff(dateRange[0], 'day');
            if (direction === 'prev') {
                newStart = dateRange[0].subtract(diff + 1, 'day');
                newEnd = dateRange[1].subtract(diff + 1, 'day');
            } else {
                newStart = dateRange[0].add(diff + 1, 'day');
                newEnd = dateRange[1].add(diff + 1, 'day');
            }
            checkForPreset = true;
        }

        // Don't allow future dates
        if (newEnd.isAfter(dayjs(), 'day')) {
            return;
        }

        setDateRange([newStart, newEnd]);
        setCurrentViewDate(newStart);

        // Check if new range matches a preset
        const matchedPreset = checkForPreset ? checkIfMatchesPreset(newStart, newEnd) : null;
        if (matchedPreset) {
            setActivePreset(matchedPreset);
            try {
                const storageData = {
                    from: newStart.toISOString(),
                    to: newEnd.toISOString(),
                    preset: matchedPreset,
                };
                localStorage.setItem(RANGE_STORAGE_KEY, JSON.stringify(storageData));
            } catch (e) {
                console.error('Failed to save range:', e);
            }
        } else {
            setActivePreset(null);
            try {
                const storageData = {
                    from: newStart.toISOString(),
                    to: newEnd.toISOString(),
                };
                localStorage.setItem(RANGE_STORAGE_KEY, JSON.stringify(storageData));
            } catch (e) {
                console.error('Failed to save range:', e);
            }
        }

        if (onChange) {
            onChange({
                from: newStart.toDate(),
                to: newEnd.toDate(),
                start_date: newStart.format('YYYY-MM-DD'),
                end_date: newEnd.format('YYYY-MM-DD'),
                preset: matchedPreset || undefined,
            });
        }
    };

    const getDisplayText = () => {
        if (activePreset) {
            return activePreset;
        }

        if (dateRange && dateRange[0] && dateRange[1]) {
            // Check if start and end are the same day (single day selection)
            const isSingleDay = dateRange[0].isSame(dateRange[1], 'day');

            if (mode === 'month') {
                // Show only month name for month mode
                return dateRange[0].format('MMMM YYYY');
            } else if (mode === 'year') {
                return dateRange[0].format('YYYY');
            } else if (isSingleDay) {
                // Single day: "Nov 23, 2025"
                return dateRange[0].format('MMM D, YYYY');
            } else {
                // Range: "Nov 23, 2025 - Nov 29, 2025"
                return `${dateRange[0].format('MMM D, YYYY')} - ${dateRange[1].format('MMM D, YYYY')}`;
            }
        }

        return placeholder;
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="custom-date-range-picker-wrapper" ref={containerRef}>
            {/* Custom Input Trigger with Navigation Arrows */}
            <div className="flex items-center gap-2">
                {/* Previous Arrow */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleInputNavigation('prev');
                    }}
                    disabled={!dateRange}
                    className="flex items-center justify-center w-9 h-9 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>

                {/* Main Input */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsOpen(!isOpen);
                    }}
                    className={cn(
                        'picker-input-custom',
                        isOpen && 'picker-input-open',
                        className
                    )}
                >
                    <CalendarIcon className="picker-icon-left" />
                    <span className="picker-display-text">
                        {getDisplayText()}
                    </span>
                    <ChevronDown className={cn(
                        'picker-icon-right',
                        isOpen && 'picker-icon-rotate'
                    )} />
                </button>

                {/* Next Arrow */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleInputNavigation('next');
                    }}
                    disabled={!dateRange || isNextDisabled()}
                    className="flex items-center justify-center w-9 h-9 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
            </div>

            {/* Selected Range Display - Outside Dropdown */}
            {dateRange && dateRange[0] && dateRange[1] && !isOpen && (
                <div className="mt-2 text-sm text-gray-600">
                    Selected: <span className="font-medium text-gray-900">
                        {mode === 'month' || mode === 'year'
                            ? `${dateRange[0].format('MMM D, YYYY')} - ${dateRange[1].format('MMM D, YYYY')}`
                            : dateRange[0].isSame(dateRange[1], 'day')
                            ? dateRange[0].format('MMM D, YYYY')
                            : `${dateRange[0].format('MMM D, YYYY')} - ${dateRange[1].format('MMM D, YYYY')}`
                        }
                    </span>
                </div>
            )}

            {/* Record Count Display */}
            {showRecordCount && dateRange && dateRange[0] && dateRange[1] && (
                <div className="picker-record-count">
                    Found <span className="text-red-600 font-semibold">{recordCount}</span> records
                </div>
            )}

            {/* Dropdown Panel */}
            {isOpen && (
                <div
                    className="picker-dropdown-wrapper"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Tabs Inside Dropdown */}
                    <div className="picker-tabs-container">
                        {modes.map((modeOption) => (
                            <button
                                key={modeOption.value}
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleModeChange(modeOption.value);
                                }}
                                className={cn(
                                    'picker-tab-btn',
                                    mode === modeOption.value && 'picker-tab-active'
                                )}
                            >
                                {modeOption.label}
                            </button>
                        ))}
                    </div>

                    {/* Calendar Content Area */}
                    <div className="picker-content-area">
                        {/* Navigation Arrows Container */}
                        <div className="picker-nav-container">
                            <button
                                type="button"
                                className="picker-nav-btn picker-nav-prev"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const prevBtn = document.querySelector('.picker-calendar-area .ant-picker-header-prev-btn') as HTMLButtonElement;
                                    if (prevBtn) prevBtn.click();
                                }}
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            <button
                                type="button"
                                className="picker-nav-btn picker-nav-next"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    const nextBtn = document.querySelector('.picker-calendar-area .ant-picker-header-next-btn') as HTMLButtonElement;
                                    if (nextBtn) nextBtn.click();
                                }}
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Presets Sidebar for date mode */}
                        {mode === 'date' && (
                            <div className="picker-presets-sidebar">
                                <div className="picker-presets-title">Quick ranges</div>
                                <div className="picker-presets-list">
                                    {Object.keys(getPresetRanges()).map((presetLabel) => (
                                        <button
                                            key={presetLabel}
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handlePresetClick(presetLabel);
                                            }}
                                            className="picker-preset-btn"
                                        >
                                            {presetLabel}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* AntD RangePicker with inline calendar */}
                        <div className="picker-calendar-area">
                            <RangePicker
                                picker={mode}
                                value={dateRange}
                                onChange={handleDateChange}
                                disabledDate={disabledDate}
                                open={true}
                                format={
                                    mode === 'date'
                                        ? 'MMM D, YYYY'
                                        : mode === 'week'
                                        ? 'wo [Week], YYYY'
                                        : mode === 'month'
                                        ? 'MMM YYYY'
                                        : 'YYYY'
                                }
                                getPopupContainer={(trigger) => trigger.parentElement!}
                                className="picker-range-input-hidden"
                                placeholder={['Start date', 'End date']}
                                style={{ position: 'absolute', left: -9999 }}
                                onCalendarChange={(dates) => {
                                    if (dates && dates[0]) {
                                        if (mode === 'month') {
                                            const start = dates[0].startOf('month');
                                            const end = dates[0].endOf('month');
                                            handleDateChange([start, end], [
                                                start.format('YYYY-MM-DD'),
                                                end.format('YYYY-MM-DD')
                                            ]);
                                            setIsOpen(false);
                                        } else if (mode === 'year') {
                                            const start = dates[0].startOf('year');
                                            const end = dates[0].endOf('year');
                                            handleDateChange([start, end], [
                                                start.format('YYYY-MM-DD'),
                                                end.format('YYYY-MM-DD')
                                            ]);
                                            setIsOpen(false);
                                        } else if (mode === 'week') {
                                            const selectedDate = dates[0];
                                            const weekStart = selectedDate.day() >= 6
                                                ? selectedDate.day(6)
                                                : selectedDate.day(-1);
                                            const weekEnd = weekStart.add(6, 'day');

                                            handleDateChange([weekStart, weekEnd], [
                                                weekStart.format('YYYY-MM-DD'),
                                                weekEnd.format('YYYY-MM-DD')
                                            ]);
                                            setIsOpen(false);
                                        }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
