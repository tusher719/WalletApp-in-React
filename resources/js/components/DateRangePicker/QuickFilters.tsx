// resources/js/components/DateRangePicker/QuickFilters.tsx
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: QuickFilters.tsx
Version: v1.2.0
Last Updated: 2025-01-17

✅ Completed Features:
- Quick filter preset buttons
- Added Yesterday preset
- Added Previous Month preset
- Added Previous Week preset
- Changed week start to Saturday (weekStartsOn: 6)
- Grid layout for responsive display

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Only modify preset logic or add new presets
- Keep button styling consistent
- Update version on changes

DON'T:
- Remove existing presets
- Change grid layout without reason
- Modify parent callback signature

📊 Version Bump Rules:
- Patch (x.x.1): Button style tweaks
- Minor (x.2.0): New preset added
- Major (2.0.0): Complete preset system redesign

📜 Updates Log:
- v1.2.0 (2025-01-17): Added Previous Week preset
- v1.1.0 (2025-01-17): Added Yesterday, Previous Month, Saturday week start
- v1.0.0 (2025-01-17): Initial quick filters component
========================================
*/

import React from 'react';
import { Button } from '@/components/ui/button';
import { DateRange } from './index';
import {
    startOfToday,
    endOfToday,
    startOfWeek,
    endOfWeek,
    startOfMonth,
    endOfMonth,
    startOfYear,
    endOfYear,
    subDays,
    subWeeks,
    subMonths
} from 'date-fns';

interface QuickFiltersProps {
    onSelectRange: (range: DateRange, preset: string) => void;
}

interface PresetFilter {
    label: string;
    value: string;
    getRange: () => DateRange;
}

export default function QuickFilters({ onSelectRange }: QuickFiltersProps) {
    const today = new Date();

    const presets: PresetFilter[] = [
        {
            label: 'Today',
            value: 'today',
            getRange: () => ({
                from: startOfToday(),
                to: endOfToday()
            })
        },
        {
            label: 'Yesterday',
            value: 'yesterday',
            getRange: () => ({
                from: subDays(startOfToday(), 1),
                to: subDays(endOfToday(), 1)
            })
        },
        {
            label: 'This week',
            value: 'week',
            getRange: () => ({
                from: startOfWeek(today, { weekStartsOn: 6 }), // Saturday
                to: endOfWeek(today, { weekStartsOn: 6 })
            })
        },
        {
            label: 'Previous week',
            value: 'prevweek',
            getRange: () => {
                const lastWeek = subWeeks(today, 1);
                return {
                    from: startOfWeek(lastWeek, { weekStartsOn: 6 }),
                    to: endOfWeek(lastWeek, { weekStartsOn: 6 })
                };
            }
        },
        {
            label: 'This month',
            value: 'month',
            getRange: () => ({
                from: startOfMonth(today),
                to: endOfMonth(today)
            })
        },
        {
            label: 'Previous month',
            value: 'prevmonth',
            getRange: () => {
                const lastMonth = subMonths(today, 1);
                return {
                    from: startOfMonth(lastMonth),
                    to: endOfMonth(lastMonth)
                };
            }
        },
        {
            label: 'This year',
            value: 'year',
            getRange: () => ({
                from: startOfYear(today),
                to: endOfYear(today)
            })
        },
        {
            label: '7 days',
            value: '7days',
            getRange: () => ({
                from: subDays(today, 6),
                to: today
            })
        },
        {
            label: '30 days',
            value: '30days',
            getRange: () => ({
                from: subDays(today, 29),
                to: today
            })
        },
        {
            label: '90 days',
            value: '90days',
            getRange: () => ({
                from: subDays(today, 89),
                to: today
            })
        },
        {
            label: '12 months',
            value: '12months',
            getRange: () => ({
                from: subMonths(startOfMonth(today), 11),
                to: endOfMonth(today)
            })
        },
        {
            label: 'All',
            value: 'all',
            getRange: () => ({
                from: new Date('2020-01-01'),
                to: today
            })
        }
    ];

    return (
        <div className="border-b bg-gray-50 p-3 dark:bg-gray-900">
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-5">
                {presets.map((preset) => (
                    <Button
                        key={preset.value}
                        variant="outline"
                        size="sm"
                        onClick={() => onSelectRange(preset.getRange(), preset.value)}
                        className="h-8 text-xs font-medium hover:border-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950 dark:hover:text-green-400"
                    >
                        {preset.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}
