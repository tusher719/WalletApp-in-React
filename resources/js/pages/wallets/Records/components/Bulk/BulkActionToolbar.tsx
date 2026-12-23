import ConfirmDialog from '@/components/ui/confirm-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ChevronDown, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Money } from '../../../Dashboard/format';
import { plural } from '../../../WalletCollection';
import { statusLabel, type Category, type Density, type WalletRecord } from '../../types';
import DensityMenu from '../UI/DensityMenu';
import { ColumnsDialog, download } from '../UI/ExportMenu';

interface Change { route: string; data: Record<string, string>; title: string; text: string; label: string; done: string; danger?: boolean }

function ActionMenu({ label, options, disabled, onPick }: { label: string; options: { value: string; label: string }[]; disabled: boolean; onPick: (value: string, label: string) => void }) {
    return <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild><button type="button" disabled={disabled}>{label}<ChevronDown aria-hidden="true" /></button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="wallet-filter-menu max-h-72 overflow-y-auto">
            {options.map((option) => <DropdownMenuItem key={option.value} className="wallet-filter-option" onSelect={() => onPick(option.value, option.label)}>{option.label}</DropdownMenuItem>)}
        </DropdownMenuContent>
    </DropdownMenu>;
}

/** Always above the list, so choosing the first record does not push the list down. */
export default function BulkActionToolbar({ records, total, categories, saving, density, onDensity, onToggleAll, onClear, onSave }: {
    /** The selected ones. */
    records: WalletRecord[];
    /** How many are on this page. */
    total: number;
    categories: Category[]; saving: boolean; density: Density; onDensity: (density: Density) => void;
    onToggleAll: () => void; onClear: () => void; onSave: (route: string, data: Record<string, string>, done: string) => void;
}) {
    const [change, setChange] = useState<Change | null>(null);
    const [columns, setColumns] = useState(false);
    const some = records.length > 0;
    const count = plural(records.length, 'transaction');
    const net = records.reduce((sum, { type, amount }) => sum + (type === 'income' ? Number(amount) : type === 'expense' ? -Number(amount) : 0), 0);
    const exported = { record_ids: records.map(({ id }) => id).join(',') };

    return <div className="rec-bulk" data-active={some || undefined} role="region" aria-label="Selected transactions">
        <label>
            <input type="checkbox" checked={records.length === total} onChange={onToggleAll} aria-label="Select all on this page"
                ref={(input) => { if (input) input.indeterminate = some && records.length < total; }} />
            {some ? `${records.length} of ${total} selected` : 'Select all'}
        </label>
        {some && <button type="button" className="rec-bulk-close" onClick={onClear} aria-label="Clear selection" title="Clear selection"><X aria-hidden="true" /></button>}
        <div className="rec-bulk-actions">
            <ActionMenu label="Status" disabled={!some} options={Object.entries(statusLabel).map(([value, label]) => ({ value, label }))}
                onPick={(status, label) => setChange({
                    route: 'record.bulk-status', data: { status }, title: `Mark ${count} as ${label.toLowerCase()}?`,
                    text: status === 'completed' ? 'They will be counted in your account balances.' : 'They will no longer be counted in your account balances.',
                    label: 'Change status', done: `${count} marked as ${label.toLowerCase()}`,
                })} />
            <ActionMenu label="Category" disabled={!some} options={categories.map(({ id, name }) => ({ value: String(id), label: name }))}
                onPick={(category_id, label) => setChange({
                    route: 'record.bulk-category', data: { category_id }, title: `Move ${count} to ${label}?`,
                    text: 'Their current category and subcategory will be replaced.', label: 'Move', done: `${count} moved to ${label}`,
                })} />
            <ActionMenu label="Export" disabled={!some} options={[{ value: 'pdf', label: 'PDF' }, { value: 'csv', label: 'Spreadsheet' }]}
                onPick={(format) => (format === 'pdf' ? download('pdf', exported) : setColumns(true))} />
            <button type="button" data-danger disabled={!some} onClick={() => setChange({
                route: 'record.bulk-delete', data: {}, title: `Delete ${count}?`, danger: true,
                text: 'Completed ones will be taken out of your account balances. You can restore them from Recently deleted.', label: 'Delete', done: `${count} deleted`,
            })}><Trash2 aria-hidden="true" />Delete</button>
        </div>
        {some && <p className={net > 0 ? 'is-good' : undefined}><Money value={Math.abs(net)} sign={net > 0 ? '+' : net < 0 ? '−' : 'none'} exact /></p>}
        <DensityMenu value={density} onChange={onDensity} />
        {columns && <ColumnsDialog total={records.length} params={exported} onClose={() => setColumns(false)} />}
        {change && <ConfirmDialog title={change.title} confirmLabel={change.label} danger={!!change.danger} processing={saving}
            onConfirm={() => { onSave(change.route, change.data, change.done); setChange(null); }} onClose={() => setChange(null)}>
            <p>{change.text}</p>
        </ConfirmDialog>}
    </div>;
}
