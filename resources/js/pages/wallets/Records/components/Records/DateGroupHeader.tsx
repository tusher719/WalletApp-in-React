// resources/js/pages/wallets/Records/Components/Records/DateGroupHeader.tsx
// VERSION: 1.0 - Date Group Header
// LAST UPDATED: 2025-01-16
// PURPOSE: Shows date separator between grouped transactions

import React from 'react';

interface DateGroupHeaderProps {
    date: string; // Format: YYYY-MM-DD
}

export default function DateGroupHeader({ date }: DateGroupHeaderProps) {
    // Format the date nicely
    const formattedDate = new Date(date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: new Date(date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });

    return (
        <div className="flex items-center gap-3">
            {/* Date Badge */}
            <div className="rounded-lg bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
                <p className="text-xs font-semibold text-gray-900 dark:text-white">
                    {formattedDate}
                </p>
            </div>

            {/* Horizontal Line */}
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
        </div>
    );
}
