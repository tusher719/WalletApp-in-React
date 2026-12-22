import { ChevronDown, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useMemo, useRef, useState, type ReactNode } from 'react';

export const walletGrid = 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

type Item = { name: string; status: string };

export function useWalletCollection<T extends Item>(items: T[], extraText?: (item: T) => string, nature?: (item: T) => string) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [sort, setSort] = useState('default');
    const [selectedNature, setSelectedNature] = useState('all');
    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase();
        const result = items.filter((item) =>
            (!query || `${item.name} ${extraText?.(item) ?? ''}`.toLowerCase().includes(query)) &&
            (status === 'all' || item.status === status) &&
            (selectedNature === 'all' || nature?.(item) === selectedNature),
        );
        if (sort !== 'default') result.sort((a, b) => (sort === 'az' ? 1 : -1) * a.name.localeCompare(b.name));
        return result;
    }, [items, search, status, sort, selectedNature, extraText, nature]);
    return { search, setSearch, status, setStatus, sort, setSort, selectedNature, setSelectedNature, filtered };
}

type CollectionControls = ReturnType<typeof useWalletCollection>;

export function CollectionDropdown({ label, value, onChange, options }: {
    label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[];
}) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    return <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
            <button ref={triggerRef} type="button" aria-label={label} className="group inline-flex min-w-24 items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-border dark:bg-secondary dark:text-neutral-200 dark:hover:bg-popover">
                {options.find((option) => option.value === value)?.label ?? 'All'}
                <ChevronDown className="h-4 w-4 text-neutral-500 transition-transform duration-200 ease-out group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
            </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="bottom" sideOffset={5} className="wallet-filter-menu min-w-32"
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
        <button type="button" onClick={onCreate} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90">
            <Plus className="h-4 w-4" />{createLabel}
        </button></div>
    </div>;
}

export function WalletCollectionToolbar({ controls, total, withNature = false, placeholder }: {
    controls: CollectionControls; total: number; withNature?: boolean; placeholder: string;
}) {
    const selectClass = 'rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 dark:border-border dark:bg-secondary dark:text-neutral-200';
    return <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-3 dark:border-border dark:bg-popover">
        <div className="flex flex-wrap gap-2">
            <label className="relative min-w-48 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input value={controls.search} onChange={(event) => controls.setSearch(event.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${selectClass} w-full pl-9`} />
            </label>
            <CollectionDropdown label="Filter by status" value={controls.status} onChange={controls.setStatus} options={[
                { value: 'all', label: 'All' }, { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' }, { value: 'archive', label: 'Archived' },
            ]} />
            {withNature && <CollectionDropdown label="Filter by nature" value={controls.selectedNature} onChange={controls.setSelectedNature} options={[
                { value: 'all', label: 'All' }, { value: 'must', label: 'Must' }, { value: 'need', label: 'Need' },
                { value: 'want', label: 'Want' }, { value: 'none', label: 'None' },
            ]} />}
            <CollectionDropdown label="Sort items" value={controls.sort} onChange={controls.setSort} options={[
                { value: 'default', label: 'Default' }, { value: 'az', label: 'Name A–Z' }, { value: 'za', label: 'Name Z–A' },
            ]} />
        </div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400" aria-live="polite">Showing {controls.filtered.length} of {total}</p>
    </div>;
}

export function WalletCard({ name, status, color, icon, children, onView, onEdit, onDelete }: {
    name: string; status: string; color?: string; icon: ReactNode; children?: ReactNode;
    onView: () => void; onEdit: () => void; onDelete: () => void;
}) {
    const shade = color || '#059669';
    const actionClass = 'inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-[3px] border-transparent bg-clip-padding text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-primary dark:text-neutral-300 dark:hover:bg-neutral-700';
    return <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-border dark:bg-card">
        <div className="relative h-14" style={{ background: `linear-gradient(135deg, ${shade}dd, ${shade}99)` }}>
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -right-5 -top-6 h-16 w-16 rounded-full bg-white/10" />
            </div>
            <span className={`absolute right-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold text-white ${status === 'active' ? 'bg-emerald-600' : 'bg-neutral-600'}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-white" />{status}
            </span>
            <div className="absolute -bottom-6 left-3 flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white text-white shadow-md dark:border-card"
                style={{ backgroundColor: shade }}>{icon}</div>
        </div>
        <div className="space-y-2.5 px-3 pt-0.5 pb-3">
            <div className="flex min-h-6 items-center pl-13">
                <h3 className="min-w-0 truncate text-sm font-bold text-neutral-900 dark:text-white" title={name}>{name}</h3>
            </div>
            {children}
            <div className="flex rounded-lg bg-neutral-100 dark:bg-popover">
                <button type="button" className={`${actionClass} flex-1 hover:text-emerald-600 dark:hover:text-emerald-400`} onClick={onView}><Eye className="h-3.5 w-3.5" />View</button>
                <span aria-hidden="true" className="pointer-events-none flex py-[3px]"><span className="border-l border-neutral-300 dark:border-neutral-600" /></span>
                <button type="button" className={`${actionClass} w-10 hover:text-amber-600 dark:hover:text-amber-400`} aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil className="h-3.5 w-3.5" /></button>
                <span aria-hidden="true" className="pointer-events-none flex py-[3px]"><span className="border-l border-neutral-300 dark:border-neutral-600" /></span>
                <button type="button" className={`${actionClass} w-10 hover:text-red-600 dark:hover:text-red-400`} aria-label={`Delete ${name}`} title="Delete" onClick={onDelete}><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
        </div>
    </article>;
}

export function WalletEmpty({ label, onCreate }: { label: string; onCreate?: () => void }) {
    return <div className="rounded-xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
        {onCreate && <button type="button" onClick={onCreate} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-600"><Plus className="h-4 w-4" />Create new</button>}
    </div>;
}
