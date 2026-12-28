import type { CSSProperties } from 'react';

export type Tone = 'good' | 'warn' | 'bad' | 'muted';

/** How much is used or done. Without `value` it only shows that something is being worked on. */
export default function ProgressBar({ value, label, text, tone = 'good', size, mark, markTitle }: {
    /** 0 to 100, more is shown as full. */
    value?: number;
    /** Leave it out when the text beside the bar already says the same. */
    label?: string;
    /** What a screen reader says instead of the number. */
    text?: string;
    tone?: Tone; size?: 'large';
    /** A line across the bar, from 0 to 100. */
    mark?: number; markTitle?: string;
}) {
    const waiting = value === undefined;
    const percent = Math.min(100, Math.max(0, value ?? 0));
    const meaning = label ? { role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': waiting ? undefined : Math.round(percent), 'aria-valuetext': text } : { 'aria-hidden': true };
    return <span className="ui-progress" data-tone={tone} data-size={size} data-waiting={waiting || undefined} style={{ '--value': `${percent}%` } as CSSProperties} {...meaning}>
        <span />
        {mark !== undefined && <i style={{ left: `${mark}%` }} title={markTitle} />}
    </span>;
}
