import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { savePreferences } from '@/hooks/use-save-preferences';
import { parseFilters, toQuery, type FilterChange, type RecordFilters } from '@/hooks/useFilters';
import type { SavedFilter } from '@/lib/preferences';
import type { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { Bookmark, Check, ChevronDown, Save, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { Category, Named } from '../../types';

const MAX_FILTERS = 20;

/** What is saved: everything but the dates and the order. A report has no filter for the type and the status. */
function queryOf(filters: RecordFilters, report: boolean) {
    return toQuery({ ...filters, start_date: '', end_date: '', sort_by: '', ...(report && { type: [], status: [] }) });
}
/** The same choice made in another order is the same filter. */
const keyOf = (query: Record<string, string>) => JSON.stringify(Object.entries(query).map(([key, value]) => [key, key === 'search' ? value : value.split(',').sort().join()]).sort());

/** Filters saved under a name, in the preferences of the account. Transactions and Analytics (`report`) share them. */
export default function SavedFilters({ report = false, filters, accounts, categories, tags, onChange }: {
    report?: boolean; filters: RecordFilters; accounts: Named[]; categories: Category[]; tags: Named[]; onChange: (change: FilterChange) => void;
}) {
    const all = usePage<SharedData>().props.auth.user.preferences.saved_filters;
    const ownQuery = (item: SavedFilter) => queryOf(parseFilters(item.query), report);
    // One with only a type or a status would do nothing in a report.
    const saved = all.filter((item) => Object.keys(ownQuery(item)).length > 0);
    const [open, setOpen] = useState(false);
    const [name, setName] = useState<string | null>(null);

    const query = queryOf(filters, report);
    const empty = Object.keys(query).length === 0;
    const active = empty ? undefined : saved.find((item) => keyOf(ownQuery(item)) === keyOf(query));
    const title = name?.trim() ?? '';
    const replaces = all.some((item) => item.name.toLowerCase() === title.toLowerCase());

    const apply = (item: SavedFilter) => {
        // An account, category or tag may have been deleted since.
        const keep = (ids: string[], items: { id: number }[]) => ids.filter((id) => items.some((one) => String(one.id) === id));
        const { type, status, search, account_id, category_id, subcategory_id, tag_ids, payment_method, amount_min, amount_max } = parseFilters(item.query);
        onChange({
            search, payment_method, amount_min, amount_max, ...(!report && { type, status }),
            account_id: keep(account_id, accounts),
            category_id: keep(category_id, categories),
            subcategory_id: keep(subcategory_id, categories.flatMap((category) => category.subcategories ?? [])),
            tag_ids: keep(tag_ids, tags),
        });
        setOpen(false);
    };
    const save = (event: FormEvent) => {
        event.preventDefault();
        if (!title || empty) return;
        const others = all.filter((item) => item.name.toLowerCase() !== title.toLowerCase());
        savePreferences({ saved_filters: [...others, { name: title, query }] }, 'Filter saved');
        setName(null);
    };
    const remove = (item: SavedFilter) => savePreferences({ saved_filters: all.filter((one) => one !== item) }, 'Filter deleted');

    const full = all.length >= MAX_FILTERS;
    const hint = empty ? 'Choose some filters first' : active ? 'Already saved' : 'Save these filters';
    return <div className="rec-field rec-saved">
        <span>My filter</span>
        <div>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger className="col-dropdown" aria-label={`My filter, ${active?.name ?? 'none chosen'}`}>
                    <Bookmark aria-hidden="true" /><span data-empty={!active || undefined}>{active?.name ?? 'Select filter'}</span><ChevronDown aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent align="start" className="rec-saved-list">
                    {saved.length === 0 ? <p>No saved filters yet. Choose some filters, then save them with the button on the right.</p>
                        : <ul>{saved.map((item) => <li key={item.name}>
                            <button type="button" aria-pressed={item === active} onClick={() => apply(item)}><span>{item.name}</span>{item === active && <Check aria-hidden="true" />}</button>
                            <button type="button" aria-label={`Delete ${item.name}`} title="Delete" onClick={() => remove(item)}><Trash2 aria-hidden="true" /></button>
                        </li>)}</ul>}
                </PopoverContent>
            </Popover>
            <button type="button" className="rec-button" disabled={empty || !!active} aria-label={hint} title={hint} aria-expanded={name !== null} onClick={() => setName(name === null ? '' : null)}><Save aria-hidden="true" /></button>
        </div>
        {name !== null && !empty && !active && <form onSubmit={save}>
            <input autoFocus value={name} maxLength={40} placeholder="Name of this filter" aria-label="Name of this filter" onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); setName(null); } }} />
            <button type="submit" className="rec-button" data-primary disabled={!title || (full && !replaces)}>{replaces ? 'Replace' : 'Save'}</button>
            {full && !replaces && <small>You have {MAX_FILTERS} saved filters. Delete one first.</small>}
        </form>}
    </div>;
}
