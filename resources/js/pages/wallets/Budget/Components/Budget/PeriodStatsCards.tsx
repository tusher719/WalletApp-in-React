// resources/js/components/Budget/PeriodStatsCards.tsx
import React from 'react';
import { Calendar, TrendingDown, TrendingUp } from 'lucide-react';
import { PeriodStats } from './types';

interface PeriodStatsCardsProps {
    periodStats: PeriodStats;
}

export const PeriodStatsCards: React.FC<PeriodStatsCardsProps> = ({ periodStats }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">Total Days</h4>
                    <Calendar className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{periodStats.total_days}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">Days Elapsed</h4>
                    <TrendingDown className="w-4 h-4 text-orange-600" />
                </div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{periodStats.days_elapsed}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">Days Remaining</h4>
                    <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{periodStats.days_remaining}</p>
            </div>
        </div>
    );
};
