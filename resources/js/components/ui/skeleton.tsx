import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

/** Holds the place of something that is loading. Mark what it stands in with `aria-busy`. */
export function Skeleton({ className, shape, ...props }: ComponentProps<'span'> & { shape?: 'circle' }) {
    return <span aria-hidden="true" data-shape={shape} className={cn('ui-skeleton', className)} {...props} />;
}

const WIDTHS = ['42%', '30%', '54%', '36%', '48%'];

/** Rows of a list: an icon, two lines and an amount. */
export function RowsSkeleton({ rows = 6, joined }: { rows?: number; joined?: boolean }) {
    return <div className={cn('ui-skeleton-rows', joined && 'ui-skeleton-card')} data-joined={joined || undefined}>
        {Array.from({ length: rows }, (_, index) => <div key={index} className={cn('ui-skeleton-row', !joined && 'ui-skeleton-card')}>
            <Skeleton className="size-9 shrink-0 rounded-lg" />
            <div className="ui-skeleton-text">
                <Skeleton className="h-3.5" style={{ width: WIDTHS[index % WIDTHS.length] }} />
                <Skeleton className="h-3" style={{ width: WIDTHS[(index + 3) % WIDTHS.length] }} />
            </div>
            <Skeleton className="h-4 w-16" />
        </div>)}
    </div>;
}

/** Stands in for a page that takes long to open. */
export function PageSkeleton({ kind }: { kind: 'dashboard' | 'cards' | 'rows' }) {
    return <div className="ui-skeleton-page" role="status" aria-label="Loading the page">
        <div className="ui-skeleton-top">
            <div className="grid gap-2"><Skeleton className="h-6 w-40" /><Skeleton className="h-3.5 w-28" /></div>
            <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
        {kind !== 'rows' && <div className="ui-skeleton-card ui-skeleton-stats">
            {[0, 1, 2].map((index) => <div key={index}><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-6 w-3/4" /></div>)}
        </div>}
        {kind === 'dashboard' && <div className="ui-skeleton-pair">
            <div className="ui-skeleton-card">{[0, 1, 2, 3, 4].map((index) => <Skeleton key={index} className="h-4" style={{ width: WIDTHS[index] }} />)}</div>
            <div className="ui-skeleton-card"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-44 rounded-lg" /></div>
        </div>}
        {kind === 'cards' && <div className="ui-skeleton-grid">
            {[0, 1, 2, 3, 4, 5].map((index) => <div key={index} className="ui-skeleton-card">
                <div className="flex items-center gap-3"><Skeleton className="size-10 shrink-0 rounded-lg" /><div className="ui-skeleton-text"><Skeleton className="h-3.5" style={{ width: WIDTHS[index % 5] }} /><Skeleton className="h-3 w-1/3" /></div></div>
                <Skeleton className="h-2" /><Skeleton className="h-3.5 w-2/3" />
            </div>)}
        </div>}
        {kind === 'rows' && <RowsSkeleton rows={8} joined />}
    </div>;
}
