import dayjs from 'dayjs';
import { memo } from 'react';
import { Money, dayTitle } from '../../../Dashboard/format';
import type { DayTotals, WalletRecord } from '../../types';
import RecordCard, { type RowActions } from './RecordCard';

interface Props extends RowActions {
    records: WalletRecord[];
    dayTotals: DayTotals;
    /** Sorted by amount, days would be torn apart, so the date goes into each row instead. */
    byAmount: boolean;
    selected: number[];
    onSelectMany: (ids: number[], on: boolean) => void;
}

function RecordsList({ records, dayTotals, byAmount, selected, onSelectMany, ...actions }: Props) {
    const row = (record: WalletRecord) => <RecordCard key={record.id} record={record} selected={selected.includes(record.id)} withDate={byAmount} {...actions} />;
    if (byAmount) return <ul className="rec-rows">{records.map(row)}</ul>;

    const days: { date: string; items: WalletRecord[] }[] = [];
    for (const record of records) {
        const last = days[days.length - 1];
        if (last?.date === record.transaction_date) last.items.push(record);
        else days.push({ date: record.transaction_date, items: [record] });
    }

    return <>{days.map(({ date, items }) => {
        const { income = 0, expense = 0 } = dayTotals[date] ?? {};
        const ids = items.map(({ id }) => id);
        const chosen = ids.filter((id) => selected.includes(id)).length;
        const title = dayTitle(date);
        const weekday = dayjs(date).format('dddd');
        return <section key={date} className="rec-day">
            <header>
                <label className="rec-check">
                    <input type="checkbox" checked={chosen === ids.length} aria-label={`Select all of ${title}`}
                        ref={(input) => { if (input) input.indeterminate = chosen > 0 && chosen < ids.length; }}
                        onChange={() => onSelectMany(ids, chosen < ids.length)} />
                    <h2>{title}</h2>
                </label>
                <small>{weekday}</small>
                <p>
                    {income > 0 && <span className="is-good"><Money value={income} sign="+" exact /></span>}
                    {expense > 0 && <span><Money value={expense} sign="−" exact /></span>}
                </p>
            </header>
            <ul className="rec-rows">{items.map(row)}</ul>
        </section>;
    })}</>;
}

export default memo(RecordsList);
