import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { textOn } from '@/hooks/use-appearance';
import { ChevronDown, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import '../../../css/collection.css';
import IconDisplay from './Category/IconDisplay';

const FALLBACK_COLOR = '#64748b';

type Item = { name: string; status: string; records_count?: number };

interface Fields<T> {
    /** Extra text the search looks at, besides the name. */
    text?: (item: T) => string;
    nature?: (item: T) => string;
    type?: (item: T) => string;
}

export function useWalletCollection<T extends Item>(items: T[], { text, nature, type }: Fields<T> = {}) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [sort, setSort] = useState('default');
    const [selectedNature, setSelectedNature] = useState('all');
    const [selectedType, setSelectedType] = useState('all');

    const query = search.trim().toLowerCase();
    const filtered = items.filter(
        (item) =>
            (!query || `${item.name} ${text?.(item) ?? ''}`.toLowerCase().includes(query)) &&
            (status === 'all' || item.status === status) &&
            (selectedNature === 'all' || nature?.(item) === selectedNature) &&
            (selectedType === 'all' || type?.(item) === selectedType),
    );
    // Whatever the order, items no longer in use come last.
    const retired = (item: T) => Number(item.status !== 'active');
    filtered.sort((a, b) => {
        if (retired(a) !== retired(b)) return retired(a) - retired(b);
        if (sort === 'used') return (b.records_count ?? 0) - (a.records_count ?? 0);
        if (sort === 'default') return 0;
        return (sort === 'az' ? 1 : -1) * a.name.localeCompare(b.name);
    });

    return {
        search, setSearch, status, setStatus, sort, setSort, selectedNature, setSelectedNature, selectedType, setSelectedType, filtered,
    };
}

type CollectionControls = ReturnType<typeof useWalletCollection>;

