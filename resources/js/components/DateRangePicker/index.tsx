/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: DateRangePicker/index.tsx
Version: v2.2.0
Last Updated: 2025-01-17

✅ Completed Features:
- AntD RangePicker integration
- Mode switching (Date/Week/Month/Year)
- Quick preset filters with Saturday week start
- Green theme customization
- localStorage mode AND range persistence
- Dark mode support
- Disabled future dates
- Mobile responsive
- Fixed localStorage clear on reset
- Fixed page refresh data load

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Clear localStorage on reset/clear
- Load localStorage on mount
- Persist both mode AND selected range
- Use dayjs for date manipulation

DON'T:
- Leave stale data in localStorage
- Forget to clear range when mode changes
- Remove preset configurations

📊 Version Bump Rules:
- v2.2.0 (2025-01-17): Fixed localStorage persistence
========================================
*/

import { cn } from '@/lib/utils';
import { ConfigProvider, DatePicker } from 'antd';
import 'antd/dist/reset.css';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import localeData from 'dayjs/plugin/localeData';
import weekday from 'dayjs/plugin/weekday';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useState } from 'react';

// Extend dayjs with plugins
dayjs.extend(weekday);
dayjs.extend(localeData);
dayjs.extend(isSameOrBefore);
dayjs.extend(customParseFormat);

// ✅ Configure Saturday as week start globally
dayjs.Ls.en.weekStart = 6; // Saturday = 6

const { RangePicker } = DatePicker;

// Type Definitions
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
}

const MODE_STORAGE_KEY = 'date_picker_mode';
const RANGE_STORAGE_KEY = 'date_picker_range'; // ✅ NEW: Store selected range

// ✅ Green Theme Configuration
const greenTheme = {
    token: {
        colorPrimary: '#16a34a',
        colorPrimaryHover: '#15803d',
        colorPrimaryActive: '#166534',
        colorLink: '#16a34a',
        colorLinkHover: '#15803d',
        borderRadius: 8,
        controlHeight: 40,
    },
    components: {
        DatePicker: {
            cellActiveWithRangeBg: '#dcfce7',
            cellHoverBg: '#f0fdf4',
            cellRangeBorderColor: '#16a34a',
        },
    },
};

// Mode Tabs Configuration
const modes: { value: DateRangeMode; label: string }[] = [
    { value: 'date', label: 'Custom range' },
    { value: 'week', label: 'Weeks' },
    { value: 'month', label: 'Months' },
    { value: 'year', label: 'Years' },
];

