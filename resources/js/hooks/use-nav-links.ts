import { usePage } from '@inertiajs/react';

const RECORDS = '/wallet/records';

/** Records opens with the filters used last, which useFilters keeps in the browser. */
function recordsUrl() {
    try {
        const filters = JSON.parse(localStorage.getItem('records_filters') ?? '{}') as Record<string, string | string[]>;
        const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value?.length).map(([key, value]) => [key, String(value)])).toString();
        return query ? `${RECORDS}?${query}` : RECORDS;
    } catch {
        return RECORDS;
    }
}

/** What the sidebar and the top menu need to know about a link of lib/navigation. */
export function useNavLinks() {
    const { url } = usePage();
    const isCurrent = (href: string) => `${url.split('?')[0]}/`.startsWith(`${href}/`);
    const hrefOf = (href: string) => (href !== RECORDS ? href : isCurrent(RECORDS) ? url : recordsUrl());
    return { isCurrent, hrefOf };
}
