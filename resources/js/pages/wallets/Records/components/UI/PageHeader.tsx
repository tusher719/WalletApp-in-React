import DateRangePicker from '@/components/DateRangePicker/index';
import type { FilterChange, RecordFilters } from '@/hooks/useFilters';
import dayjs from 'dayjs';
import { Link } from '@inertiajs/react';
import { ListFilter, Plus, Trash2, Upload } from 'lucide-react';
import { useMemo } from 'react';
import { plural } from '../../../WalletCollection';
import ExportMenu, { type PastExport } from './ExportMenu';

export default function PageHeader({ total, filters, filterCount, exportHistory, onChange, onFilters, onAdd }: {
    total: number; filters: RecordFilters; filterCount: number; exportHistory: PastExport[];
    onChange: (change: FilterChange) => void; onFilters: () => void; onAdd: () => void;
}) {
    const { start_date: start, end_date: end } = filters;
    const range = useMemo(() => ({ from: start ? dayjs(start).toDate() : undefined, to: end ? dayjs(end).toDate() : undefined }), [start, end]);

    return <header className="rec-header">
        <div className="rec-title">
            <h1>Transactions</h1>
            <p>{plural(total, 'record')}</p>
        </div>
        <div className="rec-tools">
            {/* Only where the filter panel does not fit beside the list. */}
            <button type="button" className="rec-button rec-open-filters" onClick={onFilters} aria-label={filterCount ? `Filters, ${filterCount} in use` : 'Filters'}>
                <ListFilter aria-hidden="true" /><span>Filters</span>{filterCount > 0 && <b>{filterCount}</b>}
            </button>
            <DateRangePicker allowAll value={range} onChange={({ start_date, end_date }) => onChange({ start_date, end_date })} />
        </div>
        <div className="rec-actions">
            <Link href="/wallet/records/deleted" className="rec-button rec-deleted" aria-label="Recently deleted" title="Recently deleted"><Trash2 aria-hidden="true" /></Link>
            <Link href="/wallet/records/import" className="rec-button" aria-label="Import"><Upload aria-hidden="true" /><span>Import</span></Link>
            <ExportMenu total={total} history={exportHistory} />
            <button type="button" className="col-create bg-primary hover:bg-primary/90" onClick={onAdd}><Plus className="h-4 w-4" />Add</button>
        </div>
    </header>;
}