export default function DateRangePicker({ value, onChange, className, placeholder = 'Select date range' }: DateRangePickerProps) {
    // ✅ Load mode from localStorage
    const [mode, setMode] = useState<DateRangeMode>(() => {
        const saved = localStorage.getItem(MODE_STORAGE_KEY);
        return (saved as DateRangeMode) || 'date';
    });

    // ✅ Load date range from localStorage on mount
    const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(() => {
        // Priority 1: Props value
        if (value?.from && value?.to) {
            return [dayjs(value.from), dayjs(value.to)];
        }

        // Priority 2: LocalStorage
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
            localStorage.removeItem(RANGE_STORAGE_KEY);
        }

        return null;
    });

    // ✅ Handle Mode Change - Clear range when mode changes
    const handleModeChange = (newMode: DateRangeMode) => {
        setMode(newMode);
        localStorage.setItem(MODE_STORAGE_KEY, newMode);

        // ✅ Clear range when switching modes
        setDateRange(null);
        localStorage.removeItem(RANGE_STORAGE_KEY);

        // ✅ Notify parent about reset
        if (onChange) {
            onChange({
                from: undefined,
                to: undefined,
                start_date: '',
                end_date: '',
            });
        }
    };

    // ✅ Preset Ranges with Correct Week Calculation
    const getPresetRanges = (): Record<string, [Dayjs, Dayjs]> => {
        const today = dayjs();

        // ✅ Get current week (Saturday to Friday)
        const currentWeekStart =
            today.day() >= 6
                ? today.day(6) // If Saturday or later, use this Saturday
                : today.day(-1); // If before Saturday, use last Saturday

        const currentWeekEnd = currentWeekStart.add(6, 'day'); // Friday

        // ✅ Get previous week
        const previousWeekStart = currentWeekStart.subtract(7, 'day');
        const previousWeekEnd = previousWeekStart.add(6, 'day');

        return {
            Today: [today.startOf('day'), today.endOf('day')],
            Yesterday: [today.subtract(1, 'day').startOf('day'), today.subtract(1, 'day').endOf('day')],
            'This Week': [currentWeekStart.startOf('day'), currentWeekEnd.endOf('day')],
            'Previous Week': [previousWeekStart.startOf('day'), previousWeekEnd.endOf('day')],
            'This Month': [today.startOf('month'), today.endOf('month')],
            'Previous Month': [today.subtract(1, 'month').startOf('month'), today.subtract(1, 'month').endOf('month')],
            'This Year': [today.startOf('year'), today.endOf('year')],
            'Last 7 Days': [today.subtract(6, 'day').startOf('day'), today.endOf('day')],
            'Last 30 Days': [today.subtract(29, 'day').startOf('day'), today.endOf('day')],
            'Last 90 Days': [today.subtract(89, 'day').startOf('day'), today.endOf('day')],
            'Last 12 Months': [today.subtract(11, 'month').startOf('month'), today.endOf('month')],
            'All Time': [dayjs('2020-01-01'), today.endOf('day')],
        };
    };

    // ✅ Handle Preset Click with LocalStorage Save
    const handlePresetClick = (presetRange: [Dayjs, Dayjs], presetLabel?: string) => {
        setDateRange(presetRange);

        // ✅ Save to localStorage
        const storageData = {
            from: presetRange[0].toISOString(),
            to: presetRange[1].toISOString(),
            preset: presetLabel,
        };
        localStorage.setItem(RANGE_STORAGE_KEY, JSON.stringify(storageData));

        // ✅ Notify parent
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
    };

    // ✅ Handle Date Change with LocalStorage Save
    const handleDateChange = (dates: [Dayjs | null, Dayjs | null] | null, dateStrings: [string, string]) => {
        setDateRange(dates);

        if (dates && dates[0] && dates[1]) {
            // ✅ Save to localStorage
            const storageData = {
                from: dates[0].toISOString(),
                to: dates[1].toISOString(),
            };
            localStorage.setItem(RANGE_STORAGE_KEY, JSON.stringify(storageData));

            // ✅ Notify parent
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
            // ✅ Clear localStorage when reset
            localStorage.removeItem(RANGE_STORAGE_KEY);

            // ✅ Notify parent about reset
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

    // Disable Future Dates
    const disabledDate = (current: Dayjs) => {
        return current && current.isAfter(dayjs(), 'day');
    };

    // Format Display Text
    const getDisplayText = () => {
        if (dateRange && dateRange[0] && dateRange[1]) {
            return `${dateRange[0].format('MMM D, YYYY')} - ${dateRange[1].format('MMM D, YYYY')}`;
        }
        return placeholder;
    };

    // ✅ Convert presets to AntD format with onClick handler
    const rangePresets =
        mode === 'date'
            ? Object.entries(getPresetRanges()).map(([label, value]) => ({
                  label,
                  value: value as [Dayjs, Dayjs],
                  onClick: () => handlePresetClick(value as [Dayjs, Dayjs], label),
              }))
            : undefined;

    return (
        <ConfigProvider theme={greenTheme}>
            <div className="flex flex-col gap-3">
                {/* Mode Tabs */}
                <div className="flex rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                    {modes.map((modeOption) => (
                        <button
                            key={modeOption.value}
                            onClick={() => handleModeChange(modeOption.value)}
                            className={cn(
                                'flex-1 border-b-2 px-2 py-2 text-sm font-medium transition-all',
                                mode === modeOption.value
                                    ? 'border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400'
                                    : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-200',
                            )}
                        >
                            {modeOption.label}
                        </button>
                    ))}
                </div>

                {/* AntD RangePicker */}
                <RangePicker
                    picker={mode}
                    value={dateRange}
                    onChange={handleDateChange}
                    disabledDate={disabledDate}
                    presets={rangePresets}
                    format={
                        mode === 'date'
                            ? 'MMM D, YYYY'
                            : mode === 'week'
                            ? 'wo [Week], YYYY'
                            : mode === 'month'
                            ? 'MMM YYYY'
                            : 'YYYY'
                    }
                    placeholder={[
                        mode === 'week' ? 'Start Week' : 'Start Date',
                        mode === 'week' ? 'End Week' : 'End Date',
                    ]}
                    className={cn(
                        'w-full rounded-lg border-gray-300 shadow-sm transition-all hover:border-green-500 focus:border-green-600 focus:ring-2 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white',
                        className
                    )}
                    style={{ width: '100%', height: '40px' }}
                    suffixIcon={<CalendarIcon className="h-4 w-4 text-gray-500 dark:text-gray-400" />}
                    allowClear
                    size="large"
                    renderExtraFooter={() => null}
                    panelRender={(panelNode) => (
                        <div className="single-calendar-panel">
                            {panelNode}
                        </div>
                    )}
                />

                {/* Display Selected Range */}
                {dateRange && dateRange[0] && dateRange[1] && (
                    <div className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-400">
                        <span className="font-medium">Selected:</span> {getDisplayText()}
                    </div>
                )}
            </div>
        </ConfigProvider>
    );
}
