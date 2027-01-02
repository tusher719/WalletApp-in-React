import ConfirmDialog from '@/components/ui/confirm-dialog';
import Pagination from '@/components/ui/pagination';
import { RowsSkeleton } from '@/components/ui/skeleton';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { countFilters, currentQuery, useFilters } from '@/hooks/useFilters';
import { reportResult, useRecords } from '@/hooks/useRecords';
import { useSlow } from '@/hooks/use-slow';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { lazy, Suspense, useCallback, useEffect, useState, type ComponentProps } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/records.css';
import { Money, dayTitle } from '../Dashboard/format';
import { WalletEmpty, plural } from '../WalletCollection';
import BulkActionToolbar from './components/Bulk/BulkActionToolbar';
import FilterSide from './components/Filters/FilterSide';
import SavedFilters from './components/Filters/SavedFilters';
import SearchAndFilters from './components/Filters/SearchAndFilters';
import ShowModal from './components/Modals/ShowModal';
import RecordsList from './components/Records/RecordsList';
import RecordTotals from './components/Stats/RecordTotals';
import type { PastExport } from './components/UI/ExportMenu';
import PageHeader from './components/UI/PageHeader';
import { recordSign, recordTitle, type Category, type DayTotals, type Named, type RecordPage, type Density, type Totals, type WalletRecord } from './types';

const CreateModal = lazy(() => import('./components/Modals/CreateModal'));
const EditModal = lazy(() => import('./components/Modals/EditModal'));

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Transactions', href: '/wallet/records' }];

interface Props {
    records: RecordPage;
    totals: Totals | null;
    dayTotals: DayTotals;
    accounts: Named[];
    categories: Category[];
    tags: Named[];
    templates?: Named[];
    noteSuggestions?: string[];
    filters: Record<string, unknown>;
    exportHistory?: PastExport[];
    shown?: WalletRecord | null;
}

type Open = { mode: 'create'; template?: Named; copy?: WalletRecord } | { mode: 'show' | 'edit' | 'delete'; record: WalletRecord } | null;

