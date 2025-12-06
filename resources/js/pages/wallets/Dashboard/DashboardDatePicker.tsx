/*
========================================
📝 FILE: DashboardDatePicker.tsx
Version: v2.0.0 - Fully Dynamic
Last Updated: 2025-01-17
========================================
✅ Custom date range support
✅ Contextual navigation (prev/next)
✅ All presets working
✅ Calendar tabs dynamic
✅ Backend integration complete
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
import weekOfYear from 'dayjs/plugin/weekOfYear';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { router } from '@inertiajs/react';

// Utility function for className merging
function cn(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(' ');
}

// Extend dayjs with all plugins
dayjs.extend(weekday);
dayjs.extend(localeData);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(customParseFormat);
dayjs.extend(weekOfYear);

// Configure Saturday as week start
dayjs.Ls.en.weekStart = 6;

const { RangePicker } = DatePicker;

// Types
export type DateRangeMode = 'date' | 'week' | 'month' | 'year';

interface Props {
    selectedPeriod: string;
    dateRange: { start: string; end: string; label: string };
    onPeriodChange: (period: string, customDates?: { start_date: string; end_date: string }) => void;
}

const MODE_STORAGE_KEY = 'dashboard_date_picker_mode';
const RANGE_STORAGE_KEY = 'dashboard_date_picker_range';

// Mode Tabs
const modes: { value: DateRangeMode; label: string }[] = [
    { value: 'date', label: 'Custom Range' },
    { value: 'week', label: 'Weeks' },
    { value: 'month', label: 'Months' },
    { value: 'year', label: 'Years' },
];

// All available presets
const PRESET_LIST = [
    'Today',
    'Yesterday',
    'This Week',
    'Previous Week',
    'This Month',
    'Previous Month',
    'This Year',
    'Last 7 Days',
    'Last 30 Days',
    'Last 90 Days',
    'Last 12 Weeks',
    'Last 6 Months',
    'Last 1 Year',
    'All Time',
];

export default function DashboardDatePicker({ selectedPeriod, dateRange, onPeriodChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const [mode, setMode] = useState<DateRangeMode>(() => {
        try {
            const saved = localStorage.getItem(MODE_STORAGE_KEY);
            return (saved as DateRangeMode) || 'date';
        } catch {
            return 'date';
        }
    });

    const [dateRangeLocal, setDateRangeLocal] = useState<[Dayjs | null, Dayjs | null] | null>(() => {
        if (dateRange?.start && dateRange?.end) {
            return [dayjs(dateRange.start), dayjs(dateRange.end)];
        }
        return null;
    });

    const [activePreset, setActivePreset] = useState<string | null>(null);
    const [isCustomRange, setIsCustomRange] = useState(false);

    // Sync with props
    useEffect(() => {
        if (dateRange?.start && dateRange?.end) {
            setDateRangeLocal([dayjs(dateRange.start), dayjs(dateRange.end)]);

            // Check if it matches any preset
            const matchedPreset = checkIfMatchesPreset(dayjs(dateRange.start), dayjs(dateRange.end));
            if (matchedPreset) {
                setActivePreset(matchedPreset);
                setIsCustomRange(false);
            } else {
                setActivePreset(null);
                setIsCustomRange(selectedPeriod === 'custom');
            }
        }
    }, [dateRange, selectedPeriod]);

    const handleModeChange = (newMode: DateRangeMode) => {
        setMode(newMode);
        try {
            localStorage.setItem(MODE_STORAGE_KEY, newMode);
        } catch (e) {
            console.error('Failed to save mode:', e);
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
            'Last 12 Weeks': [
                today.subtract(11, 'week').startOf('week'),
                today.endOf('week'),
            ],
            'Last 6 Months': [
                today.subtract(5, 'month').startOf('month'),
                today.endOf('month'),
            ],
            'Last 1 Year': [today.subtract(1, 'year').add(1, 'day'), today.endOf('day')],
            'All Time': [dayjs('2020-01-01'), today.endOf('day')],
        };
    };

    // Map preset to backend period
    const presetToBackendPeriod = (presetLabel: string): string => {
        const map: Record<string, string> = {
            'Today': 'today',
            'Yesterday': 'yesterday',
            'This Week': 'this_week',
            'Previous Week': 'previous_week',
            'This Month': 'this_month',
            'Previous Month': 'previous_month',
            'This Year': 'this_year',
            'Last 7 Days': 'last_7_days',
            'Last 30 Days': 'last_30_days',
            'Last 90 Days': 'last_90_days',
            'Last 12 Weeks': 'last_12_weeks',
            'Last 6 Months': 'last_6_months',
            'Last 1 Year': 'last_1_year',
            'All Time': 'all',
        };
        return map[presetLabel] || 'this_month';
    };

    const checkIfMatchesPreset = (start: Dayjs, end: Dayjs): string | null => {
        const presets = getPresetRanges();
        for (const [label, [presetStart, presetEnd]] of Object.entries(presets)) {
            if (start.isSame(presetStart, 'day') && end.isSame(presetEnd, 'day')) {
                return label;
            }
        }
        return null;
    };

    const handlePresetClick = (presetLabel: string) => {
        const presetRange = getPresetRanges()[presetLabel];
        if (!presetRange) return;

        setDateRangeLocal(presetRange);
        setActivePreset(presetLabel);
        setIsCustomRange(false);

        // Auto-switch tabs based on preset type
        if (presetLabel === 'This Week' || presetLabel === 'Previous Week') {
            setMode('week');
            try {
                localStorage.setItem(MODE_STORAGE_KEY, 'week');
            } catch (e) {}
        } else if (presetLabel === 'This Month' || presetLabel === 'Previous Month') {
            setMode('month');
            try {
                localStorage.setItem(MODE_STORAGE_KEY, 'month');
            } catch (e) {}
        } else if (presetLabel === 'This Year') {
            setMode('year');
            try {
                localStorage.setItem(MODE_STORAGE_KEY, 'year');
            } catch (e) {}
        }

        // Convert preset to backend period
        const backendPeriod = presetToBackendPeriod(presetLabel);
        onPeriodChange(backendPeriod);
        setIsOpen(false);
    };

    const handleCustomDateChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
        if (!dates || !dates[0] || !dates[1]) return;

        setDateRangeLocal(dates);
        setIsCustomRange(true);
        setActivePreset(null);
        setIsOpen(false);

        // Send custom date range to backend
        onPeriodChange('custom', {
            start_date: dates[0].format('YYYY-MM-DD'),
            end_date: dates[1].format('YYYY-MM-DD'),
        });
    };

    const disabledDate = (current: Dayjs) => {
        return current && current.isAfter(dayjs(), 'day');
    };

    // Contextual Navigation (Prev/Next)
    const handleNavigate = (direction: 'prev' | 'next') => {
        if (!dateRangeLocal || !dateRangeLocal[0] || !dateRangeLocal[1]) return;

        const start = dateRangeLocal[0];
        const end = dateRangeLocal[1];
        let newStart: Dayjs;
        let newEnd: Dayjs;

        if (isCustomRange) {
            // Navigate by same duration
            const diff = end.diff(start, 'day') + 1;
            if (direction === 'prev') {
                newStart = start.subtract(diff, 'day');
                newEnd = end.subtract(diff, 'day');
            } else {
                newStart = start.add(diff, 'day');
                newEnd = end.add(diff, 'day');
            }
        } else if (activePreset) {
            // Navigate based on preset type
            const presetRanges = getPresetRanges();
            const currentPresetRange = presetRanges[activePreset];

            if (!currentPresetRange) return;

            if (activePreset.includes('Week')) {
                // Navigate by week
                if (direction === 'prev') {
                    newStart = start.subtract(1, 'week');
                    newEnd = end.subtract(1, 'week');
                } else {
                    newStart = start.add(1, 'week');
                    newEnd = end.add(1, 'week');
                }
            } else if (activePreset.includes('Month') || activePreset.includes('Months')) {
                // Navigate by month
                if (direction === 'prev') {
                    newStart = start.subtract(1, 'month').startOf('month');
                    newEnd = start.subtract(1, 'month').endOf('month');
                } else {
                    newStart = start.add(1, 'month').startOf('month');
                    newEnd = start.add(1, 'month').endOf('month');
                }
            } else if (activePreset.includes('Year')) {
                // Navigate by year
                if (direction === 'prev') {
                    newStart = start.subtract(1, 'year').startOf('year');
                    newEnd = start.subtract(1, 'year').endOf('year');
                } else {
                    newStart = start.add(1, 'year').startOf('year');
                    newEnd = start.add(1, 'year').endOf('year');
                }
            } else if (activePreset === 'Today' || activePreset === 'Yesterday') {
                // Navigate by day
                if (direction === 'prev') {
                    newStart = start.subtract(1, 'day');
                    newEnd = end.subtract(1, 'day');
                } else {
                    newStart = start.add(1, 'day');
                    newEnd = end.add(1, 'day');
                }
            } else {
                // Navigate by same duration
                const diff = end.diff(start, 'day') + 1;
                if (direction === 'prev') {
                    newStart = start.subtract(diff, 'day');
                    newEnd = end.subtract(diff, 'day');
                } else {
                    newStart = start.add(diff, 'day');
                    newEnd = end.add(diff, 'day');
                }
            }
        } else {
            return;
        }

        // Don't allow future dates
        if (newEnd.isAfter(dayjs(), 'day')) {
            return;
        }

        setDateRangeLocal([newStart, newEnd]);

        // Check if new range matches a preset
        const matchedPreset = checkIfMatchesPreset(newStart, newEnd);

        if (matchedPreset) {
            setActivePreset(matchedPreset);
            setIsCustomRange(false);
            const backendPeriod = presetToBackendPeriod(matchedPreset);
            onPeriodChange(backendPeriod);
        } else {
            setActivePreset(null);
            setIsCustomRange(true);
            onPeriodChange('custom', {
                start_date: newStart.format('YYYY-MM-DD'),
                end_date: newEnd.format('YYYY-MM-DD'),
            });
        }
    };

    const getDisplayText = () => {
        if (activePreset && !isCustomRange) {
            return activePreset;
        }

        if (dateRangeLocal && dateRangeLocal[0] && dateRangeLocal[1]) {
            const start = dateRangeLocal[0];
            const end = dateRangeLocal[1];
            const isSingleDay = start.isSame(end, 'day');

            if (isSingleDay) {
                return start.format('MMM D, YYYY');
            } else if (start.isSame(end, 'month')) {
                return `${start.format('MMM D')} - ${end.format('D, YYYY')}`;
            } else {
                return `${start.format('MMM D, YYYY')} - ${end.format('MMM D, YYYY')}`;
            }
        }

        return dateRange?.label || 'Select date range';
    };

    const getFullDateRange = () => {
        if (dateRangeLocal && dateRangeLocal[0] && dateRangeLocal[1]) {
            return `${dateRangeLocal[0].format('MMM D, YYYY')} - ${dateRangeLocal[1].format('MMM D, YYYY')}`;
        }
        return '';
    };

    const isNextDisabled = () => {
        if (!dateRangeLocal || !dateRangeLocal[1]) return true;
        return dateRangeLocal[1].isAfter(dayjs().subtract(1, 'day'), 'day');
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
        <div className="custom-dashboard-date-picker" ref={containerRef}>
            <div className="flex items-center gap-2">
                {/* Previous Arrow */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleNavigate('prev');
                    }}
                    disabled={!dateRangeLocal}
                    className="flex items-center justify-center w-8 h-8 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
                >
                    <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-300" />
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
                        isOpen && 'picker-input-open'
                    )}
                    style={{ minWidth: '320px', maxWidth: '320px' }}
                >
                    <Calendar className="picker-icon-left" />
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
                        handleNavigate('next');
                    }}
                    disabled={!dateRangeLocal || isNextDisabled()}
                    className="flex items-center justify-center w-8 h-8 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
                >
                    <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </button>
            </div>

            {/* Selected Range Display - Outside Dropdown */}
            {dateRangeLocal && dateRangeLocal[0] && dateRangeLocal[1] && !isOpen && (
                <div className="mt-1 ml-10 text-xs text-gray-600 dark:text-gray-400">
                    Selected: <span className="font-medium text-gray-900 dark:text-gray-100">
                        {getFullDateRange()}
                    </span>
                </div>
            )}

            {/* Dropdown Panel */}
            {isOpen && (
                <div
                    className="picker-dropdown-wrapper"
                    onClick={(e) => e.stopPropagation()}
                    style={{ minWidth: '580px', maxWidth: '700px' }}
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

                        {/* AntD RangePicker with inline calendar */}
                        <div className="picker-calendar-area">
                            <RangePicker
                                picker={mode}
                                value={dateRangeLocal}
                                onChange={(dates) => {
                                    if (mode === 'date' && dates && dates[0] && dates[1]) {
                                        handleCustomDateChange(dates);
                                    }
                                }}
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
                                    if (dates && dates[0] && mode !== 'date') {
                                        if (mode === 'month') {
                                            const start = dates[0].startOf('month');
                                            const end = dates[0].endOf('month');
                                            setDateRangeLocal([start, end]);
                                            setIsOpen(false);

                                            const matchedPreset = checkIfMatchesPreset(start, end);
                                            if (matchedPreset) {
                                                setActivePreset(matchedPreset);
                                                setIsCustomRange(false);
                                                onPeriodChange(presetToBackendPeriod(matchedPreset));
                                            } else {
                                                setIsCustomRange(true);
                                                onPeriodChange('custom', {
                                                    start_date: start.format('YYYY-MM-DD'),
                                                    end_date: end.format('YYYY-MM-DD'),
                                                });
                                            }
                                        } else if (mode === 'year') {
                                            const start = dates[0].startOf('year');
                                            const end = dates[0].endOf('year');
                                            setDateRangeLocal([start, end]);
                                            setIsOpen(false);

                                            const matchedPreset = checkIfMatchesPreset(start, end);
                                            if (matchedPreset) {
                                                setActivePreset(matchedPreset);
                                                setIsCustomRange(false);
                                                onPeriodChange(presetToBackendPeriod(matchedPreset));
                                            } else {
                                                setIsCustomRange(true);
                                                onPeriodChange('custom', {
                                                    start_date: start.format('YYYY-MM-DD'),
                                                    end_date: end.format('YYYY-MM-DD'),
                                                });
                                            }
                                        } else if (mode === 'week') {
                                            const selectedDate = dates[0];
                                            const weekStart = selectedDate.day() >= 6
                                                ? selectedDate.day(6)
                                                : selectedDate.day(-1);
                                            const weekEnd = weekStart.add(6, 'day');

                                            setDateRangeLocal([weekStart, weekEnd]);
                                            setIsOpen(false);

                                            const matchedPreset = checkIfMatchesPreset(weekStart, weekEnd);
                                            if (matchedPreset) {
                                                setActivePreset(matchedPreset);
                                                setIsCustomRange(false);
                                                onPeriodChange(presetToBackendPeriod(matchedPreset));
                                            } else {
                                                setIsCustomRange(true);
                                                onPeriodChange('custom', {
                                                    start_date: weekStart.format('YYYY-MM-DD'),
                                                    end_date: weekEnd.format('YYYY-MM-DD'),
                                                });
                                            }
                                        }
                                    }
                                }}
                            />
                        </div>

                        {/* Quick Ranges Tags - Below Calendar */}
                        {mode === 'date' && (
                            <div className="picker-quick-ranges-tags">
                                {PRESET_LIST.map((presetLabel) => {
                                    return (
                                        <button
                                            key={presetLabel}
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handlePresetClick(presetLabel);
                                            }}
                                            className={cn(
                                                'picker-quick-tag',
                                                activePreset === presetLabel && !isCustomRange && 'picker-quick-tag-active'
                                            )}
                                        >
                                            {presetLabel}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
