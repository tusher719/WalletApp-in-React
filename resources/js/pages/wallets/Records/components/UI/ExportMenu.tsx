import { formatDate } from '@/lib/preferences';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { currentQuery } from '@/hooks/useFilters';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { Download, FileSpreadsheet, FileText, History, X } from 'lucide-react';
import { useState } from 'react';
import { periodTitle } from '../../../Dashboard/format';
import { plural } from '../../../WalletCollection';

export interface PastExport {
    id: number;
    format: string;
    exported_at: string;
    record_count: number;
    filters: Record<string, string | string[]> | null;
    columns: string[] | null;
}

/** The names RecordExportService.php knows. The second value: chosen from the start. */
const COLUMNS: [name: string, label: string, chosen: boolean][] = [
    ['date', 'Date', true], ['time', 'Time', false], ['type', 'Type', true], ['category', 'Category', true],
    ['subcategory', 'Subcategory', true], ['account', 'Account', true], ['to_account', 'To account', false], ['amount', 'Amount', true],
    ['payment_method', 'Payment method', false], ['reference_number', 'Reference', false], ['transfer_fee', 'Transfer fee', false],
    ['status', 'Status', true], ['note', 'Note', true], ['tags', 'Tags', false],
];

export function download(format: string, params: Record<string, string>) {
    const link = document.createElement('a');
    link.href = route('record.export', { format, ...params });
    link.click();
    notify.info('Export started', 'The download will begin in a moment.');
    window.setTimeout(() => router.reload({ only: ['exportHistory'] }), 2500);
}

const asText = (value: string | string[]) => (Array.isArray(value) ? value.join(',') : String(value));

function exportAgain(item: PastExport) {
    const params = Object.fromEntries(Object.entries(item.filters ?? {}).filter(([, value]) => value && value.length).map(([key, value]) => [key, asText(value)]));
    if (item.columns?.length) params.columns = item.columns.join(',');
    download(item.format, params);
}

function periodOf({ filters }: PastExport) {
    if (filters?.record_ids) return 'Selected records';
    if (filters?.start_date && filters.end_date) return periodTitle(asText(filters.start_date), asText(filters.end_date));
    return 'All dates';
}

/** The columns are chosen anew each time; `params` say which records. */
export function ColumnsDialog({ total, params, onClose }: { total: number; params: Record<string, string>; onClose: () => void }) {
    const [columns, setColumns] = useState(() => COLUMNS.filter(([, , chosen]) => chosen).map(([name]) => name));
    return <ConfirmDialog title={`Export ${plural(total, 'record')}`} confirmLabel="Export" danger={false} processing={!columns.length} onClose={onClose}
        onConfirm={() => { download('csv', { ...params, columns: columns.join(',') }); onClose(); }}>
        <p>Choose the columns for the file.</p>
        <div className="rec-columns">{COLUMNS.map(([name, label]) => <label key={name}>
            <input type="checkbox" checked={columns.includes(name)}
                onChange={(event) => setColumns(COLUMNS.map(([key]) => key).filter((key) => (key === name ? event.target.checked : columns.includes(key))))} />{label}
        </label>)}</div>
    </ConfirmDialog>;
}

export default function ExportMenu({ total, history }: { total: number; history: PastExport[] }) {
    const [open, setOpen] = useState<'columns' | 'history' | null>(null);
    const close = () => setOpen(null);
    const filters = () => {
        const query: Record<string, string> = currentQuery();
        delete query.per_page;
        return query;
    };

    return <>
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild><button type="button" className="rec-button" aria-label="Export"><Download aria-hidden="true" /><span>Export</span></button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rec-export-menu">
                <DropdownMenuItem disabled={!total} onSelect={() => download('pdf', filters())}><FileText aria-hidden="true" /><span>PDF<small>To print or share</small></span></DropdownMenuItem>
                <DropdownMenuItem disabled={!total} onSelect={() => setOpen('columns')}><FileSpreadsheet aria-hidden="true" /><span>Spreadsheet<small>CSV file, opens in Excel</small></span></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setOpen('history')}><History aria-hidden="true" /><span>Export history</span></DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

        {open === 'columns' && <ColumnsDialog total={total} params={filters()} onClose={close} />}

        {open === 'history' && <Dialog open onOpenChange={(next) => !next && close()}>
            <DialogContent showCloseButton={false} className="col-details">
                <header>
                    <div>
                        <DialogTitle>Export history</DialogTitle>
                        <DialogDescription>Exporting again uses the same filters, with today's records.</DialogDescription>
                    </div>
                    <button type="button" className="col-details-close" aria-label="Close" onClick={close}><X aria-hidden="true" /></button>
                </header>
                <div className="col-details-body">
                    {history.length === 0 ? <p className="rec-history-empty">Your exports will be listed here.</p> : <ul className="rec-history">
                        {history.map((item) => <li key={item.id}>
                            <div>
                                <strong>{item.format === 'pdf' ? 'PDF' : 'Spreadsheet'}, {plural(item.record_count, 'record')}</strong>
                                <small>{periodOf(item)}. Exported {formatDate(item.exported_at)}, {dayjs(item.exported_at).format('h:mm A')}</small>
                            </div>
                            <button type="button" className="rec-button" onClick={() => exportAgain(item)}>Export again</button>
                        </li>)}
                    </ul>}
                </div>
            </DialogContent>
        </Dialog>}
    </>;
}
