import { useMemo } from 'react';
import { Clock } from 'lucide-react';

interface TimeAgoProps {
    date: string | Date | undefined;
    label?: string;
    className?: string;
    showIcon?: boolean;
}

export function formatTimeAgo(input: string | Date | undefined): string {
    if (!input) return 'Just now';

    const date = typeof input === 'string' ? new Date(input) : input;
    if (isNaN(date.getTime())) return 'Recently';

    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 30) return 'Just now';
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
}

export default function TimeAgo({ date, label = 'Updated', className = '', showIcon = true }: TimeAgoProps) {
    const timeString = useMemo(() => formatTimeAgo(date), [date]);

    if (!date) return null;

    return (
        <span
            className={`inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400 ${className}`}
            title={typeof date === 'string' ? date : date.toISOString()}
        >
            {showIcon && <Clock className="h-3 w-3 opacity-70" />}
            <span>
                {label} {timeString}
            </span>
        </span>
    );
}
