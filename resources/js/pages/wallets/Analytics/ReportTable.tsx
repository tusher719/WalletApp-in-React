import type { RecordFilters } from '@/hooks/useFilters';
import { Link } from '@inertiajs/react';
import { ChevronRight, TextSearch } from 'lucide-react';
import { Fragment, useState } from 'react';
import { Money } from '../Dashboard/format';
import RecordsDialog, { type Figure } from './RecordsDialog';
import { Versus, isRunning, periodName, recordsQuery, type CategoryRow, type Report } from './analytics';

type Type = 'income' | 'expense';

function Cells({ totals, type, name, query, page = true, onShow }: {
    totals: number[]; type: Type; name: string; query: (period: number) => string;
    /** The Records page can show the same transactions. */
    page?: boolean; onShow: (figure: Omit<Figure, 'when'>, period: number) => void;
}) {
    return <>{totals.map((total, period) => <td key={period}>
        {total > 0 ? <div className="an-cell">
            <button type="button" aria-label={`Show transactions of ${name}`} title="Show transactions" onClick={() => onShow({ name, type, query: query(period), page }, period)}><TextSearch aria-hidden="true" /></button>
            {page ? <Link href={`/wallet/records?${query(period)}`} title="Open in Transactions"><Money value={total} /></Link> : <Money value={total} />}
        </div> : <span className="an-none">–</span>}
        {period + 1 < totals.length && (total > 0 || totals[period + 1] > 0) && <Versus value={total} before={totals[period + 1]} goodWhenUp={type === 'income'} />}
    </td>)}</>;
}

export default function ReportTable({ report, filters }: { report: Report; filters: RecordFilters }) {
    const { periods, summary, categories } = report;
    const [open, setOpen] = useState<string[]>([]);
    const [figure, setFigure] = useState<Figure | null>(null);
    const show = (chosen: Omit<Figure, 'when'>, period: number) => setFigure({ ...chosen, when: periodName(periods[period]) });
    const toggle = (key: string) => setOpen((keys) => (keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key]));

    const isShared = (type: Type, id: number) => categories[type].filter((row) => row.subcategories.some((sub) => sub.id === id)).length > 1;

    // When only some subcategories are chosen, this has to ask for those and not for the whole category.
    const categoryQuery = (type: Type, row: CategoryRow) => (period: number) => recordsQuery(filters, periods[period], type,
        filters.subcategory_id.length && !filters.category_id.includes(String(row.id))
            ? { category_id: '', subcategory_id: row.subcategories.map(({ id }) => id).filter((id) => filters.subcategory_id.includes(String(id))).join(',') }
            : { category_id: String(row.id), subcategory_id: '' });

    const section = (type: Type, title: string) => <tbody>
        <tr className="an-total">
            <th scope="row">{title}</th>
            <Cells type={type} name={title} totals={summary.map((sum) => sum[type])} query={(period) => recordsQuery(filters, periods[period], type)} onShow={show} />
        </tr>
        {categories[type].map((row) => {
            const key = `${type}-${row.id}`;
            const isOpen = open.includes(key);
            const name = <><i style={{ background: row.color ?? 'var(--dash-muted)' }} aria-hidden="true" /><span>{row.name}</span></>;
            return <Fragment key={key}>
                <tr>
                    <th scope="row">{row.subcategories.length > 0
                        ? <button type="button" aria-expanded={isOpen} onClick={() => toggle(key)}>{name}<ChevronRight aria-hidden="true" /></button>
                        : <div>{name}</div>}</th>
                    <Cells type={type} name={row.name} totals={row.totals} query={categoryQuery(type, row)} onShow={show} />
                </tr>
                {isOpen && row.subcategories.map((sub) => <tr key={sub.id} className="an-sub">
                    <th scope="row"><div><span>{sub.name}</span></div></th>
                    {/* The Records page cannot be filtered by "no subcategory", or by one category of a subcategory that several use. */}
                    <Cells type={type} name={`${row.name}, ${sub.name}`} totals={sub.totals} page={sub.id > 0 && !isShared(type, sub.id)} onShow={show} query={(period) => recordsQuery(filters, periods[period], type,
                        sub.id ? { category_id: '', subcategory_id: String(sub.id), in_category: isShared(type, sub.id) ? String(row.id) : '' } : { category_id: String(row.id), subcategory_id: '', no_subcategory: '1' })} />
                </tr>)}
            </Fragment>;
        })}
    </tbody>;

    return <section className="dash-panel an-report">
        <header className="dash-head"><h2>Income and expenses report</h2></header>
        <div className="an-scroll" tabIndex={0} role="group" aria-label="Report table">
            <table className="ui-table">
                <thead><tr>
                    <th scope="col">Category</th>
                    {periods.map((period) => <th key={period.from} scope="col">{periodName(period)}{isRunning(period) && <small>So far</small>}</th>)}
                </tr></thead>
                {section('income', 'Total income')}
                {section('expense', 'Total expenses')}
                <tbody><tr className="an-total">
                    <th scope="row">Net savings</th>
                    {summary.map((sum, period) => <td key={period}><Money value={sum.income - sum.expense} /></td>)}
                </tr></tbody>
            </table>
        </div>
        {figure && <RecordsDialog figure={figure} onClose={() => setFigure(null)} />}
    </section>;
}
