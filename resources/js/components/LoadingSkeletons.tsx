import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({
    rows = 5,
    columns = 5,
}) => {
    return (
        <div className="w-full space-y-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
            {/* Header row */}
            <div className="flex gap-4 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                {Array.from({ length: columns }).map((_, i) => (
                    <Skeleton key={`head-${i}`} className="h-5 flex-1 rounded-md" />
                ))}
            </div>
            {/* Data rows */}
            {Array.from({ length: rows }).map((_, r) => (
                <div key={`row-${r}`} className="flex items-center gap-4 py-2">
                    {Array.from({ length: columns }).map((_, c) => (
                        <Skeleton
                            key={`cell-${r}-${c}`}
                            className={`h-4 rounded-md ${
                                c === 0 ? 'w-1/4' : c === columns - 1 ? 'w-16' : 'flex-1'
                            }`}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: count }).map((_, i) => (
                <div
                    key={`card-${i}`}
                    className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white/70 dark:bg-neutral-900/70 backdrop-blur-sm space-y-4 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-4 w-28 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-lg" />
                    </div>
                    <Skeleton className="h-8 w-36 rounded-lg" />
                    <div className="flex items-center gap-2 pt-1">
                        <Skeleton className="h-3 w-16 rounded" />
                        <Skeleton className="h-3 w-24 rounded" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export const ListSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
    return (
        <div className="space-y-3">
            {Array.from({ length: count }).map((_, i) => (
                <div
                    key={`list-${i}`}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
                >
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-32 rounded" />
                            <Skeleton className="h-3 w-20 rounded" />
                        </div>
                    </div>
                    <div className="text-right space-y-1.5">
                        <Skeleton className="h-4 w-16 rounded ml-auto" />
                        <Skeleton className="h-3 w-12 rounded ml-auto" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export const PageSkeleton: React.FC = () => {
    return (
        <div className="space-y-6 p-6 animate-pulse">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48 rounded-lg" />
                    <Skeleton className="h-4 w-64 rounded-md" />
                </div>
                <Skeleton className="h-10 w-32 rounded-lg" />
            </div>
            <CardSkeleton count={3} />
            <TableSkeleton rows={6} columns={4} />
        </div>
    );
};
