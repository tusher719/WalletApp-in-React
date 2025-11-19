// resources/js/pages/wallets/Records/Components/UI/PageHeader.tsx
// VERSION: 2.0 - Added DateRangePicker with LocalStorage
// LAST UPDATED: 2025-01-17
// PURPOSE: Displays page title, date range picker, and primary action button

import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import DateRangePicker from '@/components/DateRangePicker';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    totalRecords?: number;
    onAddClick?: () => void;
    showAddButton?: boolean;
    // DateRangePicker props
    dateRange?: {
        from: Date | undefined;
        to: Date | undefined;
    };
    onDateRangeChange?: (range: {
        from: Date | undefined;
        to: Date | undefined;
        start_date: string;
        end_date: string;
        preset?: string;
    }) => void;
}

const STORAGE_KEY = 'records_date_range';

export default function PageHeader({
    title,
    subtitle,
    totalRecords = 0,
    onAddClick,
    showAddButton = true,
    dateRange,
    onDateRangeChange
}: PageHeaderProps) {

    // ✅ Load saved date range from localStorage on mount
    useEffect(() => {
        if (onDateRangeChange) {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    // Convert saved ISO strings back to Date objects
                    const range = {
                        from: parsed.from ? new Date(parsed.from) : undefined,
                        to: parsed.to ? new Date(parsed.to) : undefined,
                        start_date: parsed.start_date,
                        end_date: parsed.end_date,
                        preset: parsed.preset
                    };

                    // Only apply if we have valid dates
                    if (range.from && range.to) {
                        onDateRangeChange(range);
                    }
                } catch (error) {
                    console.error('Failed to parse saved date range:', error);
                    localStorage.removeItem(STORAGE_KEY);
                }
            }
        }
    }, []);

    // ✅ Handle date range change and save to localStorage
    const handleDateRangeChange = (range: {
        from: Date | undefined;
        to: Date | undefined;
        start_date: string;
        end_date: string;
        preset?: string;
    }) => {
        // Save to localStorage
        const toSave = {
            from: range.from?.toISOString(),
            to: range.to?.toISOString(),
            start_date: range.start_date,
            end_date: range.end_date,
            preset: range.preset
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));

        // Call parent handler
        if (onDateRangeChange) {
            onDateRangeChange(range);
        }
    };

    return (
        <div className="space-y-3">
            {/* Title Section */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {title}
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {subtitle || `${totalRecords} total records`}
                    </p>
                </div>

                {/* Action Button */}
                {showAddButton && onAddClick && (
                    <Button
                        onClick={onAddClick}
                        size="sm"
                        className="w-full sm:w-auto"
                    >
                        <Plus className="mr-1.5 h-4 w-4" />
                        Add Transaction
                    </Button>
                )}
            </div>


            {/* Date Range Picker */}
            {onDateRangeChange && (
                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                📅 Date Range Filter
                            </h3>
                            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                Filter transactions by date range
                            </p>
                        </div>
                        <DateRangePicker
                            value={dateRange}
                            onChange={handleDateRangeChange}
                            className="w-full sm:w-auto"
                            placeholder="Select date range"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
