import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import localeData from 'dayjs/plugin/localeData';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

dayjs.extend(weekday);
dayjs.extend(localeData);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

const STORAGE_KEY = 'dashboard_date_range';

interface Props {
    selectedPeriod: string;
    dateRange: { start: string; end: string; label: string };
    onPeriodChange: (period: string) => void;
}

const PERIOD_OPTIONS = [
    { value: 'today', label: 'Today' },
    { value: 'this_week', label: 'This Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'this_year', label: 'This Year' },
    { value: 'last_7_days', label: 'Last 7 Days' },
    { value: 'last_30_days', label: 'Last 30 Days' },
    { value: 'last_12_weeks', label: 'Last 12 Weeks' },
    { value: 'last_6_months', label: 'Last 6 Months' },
    { value: 'last_1_year', label: 'Last 1 Year' },
    { value: 'all', label: 'All Time' },
];

export default function DashboardDatePicker({ selectedPeriod, dateRange, onPeriodChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Save to localStorage when period changes
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, selectedPeriod);
        } catch (e) {
            console.error('Failed to save period:', e);
        }
    }, [selectedPeriod]);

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

    const handlePeriodSelect = (period: string) => {
        onPeriodChange(period);
        setIsOpen(false);
    };

    const formatDateDisplay = () => {
        if (!dateRange.start || !dateRange.end) return dateRange.label;

        const start = dayjs(dateRange.start);
        const end = dayjs(dateRange.end);

        // If same day
        if (start.isSame(end, 'day')) {
            return start.format('MMM D, YYYY');
        }

        // If same month
        if (start.isSame(end, 'month')) {
            return `${start.format('MMM D')} - ${end.format('D, YYYY')}`;
        }

        // Different months
        return `${start.format('MMM D, YYYY')} - ${end.format('MMM D, YYYY')}`;
    };

    const getCurrentPeriodIndex = () => {
        return PERIOD_OPTIONS.findIndex(opt => opt.value === selectedPeriod);
    };

    const handleNavigate = (direction: 'prev' | 'next') => {
        const currentIndex = getCurrentPeriodIndex();

        if (direction === 'prev' && currentIndex > 0) {
            handlePeriodSelect(PERIOD_OPTIONS[currentIndex - 1].value);
        } else if (direction === 'next' && currentIndex < PERIOD_OPTIONS.length - 1) {
            handlePeriodSelect(PERIOD_OPTIONS[currentIndex + 1].value);
        }
    };

    const isNextDisabled = () => {
        return getCurrentPeriodIndex() >= PERIOD_OPTIONS.length - 1;
    };

    const isPrevDisabled = () => {
        return getCurrentPeriodIndex() <= 0;
    };

    return (
        <div className="relative" ref={containerRef}>
            <div className="flex items-center gap-2">
                {/* Previous Button */}
                <button
                    type="button"
                    onClick={() => handleNavigate('prev')}
                    disabled={isPrevDisabled()}
                    className="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </button>

                {/* Main Trigger Button */}
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors min-w-[280px]"
                >
                    <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <div className="flex-1 text-left">
                        <p className="text-xs font-semibold text-gray-900 dark:text-white">
                            {dateRange.label}
                        </p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">
                            {formatDateDisplay()}
                        </p>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Next Button */}
                <button
                    type="button"
                    onClick={() => handleNavigate('next')}
                    disabled={isNextDisabled()}
                    className="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </button>
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute top-full left-0 mt-2 w-[320px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
                    {/* Header */}
                    <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Select Period</h4>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                        >
                            <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        </button>
                    </div>

                    {/* Options */}
                    <div className="p-2 max-h-[360px] overflow-y-auto">
                        <div className="space-y-1">
                            {PERIOD_OPTIONS.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => handlePeriodSelect(option.value)}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                        selectedPeriod === option.value
                                            ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-medium'
                                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
