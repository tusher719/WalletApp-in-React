// resources/js/pages/wallets/Records/components/Skeletons/RecordCardSkeleton.tsx
import React from 'react';
import { Skeleton } from '../UI/skeleton';

export default function RecordCardSkeleton() {
    return (
        <div className="flex items-center gap-3 p-3 border-b border-gray-200 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            {/* Checkbox */}
            <Skeleton className="h-4 w-4 rounded flex-shrink-0" />

            {/* Date Badge */}
            <div className="flex flex-col items-center gap-0.5 w-12 flex-shrink-0">
                <Skeleton className="h-5 w-8" />
                <Skeleton className="h-3 w-10" />
            </div>

            {/* Icon */}
            <Skeleton className="h-10 w-10 rounded-sm flex-shrink-0" />

            {/* Main Content */}
            <div className="flex-1 min-w-0 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
            </div>

            {/* Tags */}
            <div className="hidden md:flex gap-1.5 flex-shrink-0">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
            </div>

            {/* Time */}
            <div className="hidden sm:block flex-shrink-0">
                <Skeleton className="h-4 w-16" />
            </div>

            {/* Amount */}
            <div className="flex-shrink-0">
                <Skeleton className="h-6 w-24" />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-1.5 flex-shrink-0">
                <Skeleton className="h-8 w-8 rounded-sm" />
                <Skeleton className="h-8 w-8 rounded-sm" />
                <Skeleton className="h-8 w-8 rounded-sm" />
            </div>
        </div>
    );
}