export default function Index({ records, totals, dayTotals, accounts, categories, tags, templates = [], noteSuggestions = [], filters: serverFilters, exportHistory = [], shown }: Props) {
    const { filters, isLoading, change, clear } = useFilters(serverFilters);
    const selection = useRecords(records.data.map((record) => record.id));
    const slow = useSlow(isLoading);
    const [open, setOpen] = useState<Open>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [density, setDensity] = useState<Density>(() => (localStorage.getItem('records_density') as Density) || 'roomy');
    const changeDensity = (next: Density) => { setDensity(next); localStorage.setItem('records_density', next); };
    const [deleting, setDeleting] = useState(false);
    const close = useCallback(() => setOpen(null), []);

    // A template's "use" link opens the form with that template.
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const template = params.get('open_create') === '1' && templates.find(({ id }) => id === Number(params.get('template_id')));
        if (template) {
            setOpen({ mode: 'create', template });
            window.history.replaceState(window.history.state, '', window.location.pathname);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // The link of one transaction opens its details.
    useEffect(() => { if (shown) setOpen({ mode: 'show', record: shown }); }, [shown]);

    const show = useCallback((record: WalletRecord) => setOpen({ mode: 'show', record }), []);
    const copy = useCallback((record: WalletRecord) => setOpen({ mode: 'create', copy: record }), []);
    const edit = useCallback((record: WalletRecord) => setOpen({ mode: 'edit', record }), []);
    const askDelete = useCallback((record: WalletRecord) => setOpen({ mode: 'delete', record }), []);

    const remove = (record: WalletRecord) => router.delete(route('record.destroy', record.id), {
        data: { _filters: currentQuery() },
        preserveScroll: true,
        preserveState: true,
        onStart: () => setDeleting(true),
        onSuccess: (page) => { if (reportResult(page, 'Transaction deleted', [record.id])) close(); },
        onError: () => notify.error('The transaction could not be deleted'),
        onFinish: () => setDeleting(false),
    });

    const filterCount = countFilters(filters);
    const filtered = filterCount > 0 || !!filters.search || !!filters.start_date;
    const panel = <SearchAndFilters filters={filters} accounts={accounts} categories={categories} tags={tags} onChange={change}>
        <SavedFilters filters={filters} accounts={accounts} categories={categories} tags={tags} onChange={change} />
    </SearchAndFilters>;
    const lists = { accounts, categories, tags, noteSuggestions } as unknown as Pick<ComponentProps<typeof CreateModal>, 'accounts' | 'categories' | 'tags' | 'noteSuggestions'>;

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Transactions" />

        <div className="dash rec-page">
            <div className="rec-layout">
                <FilterSide count={filterCount + Number(!!filters.search)} canReset={filtered} onReset={clear}>{panel}</FilterSide>

                <div className="rec-main">
                    <PageHeader total={records.total} filters={filters} filterCount={filterCount + Number(!!filters.search)} exportHistory={exportHistory}
                        onChange={change} onFilters={() => setShowFilters(true)} onAdd={() => setOpen({ mode: 'create' })} />
                    {totals && <RecordTotals totals={totals} />}
                    {records.data.length > 0 && <BulkActionToolbar records={records.data.filter(({ id }) => selection.selected.includes(id))} total={records.data.length}
                        categories={categories} saving={selection.isSaving} density={density} onDensity={changeDensity} onToggleAll={selection.toggleAll} onClear={selection.clear} onSave={selection.save} />}

                    {records.data.length > 0 ? <div className="rec-list" data-density={density} aria-busy={isLoading || selection.isSaving}>
                        {slow ? <RowsSkeleton rows={Math.min(records.data.length, 12)} joined={density === 'compact'} /> : <RecordsList records={records.data} dayTotals={dayTotals} byAmount={filters.sort_by.startsWith('amount')} selected={selection.selected}
                            onSelect={selection.toggle} onSelectMany={selection.chooseMany} onShow={show} onCopy={copy} onEdit={edit} onDelete={askDelete} />}
                        {records.links && <Pagination links={records.links} from={records.from} to={records.to} total={records.total} perPage={records.per_page}
                            currentPage={records.current_page} lastPage={records.last_page} />}
                    </div> : filtered
                        ? <div className="col-empty"><p>No transactions match these dates and filters.</p><button type="button" onClick={clear}>Show all transactions</button></div>
                        : <WalletEmpty label="Your income, expenses and transfers will be listed here." createLabel="Add a transaction" onCreate={() => setOpen({ mode: 'create' })} />}
                </div>
            </div>
        </div>

        <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetContent side="left" className="rec-sheet" onInteractOutside={(event) => event.preventDefault()}
                // Focusing the search would open the keyboard over the filters.
                onOpenAutoFocus={(event) => event.preventDefault()}>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription className="sr-only">Choose which transactions to show</SheetDescription>
                {panel}
                <footer>
                    {filtered && <button type="button" className="rec-button" onClick={clear}>Clear all</button>}
                    <button type="button" className="rec-button" data-primary onClick={() => setShowFilters(false)}>Show {plural(records.total, 'record')}</button>
                </footer>
            </SheetContent>
        </Sheet>

        <Suspense fallback={null}>
            {open?.mode === 'create' && <CreateModal isOpen onClose={close} {...lists} templates={templates as never} selectedTemplate={open.template} copyFrom={open.copy} />}
            {open?.mode === 'edit' && <EditModal isOpen onClose={close} record={open.record} {...lists} />}
        </Suspense>
        {open?.mode === 'show' && <ShowModal record={open.record} onClose={close} onCopy={() => copy(open.record)} onEdit={() => edit(open.record)} onDelete={() => askDelete(open.record)} />}
        {open?.mode === 'delete' && <ConfirmDialog title="Delete this transaction?" confirmLabel="Delete" processing={deleting} onConfirm={() => remove(open.record)} onClose={close}>
            <p><strong>{recordTitle(open.record)}, <Money value={Number(open.record.amount)} sign={recordSign(open.record)} exact /></strong> on {dayTitle(open.record.transaction_date)}.</p>
            <p>{open.record.status === 'completed' ? 'Your account balance will go back to what it was without it. ' : ''}You can restore it from Recently deleted.</p>
        </ConfirmDialog>}
    </AppLayout>;
}
