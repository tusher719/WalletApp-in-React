import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { useCallback, useRef, useState } from 'react';
import { currentQuery } from './useFilters';

/** Brings back what was just deleted. */
function restore(ids: number[]) {
    router.post('/wallet/records/deleted/restore', { record_ids: ids }, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => notify.success(ids.length === 1 ? 'Transaction restored' : `${ids.length} transactions restored`),
        onError: () => notify.error('It could not be restored', 'You can still find it in Recently deleted.'),
    });
}

/** The server reports a failed save as a message, not as a validation error. With `deleted` the message offers to undo it. */
export function reportResult(page: { props: Record<string, unknown> }, success: string, deleted?: number[]) {
    const flash = page.props.flash as { error?: string } | undefined;
    if (flash?.error) notify.error(flash.error);
    else if (deleted) notify.undo(success, () => restore(deleted));
    else notify.success(success);
    return !flash?.error;
}

/** Selecting records and changing the selected ones together. `ids` are the records on screen. */
export function useRecords(ids: number[]) {
    const [chosen, setChosen] = useState<number[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    // Only what is on screen counts: nobody expects a hidden record to be deleted too.
    const selected = chosen.filter((id) => ids.includes(id));

    const onScreen = useRef(ids);
    onScreen.current = ids;
    const last = useRef<number | null>(null);

    const chooseMany = useCallback((many: number[], on: boolean) => {
        setChosen((current) => [...current.filter((id) => !many.includes(id)), ...(on ? many : [])]);
    }, []);
    /** With `range` (Shift held) everything since the one clicked before is chosen too. */
    const toggle = useCallback((id: number, range = false) => {
        const from = last.current === null ? -1 : onScreen.current.indexOf(last.current);
        const to = onScreen.current.indexOf(id);
        last.current = id;
        if (range && from >= 0) chooseMany(onScreen.current.slice(Math.min(from, to), Math.max(from, to) + 1), true);
        else setChosen((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));
    }, [chooseMany]);
    const clear = useCallback(() => setChosen([]), []);
    const toggleAll = () => setChosen(selected.length === ids.length ? [] : ids);

    const save = (name: string, data: Record<string, string>, success: string) => {
        router.post(route(name), { ...data, record_ids: selected, _filters: currentQuery() }, {
            preserveScroll: true,
            preserveState: true,
            onStart: () => setIsSaving(true),
            onSuccess: (page) => { if (reportResult(page, success, name === 'record.bulk-delete' ? selected : undefined)) clear(); },
            onError: () => notify.error('The transactions could not be changed'),
            onFinish: () => setIsSaving(false),
        });
    };

    return { selected, isSaving, toggle, chooseMany, toggleAll, clear, save };
}
