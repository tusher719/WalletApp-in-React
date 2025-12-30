// resources/js/pages/wallets/Records/components/Skeletons/StatsCardSkeleton.tsx
import React from 'react';
import { Skeleton } from '../UI/skeleton';

export default function StatsCardSkeleton() {
    return (
        <div className="p-4 lg:p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-10 w-10 rounded-full" />
            </div>

            {/* Main Stats */}
            <div className="space-y-3">
                <Skeleton className="h-8 w-32" />

                {/* Three Column Stats */}
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="space-y-2">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-5 w-20" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-5 w-20" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-5 w-20" />
                    </div>
                </div>
            </div>
        </div>
    );
}
