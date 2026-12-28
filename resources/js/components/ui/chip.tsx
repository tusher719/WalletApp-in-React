import type { ReactNode } from 'react';

/** A short state or change beside a name or an amount. */
export default function Chip({ tone, children }: { tone?: 'good' | 'warn' | 'bad'; children: ReactNode }) {
    return <span className="ui-chip" data-tone={tone}>{children}</span>;
}
