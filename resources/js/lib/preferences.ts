import dayjs, { type ConfigType } from 'dayjs';

/** How a date looks, and the same without its year. The server allows these too: User::DATE_FORMATS. */
export const DATE_FORMATS = {
    'D MMM YYYY': 'D MMM',
    'MMM D, YYYY': 'MMM D',
    'DD/MM/YYYY': 'DD/MM',
    'YYYY-MM-DD': 'MM-DD',
} as const;

/** Filters of Transactions and Analytics under a name. A list is written as in the address: "1,2". */
export type SavedFilter = { name: string; query: Record<string, string> };

export interface Preferences {
    default_account_id: number | null;
    /** 0 is Sunday, 1 Monday and 6 Saturday. */
    week_start: 0 | 1 | 6;
    date_format: keyof typeof DATE_FORMATS;
    /** A drawn cover from Cover.tsx, or "picture". */
    cover: string;
    saved_filters: SavedFilter[];
}

let current: Preferences = { default_account_id: null, week_start: 6, date_format: 'D MMM YYYY', cover: 'waves', saved_filters: [] };

/** app.tsx sets these before every page is drawn, so plain functions can use them too. */
export const setPreferences = (preferences?: Preferences) => {
    if (preferences) current = preferences;
};
export const preferences = () => current;

export const formatDate = (date: ConfigType, withYear = true) =>
    dayjs(date).format(withYear ? current.date_format : DATE_FORMATS[current.date_format]);

/** "3 – 9 Dec 2026" would be shorter, but does not work for every format. */
export function formatRange(from: ConfigType, to: ConfigType) {
    if (dayjs(from).isSame(to, 'day')) return formatDate(from);
    const named = current.date_format.includes('MMM');
    return `${formatDate(from, !named || !dayjs(from).isSame(to, 'year'))} – ${formatDate(to)}`;
}

/** The first day of the week that this day is in. */
export function startOfWeek(date: ConfigType = dayjs(), weekStart: number = current.week_start) {
    const day = dayjs(date).startOf('day');
    return day.subtract((day.day() - weekStart + 7) % 7, 'day');
}