/** `prefix` names the filter on the button itself, so that two of them never both read "All". */
export function CollectionDropdown({ label, prefix, value, onChange, options }: {
    label: string; prefix?: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[];
}) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const selected = options.find((option) => option.value === value)?.label ?? 'All';
    return <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <button ref={triggerRef} type="button" aria-label={`${label}: ${selected}`} className="col-dropdown group">
                <span>{prefix && <small>{prefix}</small>}{selected}</span>
                <ChevronDown className="h-4 w-4 transition-transform duration-200 ease-out group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="bottom" sideOffset={5} className="wallet-filter-menu min-w-[max(8rem,var(--radix-dropdown-menu-trigger-width))]"
            onCloseAutoFocus={(event) => {
                event.preventDefault();
                const active = document.activeElement;
                if (active === document.body || active?.closest('[role="menu"]')) {
                    triggerRef.current?.focus({ preventScroll: true });
                }
            }}>
            <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
                {options.map((option) => <DropdownMenuRadioItem key={option.value} value={option.value}
                    className="wallet-filter-option pl-2 transition-colors [&>span]:hidden">
                    {option.label}
                </DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>;
}

export function WalletCollectionHeader({ title, description, createLabel, onCreate, actions }: {
    title: string; description: string; createLabel: string; onCreate: () => void; actions?: ReactNode;
}) {
    return <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">{title}</h1>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">{actions}
            <button type="button" onClick={onCreate} className="col-create bg-primary hover:bg-primary/90">
                <Plus className="h-4 w-4" />{createLabel}
            </button>
        </div>
    </div>;
}

/** Page title, search, filters and the create button in one row; `item` is what the button adds. */
export function WalletCollectionToolbar({ title, description, item, onCreate, controls, withType = false, withNature = false, withArchive = false, placeholder }: {
    title: string; description: string; item: string; onCreate: () => void;
    controls: CollectionControls; withType?: boolean; withNature?: boolean; withArchive?: boolean; placeholder: string;
}) {
    return <div className="col-toolbar">
        <div className="col-bar" data-type={withType || undefined}>
            <div className="col-title">
                <h1>{title}</h1>
                <p>{description}</p>
            </div>
            <span className="col-spacer" />
            <label className="col-search">
                <Search aria-hidden="true" />
                <input type="search" value={controls.search} onChange={(event) => controls.setSearch(event.target.value)} placeholder="Search" aria-label={placeholder} />
            </label>
            {withType && <CollectionDropdown label="Type" prefix="Type" value={controls.selectedType} onChange={controls.setSelectedType} options={[
                { value: 'all', label: 'Any' }, { value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }, { value: 'transfer', label: 'Transfer' },
            ]} />}
            <CollectionDropdown label="Status" prefix="Status" value={controls.status} onChange={controls.setStatus} options={[
                { value: 'all', label: 'Any' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' },
                ...(withArchive ? [{ value: 'archive', label: 'Archived' }] : []),
            ]} />
            {withNature && <CollectionDropdown label="Nature" prefix="Nature" value={controls.selectedNature} onChange={controls.setSelectedNature} options={[
                { value: 'all', label: 'Any' }, { value: 'must', label: 'Must' }, { value: 'need', label: 'Need' },
                { value: 'want', label: 'Want' }, { value: 'none', label: 'None' },
            ]} />}
            <CollectionDropdown label="Sort" prefix="Sort" value={controls.sort} onChange={controls.setSort} options={[
                { value: 'default', label: 'Newest' }, { value: 'used', label: 'Most used' }, { value: 'az', label: 'Name A–Z' }, { value: 'za', label: 'Name Z–A' },
            ]} />
            <button type="button" onClick={onCreate} aria-label={`Add ${item}`} title={`Add ${item}`} className="col-create bg-primary hover:bg-primary/90">
                <Plus className="h-4 w-4" />Add
            </button>
        </div>
    </div>;
}

export function ItemIcon({ icon, color, small = false }: { icon?: string; color?: string; small?: boolean }) {
    const background = /^#[0-9a-f]{6}$/i.test(color ?? '') ? color! : FALLBACK_COLOR;
    return <span className="col-icon" data-small={small || undefined} style={{ background, color: textOn(background) } as CSSProperties}>
        <IconDisplay iconName={icon || 'Tag'} size={small ? 'sm' : 'md'} showTooltip={false} />
    </span>;
}

const STATUS_LABEL: Record<string, string> = { active: 'Active', inactive: 'Inactive', archive: 'Archived' };

/** Only for items no longer in use: marking every active one as active says nothing. */
export function StatusBadge({ status }: { status: string }) {
    return status === 'active' ? null : <span className="col-status">{STATUS_LABEL[status] ?? status}</span>;
}

/** One category, subcategory or tag. The name opens the details, and its click area covers the whole item. */
export function WalletItem({ name, meta, icon, color, status, row = false, children, onView, onEdit, onDelete }: {
    name: string; meta: ReactNode; icon?: string; color?: string; status: string; row?: boolean; children?: ReactNode;
    onView: () => void; onEdit: () => void; onDelete: () => void;
}) {
    return <article className={row ? 'col-item col-item--row' : 'col-item'} data-retired={status !== 'active' || undefined}>
        <div className="col-item-main">
            <ItemIcon icon={icon} color={color} small={row} />
            <div className="col-item-text">
                <div className="col-item-name">
                    <button type="button" onClick={onView} title={name}>{name}</button>
                    <StatusBadge status={status} />
                </div>
                <p>{meta}</p>
            </div>
            <div className="col-item-actions">
                <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </div>
        {children}
    </article>;
}

export function WalletEmpty({ label, onCreate, createLabel = 'Create new' }: { label: string; onCreate?: () => void; createLabel?: string }) {
    return <div className="col-empty">
        <p>{label}</p>
        {onCreate && <button type="button" onClick={onCreate}><Plus aria-hidden="true" />{createLabel}</button>}
    </div>;
}

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

export const usageText = (count?: number) => (count ? plural(count, 'transaction') : 'Not used yet');

/** "none" is the default nature and says nothing worth showing. */
export const natureText = (nature?: string) => (nature && nature !== 'none' ? nature[0].toUpperCase() + nature.slice(1) : '');
