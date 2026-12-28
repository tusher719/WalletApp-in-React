// resources/js/pages/wallets/Records/Components/UI/SkeletonLoader.tsx
// VERSION: 1.0 - Reusable Loading Skeleton
// LAST UPDATED: 2025-01-16
// PURPOSE: Shows animated loading state while data is being fetched

import React from 'react';
import { Card } from '@/components/ui/card';

interface SkeletonLoaderProps {
    count?: number; // Number of skeleton cards to show
}

export default function SkeletonLoader({ count = 3 }: SkeletonLoaderProps) {
    return (
        <div className="space-y-2">
            {Array.from({ length: count }).map((_, index) => (
                <Card key={index} className="p-3">
                    <div className="flex items-start gap-3">
                        {/* Icon Skeleton */}
                        <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />

                        {/* Content Skeleton */}
                        <div className="flex-1 space-y-2">
                            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                            <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                        </div>

                        {/* Amount Skeleton */}
                        <div className="h-6 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                    </div>
                </Card>
            ))}
        </div>
    );
}
