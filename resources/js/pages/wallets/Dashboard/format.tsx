import Chip from '@/components/ui/chip';
import { formatDate, formatRange } from '@/lib/preferences';
import dayjs from 'dayjs';

export function amountText(value: number, exact = false) {
    return Math.abs(Number(value) || 0).toLocaleString('en-BD', { maximumFractionDigits: exact ? 2 : 0 });
}

export function shortAmount(value: number) {
    const abs = Math.abs(value);
    if (abs >= 1000) return `${value < 0 ? '−' : ''}${+(abs / 1000).toFixed(1)}K`;
    return `${value < 0 ? '−' : ''}${Math.round(abs)}`;
}

/** `sign="auto"` marks negatives only; pass a sign when the direction is known from context. `exact` keeps the paisa. */
export function Money({ value, sign = 'auto', exact = false }: { value: number; sign?: 'auto' | 'none' | '+' | '−'; exact?: boolean }) {
    const prefix = sign === 'auto' ? (Number(value) < 0 ? '−' : '') : sign === 'none' ? '' : sign;
    return (
        <span className="dash-money">
            {prefix}
            <span className="dash-taka">৳</span>
            {amountText(value, exact)}
        </span>
    );
}

export function shareText(share: number) {
    if (share <= 0) return '0%';
    if (share < 1) return '<1%';
    // Never 100% while something else has a part too.
    return `${share < 100 ? Math.min(99, Math.round(share)) : 100}%`;
}

export function periodTitle(start: string, end: string) {
    const from = dayjs(start);
    const to = dayjs(end);
    if (!start || !end || !from.isValid() || !to.isValid()) return 'Dashboard';
    if (from.isSame(to, 'day')) return formatDate(from);

    const wholeMonths = from.date() === 1 && to.isSame(to.endOf('month'), 'day');
    if (wholeMonths && from.isSame(to, 'month')) return from.format('MMMM YYYY');
    if (wholeMonths && from.month() === 0 && to.month() === 11 && from.isSame(to, 'year')) return from.format('YYYY');
    return formatRange(from, to);
}

export function dayTitle(date: string) {
    const day = dayjs(date);
    if (day.isSame(dayjs(), 'day')) return 'Today';
    if (day.isSame(dayjs().subtract(1, 'day'), 'day')) return 'Yesterday';
    return day.isSame(dayjs(), 'year') ? `${day.format('ddd')}, ${formatDate(day, false)}` : formatDate(day);
}

function percentText(value: number) {
    return `${value > 0 ? '+' : '−'}${Math.abs(value).toLocaleString('en-BD', { maximumFractionDigits: 1 })}%`;
}

export function Change({ value, goodWhenUp }: { value: number; goodWhenUp: boolean }) {
    if (!value) return <>Same as last period</>;
    return (
        <>
            <Chip tone={value > 0 === goodWhenUp ? 'good' : 'bad'}>{percentText(value)}</Chip> vs last period
        </>
    );
}
