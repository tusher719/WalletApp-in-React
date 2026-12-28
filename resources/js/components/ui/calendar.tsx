// resources/js/components/ui/calendar.tsx
// VERSION: 1.0.0 - AntD Calendar Component
// LAST UPDATED: 2025-01-17

import React from 'react';
import { Calendar as AntCalendar, ConfigProvider } from 'antd';
import type { ThemeConfig } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { cn } from '@/lib/utils';
import 'antd/dist/reset.css';

export type CalendarMode = 'month' | 'year';

interface CalendarProps {
    value?: Date;
    onChange?: (date: Date) => void;
    mode?: CalendarMode;
    className?: string;
    fullscreen?: boolean;
    disableFuture?: boolean;
}

// Green Theme
const greenTheme: ThemeConfig = {
    token: {
        colorPrimary: '#16a34a',
        colorPrimaryHover: '#15803d',
        colorPrimaryActive: '#166534',
        colorLink: '#16a34a',
        colorLinkHover: '#15803d',
        borderRadius: 8,
    },
    components: {
        // The calendar takes these from the date picker it is built on; its own type does not list them.
        Calendar: { cellActiveWithRangeBg: '#dcfce7', cellHoverBg: '#f0fdf4' } as object,
    },
};

export function Calendar({
    value,
    onChange,
    mode = 'month',
    className,
    fullscreen = false,
    disableFuture = true,
}: CalendarProps) {
    const [date, setDate] = React.useState<Dayjs>(value ? dayjs(value) : dayjs());

    const handleSelect = (selectedDate: Dayjs) => {
        setDate(selectedDate);
        if (onChange) {
            onChange(selectedDate.toDate());
        }
    };

    // Disable future dates if needed
    const disabledDate = (current: Dayjs) => {
        return disableFuture && current && current.isAfter(dayjs(), 'day');
    };

    return (
        <ConfigProvider theme={greenTheme}>
            <AntCalendar
                value={date}
                onSelect={handleSelect}
                mode={mode}
                fullscreen={fullscreen}
                disabledDate={disabledDate}
                className={cn(
                    'rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800',
                    className
                )}
            />
        </ConfigProvider>
    );
}

Calendar.displayName = 'Calendar';
