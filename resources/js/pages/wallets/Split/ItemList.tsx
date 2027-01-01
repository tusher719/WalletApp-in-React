import AmountInput from '@/components/AmountInput';
import { Plus, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { hundredths } from '../Goals/SplitForm';
import type { Bought } from './split';

/** One line of a shopping list. Numbers are text, as they are typed. */
export interface Item { key: number; name: string; qty: string; unit: string; rate: string; amount: string }
/** What comes on top of the items, such as travel. */
export interface Cost { key: number; name: string; amount: string }
export interface Listed { items: Item[]; costs: Cost[] }

const UNITS = ['pcs', 'kg', 'g', 'litre', 'pack', 'dozen'];
const COSTS = ['Travel', 'Delivery', 'Tips'];

let last = 0;
const blank = (unit = 'pcs'): Item => ({ key: ++last, name: '', qty: '', unit, rate: '', amount: '' });

const used = ({ name, qty, rate, amount }: Item) => Boolean(name.trim() || qty || rate || amount);
const total = (lines: { amount: string }[]) => lines.reduce((sum, { amount }) => sum + hundredths(amount), 0);
/** In paisa. */
export const listTotal = ({ items, costs }: Listed) => total(items) + total(costs);
/** In paisa. */
export const costsTotal = ({ costs }: Listed) => total(costs);
/** What still is wrong with the list. An empty list is fine. */
export function listProblem({ items, costs }: Listed) {
    const lines = [...items.filter(used), ...costs];
    const nameless = lines.find(({ name }) => !name.trim());
    if (nameless) return 'Give every line a name';
    const free = lines.find(({ amount }) => !hundredths(amount));
    return free ? `${free.name.trim()} has no amount` : '';
}

/** There always is an empty line at the end, so nobody has to ask for one. */
const withBlank = (items: Item[]) => (items.length && !used(items[items.length - 1]) ? items : [...items, blank(items[items.length - 1]?.unit)]);
const text = (value: number) => (value ? String(Math.round(value * 100) / 100) : '');

/** The saved lines, ready to type in. */
export function listOf(saved: Bought[] = []): Listed {
    const number = (value: number | null) => (value === null ? '' : String(value));
    return {
        items: withBlank(saved.filter((line) => !line.is_cost).map(({ name, qty, unit, rate, amount }) => ({ key: ++last, name, qty: number(qty), unit: unit ?? 'pcs', rate: number(rate), amount: number(amount) }))),
        costs: saved.filter((line) => line.is_cost).map(({ name, amount }) => ({ key: ++last, name, amount: number(amount) })),
    };
}
/** The lines as they are sent. A unit says nothing without a quantity. */
export const toSave = ({ items, costs }: Listed) => [
    ...items.filter(used).map(({ name, qty, unit, rate, amount }) => ({ name, qty: qty || null, unit: qty ? unit : null, rate: rate || null, amount, is_cost: false })),
    ...costs.map(({ name, amount }) => ({ name, amount, is_cost: true })),
];

/** What was bought, as a table to type in, and the other costs below it. */
export default function ItemList({ list, onChange }: { list: Listed; onChange: (list: Listed) => void }) {
    const { items, costs } = list;
    const body = useRef<HTMLDivElement>(null);
    /** The line that was added last, to start typing in it. */
    const [fresh, setFresh] = useState(0);
    const [start] = useState(() => (matchMedia('(hover: hover)').matches ? items[items.length - 1].key : 0));

    const edit = (key: number, change: Partial<Item>) => onChange({ ...list, items: withBlank(items.map((item) => {
        if (item.key !== key) return item;
        const next = { ...item, ...change };
        const [qty, rate, amount] = [Number(next.qty), Number(next.rate), Number(next.amount)];
        // Any two of the three give the third.
        if ('amount' in change) next.rate = qty && amount ? text(amount / qty) : next.rate;
        else if (('qty' in change || 'rate' in change) && qty) {
            if (rate) next.amount = text(qty * rate);
            else if (amount && !('rate' in change)) next.rate = text(amount / qty);
        }
        return next;
    })) });
    const editCost = (key: number, change: Partial<Cost>) => onChange({ ...list, costs: costs.map((cost) => (cost.key === key ? { ...cost, ...change } : cost)) });
    const addCost = (name: string) => {
        const key = ++last;
        setFresh(key);
        onChange({ ...list, costs: [...costs, { key, name, amount: '' }] });
    };

    /** Enter goes to the next field, as in a table, and does not save. */
    const enter = (event: React.KeyboardEvent) => {
        if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return;
        event.preventDefault();
        const fields = [...body.current!.querySelectorAll('input')];
        fields[fields.indexOf(event.target) + 1]?.focus();
    };

    return <div ref={body} className="split-list" onKeyDown={enter}>
        <div className="split-table">
            <div className="split-line split-line-head" aria-hidden="true"><span>Item</span><span>Qty</span><span>Unit</span><span>Rate</span><span>Amount</span></div>
            {items.map((item, index) => {
                const name = item.name.trim() || `line ${index + 1}`;
                return <div key={item.key} className="split-line" role="group" aria-label={name}>
                    <input aria-label="Item" autoFocus={item.key === start} maxLength={255} autoComplete="off" placeholder={index ? 'Next item' : 'e.g. Chicken'} value={item.name} onChange={(event) => edit(item.key, { name: event.target.value })} />
                    <NumericFormat aria-label={`Quantity of ${name}`} type="text" inputMode="decimal" autoComplete="off" placeholder="Qty" valueIsNumericString value={item.qty} decimalScale={3} allowNegative={false}
                        onValueChange={({ value }, { source }) => { if (source === 'event') edit(item.key, { qty: value }); }} />
                    <select aria-label={`Unit of ${name}`} value={item.unit} onChange={(event) => edit(item.key, { unit: event.target.value })}>{UNITS.map((unit) => <option key={unit}>{unit}</option>)}</select>
                    <AmountInput aria-label={`Rate of ${name}`} placeholder="Rate" value={item.rate} onChange={(rate) => edit(item.key, { rate })} />
                    <AmountInput aria-label={`Amount of ${name}`} placeholder="Amount" value={item.amount} onChange={(amount) => edit(item.key, { amount })} />
                    {used(item) ? <button type="button" tabIndex={-1} aria-label={`Remove ${name}`} title="Remove" onClick={() => onChange({ ...list, items: withBlank(items.filter(({ key }) => key !== item.key)) })}><X aria-hidden="true" /></button> : <span />}
                </div>;
            })}
        </div>
        <div className="split-costs">
            <div className="wallet-form-label">Other costs</div>
            {costs.length > 0 && <div className="split-table">{costs.map((cost) => {
                const name = cost.name.trim() || 'cost';
                return <div key={cost.key} className="split-line" data-cost role="group" aria-label={name}>
                    <input aria-label="Cost" autoFocus={cost.key === fresh && !cost.name} maxLength={255} autoComplete="off" placeholder="What for" value={cost.name} onChange={(event) => editCost(cost.key, { name: event.target.value })} />
                    <AmountInput aria-label={`Amount of ${name}`} autoFocus={cost.key === fresh && Boolean(cost.name)} placeholder="Amount" value={cost.amount} onChange={(amount) => editCost(cost.key, { amount })} />
                    <button type="button" tabIndex={-1} aria-label={`Remove ${name}`} title="Remove" onClick={() => onChange({ ...list, costs: costs.filter(({ key }) => key !== cost.key) })}><X aria-hidden="true" /></button>
                </div>;
            })}</div>}
            <div className="split-adds">{[...COSTS.filter((name) => !costs.some((cost) => cost.name === name)), ''].map((name) => <button key={name} type="button" onClick={() => addCost(name)}><Plus aria-hidden="true" />{name || 'Something else'}</button>)}</div>
        </div>
    </div>;
}

/** Adds a cost for what the list falls short of the amount. */
export const withRest = (list: Listed, rest: number): Listed => ({ ...list, costs: [...list.costs, { key: ++last, name: 'Other', amount: text(rest / 100) }] });
