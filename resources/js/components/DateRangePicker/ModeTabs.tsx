// resources/js/components/DateRangePicker/ModeTabs.tsx
// VERSION: 1.0 - Mode Tabs (Custom, Weeks, Months, Years)
// LAST UPDATED: 2025-01-17

import React from 'react';
import { cn } from '@/lib/utils';
import { DateRangeMode } from './index';

interface ModeTabsProps {
    activeMode: DateRangeMode;
    onModeChange: (mode: DateRangeMode) => void;
}

const modes: { value: DateRangeMode; label: string }[] = [
    { value: 'custom', label: 'Custom range' },
    { value: 'weeks', label: 'Weeks' },
    { value: 'months', label: 'Months' },
    { value: 'years', label: 'Years' }
];

export default function ModeTabs({ activeMode, onModeChange }: ModeTabsProps) {
    return (
        <div className="flex border-b bg-white dark:bg-gray-950">
            {modes.map((mode) => (
                <button
                    key={mode.value}
                    onClick={() => onModeChange(mode.value)}
                    className={cn(
                        'flex-1 border-b-2 px-4 py-2 text-sm font-medium transition-all',
                        activeMode === mode.value
                            ? 'border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400'
                            : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-200'
                    )}
                >
                    {mode.label}
                </button>
            ))}
        </div>
    );
}
