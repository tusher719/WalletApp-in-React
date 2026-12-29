import DateRangePicker from '@/components/DateRangePicker/index';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { countFilters, parseFilters, useFilters } from '@/hooks/useFilters';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import dayjs from 'dayjs';
import { ListFilter } from 'lucide-react';
import { useMemo, useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/records.css';
import '../../../../css/analytics.css';
import FilterSide from '../Records/components/Filters/FilterSide';
import SavedFilters from '../Records/components/Filters/SavedFilters';
import SearchAndFilters from '../Records/components/Filters/SearchAndFilters';
import type { Category, Named } from '../Records/types';
import { plural } from '../WalletCollection';
import BalancePanel from './BalancePanel';
import CashFlowPanel from './CashFlowPanel';
import MoneyMapPanel from './MoneyMapPanel';
import NaturePanel from './NaturePanel';
import ReportTable from './ReportTable';
import SpendingCalendar from './SpendingCalendar';
import type { Report } from './analytics';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Analytics', href: '/wallet/analytics' }];
const SOURCE = { routeName: 'analytics.index', only: ['report', 'filters'], remember: false };

export default function Index({ report, filters: serverFilters, accounts, categories, tags }: {
    report: Report; filters: Record<string, unknown>; accounts: Named[]; categories: Category[]; tags: Named[];
}) {
    const { filters, isLoading, change } = useFilters(serverFilters, SOURCE);
    const [showFilters, setShowFilters] = useState(false);
    // The report on screen belongs to these, while `filters` may already hold a newer choice.
    const shown = useMemo(() => parseFilters(serverFilters), [serverFilters]);
    const { start_date: start, end_date: end } = filters;
    const range = useMemo(() => ({ from: dayjs(start).toDate(), to: dayjs(end).toDate() }), [start, end]);

    const count = countFilters(filters) + Number(!!filters.search);
    const clear = () => change({ ...parseFilters(null), start_date: start, end_date: end });
    const panel = <SearchAndFilters report filters={filters} accounts={accounts} categories={categories} tags={tags} onChange={change}>
        <SavedFilters report filters={filters} accounts={accounts} categories={categories} tags={tags} onChange={change} />
    </SearchAndFilters>;

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Analytics" />
        <div className="dash rec-page">
            <div className="rec-layout">
                <FilterSide count={count} canReset={count > 0} onReset={clear}>{panel}</FilterSide>
                <div className="rec-main an-main" aria-busy={isLoading}>
                    <header className="rec-header">
                        <div className="rec-title">
                            <h1>Analytics</h1>
                            <p>{plural(report.records, 'completed transaction')}, transfers left out</p>
                        </div>
                        <div className="rec-tools">
                            <button type="button" className="rec-button rec-open-filters" onClick={() => setShowFilters(true)} aria-label={count ? `Filters, ${count} in use` : 'Filters'}>
                                <ListFilter aria-hidden="true" /><span>Filters</span>{count > 0 && <b>{count}</b>}
                            </button>
                            <DateRangePicker value={range} onChange={({ start_date, end_date }) => change({ start_date, end_date })} />
                        </div>
                    </header>
                    {report.records === 0 && <div className="dash-panel an-empty">
                        <p>No completed income or expenses match these dates and filters.</p>
                        {count > 0 && <button type="button" className="rec-button" onClick={clear}>Clear filters</button>}
                    </div>}
                    {(report.records > 0 || report.summary.some(({ income, expense }) => income || expense)) && <>
                        <CashFlowPanel report={report} />
                        <MoneyMapPanel report={report} />
                        <div className="an-pair">
                            <NaturePanel report={report} />
                            <SpendingCalendar key={`${report.periods[0].from}${report.periods[0].to}`} report={report} filters={shown} />
                        </div>
                    </>}
                    {report.balance && <BalancePanel balance={report.balance} chosenAccounts={shown.account_id.length} />}
                    {(report.categories.income.length > 0 || report.categories.expense.length > 0) && <ReportTable report={report} filters={shown} />}
                </div>
            </div>
        </div>

        <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetContent side="left" className="rec-sheet" onInteractOutside={(event) => event.preventDefault()} onOpenAutoFocus={(event) => event.preventDefault()}>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription className="sr-only">Choose which transactions to count</SheetDescription>
                {panel}
                <footer>
                    {count > 0 && <button type="button" className="rec-button" onClick={clear}>Clear all</button>}
                    <button type="button" className="rec-button" data-primary onClick={() => setShowFilters(false)}>Show report</button>
                </footer>
            </SheetContent>
        </Sheet>
    </AppLayout>;
}
