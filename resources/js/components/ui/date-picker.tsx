// resources/js/components/DatePicker.tsx
// VERSION: 1.0.0 - AntD Single Date Picker
// LAST UPDATED: 2025-01-17

import React from 'react';
import { DatePicker as AntDatePicker, ConfigProvider } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import 'antd/dist/reset.css';

interface DatePickerProps {
    value?: Date;
    onChange?: (date: Date | undefined) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    disableFuture?: boolean;
}

// Green Theme (matching DateRangePicker)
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
};

export function DatePicker({
    value,
    onChange,
    placeholder = 'Pick a date',
    className,
    disabled = false,
    disableFuture = true,
}: DatePickerProps) {
    const [date, setDate] = React.useState<Dayjs | null>(value ? dayjs(value) : null);

    const handleChange = (selectedDate: Dayjs | null) => {
        setDate(selectedDate);
        if (onChange) {
            onChange(selectedDate ? selectedDate.toDate() : undefined);
        }
    };

    // Disable future dates if needed
    const disabledDate = (current: Dayjs) => {
        return disableFuture && current && current.isAfter(dayjs(), 'day');
    };

    return (
        <ConfigProvider theme={greenTheme}>
            <AntDatePicker
                value={date}
                onChange={handleChange}
                disabledDate={disabledDate}
                disabled={disabled}
                placeholder={placeholder}
                format="MMM D, YYYY"
                className={cn(
                    'w-full rounded-lg border-gray-300 shadow-sm transition-all',
                    'hover:border-green-500 focus:border-green-600 focus:ring-2 focus:ring-green-500',
                    'dark:border-gray-600 dark:bg-gray-800 dark:text-white',
                    className
                )}
                style={{ width: '100%', height: '40px' }}
                suffixIcon={<CalendarIcon className="h-4 w-4 text-gray-500" />}
                allowClear
                size="large"
            />
        </ConfigProvider>
    );
}
