import AmountInput from '@/components/AmountInput';
import type { FilterChange, RecordFilters } from '@/hooks/useFilters';
import { RangeSlider } from '@mantine/core';
import { ArrowDownUp, ArrowRightLeft, CircleCheck, CreditCard, LayoutGrid, Search, Tag, WalletMinimal } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CollectionDropdown } from '../../../WalletCollection';
import type { Category, Named } from '../../types';
import { MultiSelect, type MultiSelectOption } from '../UI/multi-select';

const MAX_AMOUNT = 100000;

const typeOptions = [
    { value: 'income', label: 'Income', icon: 'TrendingUp' },
    { value: 'expense', label: 'Expense', icon: 'TrendingDown' },
    { value: 'transfer', label: 'Transfer', icon: 'ArrowRightLeft' },
];

const statusOptions = [
    { value: 'completed', label: 'Completed', icon: 'CheckCircle2' },
    { value: 'pending', label: 'Pending', icon: 'Clock' },
    { value: 'cancelled', label: 'Cancelled', icon: 'XCircle' },
];

const paymentOptions = [
    { value: 'cash', label: 'Cash', icon: 'Banknote' },
    { value: 'card', label: 'Card', icon: 'CreditCard' },
    { value: 'bank_transfer', label: 'Bank transfer', icon: 'Building2' },
    { value: 'mobile_banking', label: 'Mobile banking', icon: 'Smartphone' },
    { value: 'check', label: 'Check', icon: 'FileCheck' },
    { value: 'other', label: 'Other', icon: 'MoreHorizontal' },
];

const sortOptions = [
    { value: 'time_newest', label: 'Newest first' },
    { value: 'time_oldest', label: 'Oldest first' },
    { value: 'amount_highest', label: 'Highest amount' },
    { value: 'amount_lowest', label: 'Lowest amount' },
];

const named = (items: Named[]): MultiSelectOption[] => items.map(({ id, name, icon, color }) => ({ value: String(id), label: name, icon, color }));

function Field({ label, children }: { label: string; children: ReactNode }) {
    return <div className="rec-field"><span>{label}</span>{children}</div>;
}

/** The slider is for a rough choice. The two fields take an exact amount, also above the end of the slider. */
function AmountRange({ min, max, onChange }: { min: string; max: string; onChange: (change: FilterChange) => void }) {
    const [draft, setDraft] = useState({ min, max });
    useEffect(() => setDraft({ min, max }), [min, max]);

    const save = ({ min: from, max: to } = draft) => {
        const swapped = from && to && Number(from) > Number(to);
        const next = swapped ? { min: to, max: from } : { min: from, max: to };
        setDraft(next);
        if (next.min !== min || next.max !== max) onChange({ amount_min: next.min, amount_max: next.max });
    };
    const fromSlider = ([from, to]: [number, number]) => ({ min: from > 0 ? String(from) : '', max: to < MAX_AMOUNT ? String(to) : '' });

    return <div className="rec-range">
        <p><span>Amount range</span><small>BDT</small></p>
        <RangeSlider min={0} max={MAX_AMOUNT} step={500} minRange={0} size="sm" color="var(--primary)" label={null}
            thumbFromLabel="Lowest amount" thumbToLabel="Highest amount"
            value={[Math.min(Number(draft.min) || 0, MAX_AMOUNT), Math.min(Number(draft.max) || MAX_AMOUNT, MAX_AMOUNT)]}
            onChange={(value) => setDraft(fromSlider(value))} onChangeEnd={(value) => save(fromSlider(value))} />
        <p aria-hidden="true"><small>৳0</small><small>৳{MAX_AMOUNT.toLocaleString('en-BD')}+</small></p>
        <div>
            {(['min', 'max'] as const).map((key) => <AmountInput key={key} value={draft[key]}
                placeholder={key === 'min' ? 'Min ৳' : 'Max ৳'} aria-label={key === 'min' ? 'Lowest amount' : 'Highest amount'}
                onChange={(value) => setDraft({ ...draft, [key]: value })}
                onBlur={() => save()} onKeyDown={(event) => event.key === 'Enter' && save()} />)}
        </div>
    </div>;
}

/** `report` leaves out what makes no sense for totals: the type, the status and the order. `children` come first. */
export default function SearchAndFilters({ filters, accounts, categories, tags, onChange, report = false, children }: {
    filters: RecordFilters; accounts: Named[]; categories: Category[]; tags: Named[]; onChange: (change: FilterChange) => void; report?: boolean; children?: ReactNode;
}) {
    const categoryOptions = useMemo<MultiSelectOption[]>(() => categories.flatMap((category) => [
        { value: `cat_${category.id}`, label: `${category.name} (${category.count ?? 0})`, icon: category.category_icon, color: category.color, isCategory: true },
        ...[...(category.subcategories ?? [])].sort((a, b) => a.name.localeCompare(b.name))
            .map((sub) => ({ value: `sub_${sub.id}`, label: sub.name, icon: sub.subcat_icon, color: sub.color, isSubcategory: true })),
    ]), [categories]);

    const pickCategories = (values: (string | number)[]) => {
        const ids = (prefix: string) => values.map(String).filter((value) => value.startsWith(prefix)).map((value) => value.slice(4));
        onChange({ category_id: ids('cat_'), subcategory_id: ids('sub_') });
    };
    const list = (key: 'type' | 'status' | 'account_id' | 'tag_ids' | 'payment_method') => ({
        selected: filters[key], onChange: (values: (string | number)[]) => onChange({ [key]: values.map(String) }),
    });

    return <div className="rec-filters">
        {children}
        <label className="col-search">
            <Search aria-hidden="true" />
            <input type="search" value={filters.search} onChange={(event) => onChange({ search: event.target.value })} placeholder="Search notes, tags..." aria-label="Search transactions" />
        </label>
        {!report && <Field label="Type"><MultiSelect icon={<ArrowRightLeft aria-hidden="true" />} options={typeOptions} placeholder="All types" {...list('type')} /></Field>}
        {!report && <Field label="Status"><MultiSelect icon={<CircleCheck aria-hidden="true" />} options={statusOptions} placeholder="All statuses" {...list('status')} /></Field>}
        <Field label="Account"><MultiSelect icon={<WalletMinimal aria-hidden="true" />} options={named(accounts)} placeholder="All accounts" {...list('account_id')} /></Field>
        <Field label="Category"><MultiSelect icon={<LayoutGrid aria-hidden="true" />} options={categoryOptions} placeholder="All categories" onChange={pickCategories}
            selected={[...filters.category_id.map((id) => `cat_${id}`), ...filters.subcategory_id.map((id) => `sub_${id}`)]} /></Field>
        {tags.length > 0 && <Field label="Tags"><MultiSelect icon={<Tag aria-hidden="true" />} options={named(tags)} placeholder="All tags" {...list('tag_ids')} /></Field>}
        <Field label="Payment method"><MultiSelect icon={<CreditCard aria-hidden="true" />} options={paymentOptions} placeholder="All methods" {...list('payment_method')} /></Field>
        <AmountRange min={filters.amount_min} max={filters.amount_max} onChange={onChange} />
        {!report && <Field label="Sort"><CollectionDropdown icon={<ArrowDownUp aria-hidden="true" />} label="Sort" value={filters.sort_by} onChange={(sort_by) => onChange({ sort_by })} options={sortOptions} /></Field>}
    </div>;
}
