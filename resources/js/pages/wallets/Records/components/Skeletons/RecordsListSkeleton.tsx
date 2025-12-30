// resources/js/pages/wallets/Records/components/Skeletons/RecordsListSkeleton.tsx
import React from 'react';
import RecordCardSkeleton from './RecordCardSkeleton';

interface Props {
    count?: number;
}

export default function RecordsListSkeleton({ count = 10 }: Props) {
    return (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {Array.from({ length: count }).map((_, index) => (
                <RecordCardSkeleton key={index} />
            ))}
        </div>
    );
}
