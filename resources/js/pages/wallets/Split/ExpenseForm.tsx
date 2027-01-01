import AmountInput from '@/components/AmountInput';
import Segmented from '@/components/ui/segmented';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { Money } from '../Dashboard/format';
import { divide, hundredths } from '../Goals/SplitForm';
import { plural } from '../WalletCollection';
import { WalletChoice, WalletField, WalletFormDialog } from '../WalletFormUI';
import { Avatar, divideEqually, eventUrl, memberName, taka, today, type Expense, type Method, type SplitEvent } from './split';

/** The taka sign is too small in the font of the app, so it gets its own, as in <Money>. */
const withTaka = (text: string) => text.split(/(৳)/).map((part, index) => (part === '৳' ? <span key={index} className="dash-taka">৳</span> : part));

/** Adds an expense, or edits `expense`. */
export default function ExpenseForm({ event, expense, colors, onClose }: { event: SplitEvent; expense?: Expense; colors: Map<string, string>; onClose: () => void }) {
    const { members } = event;
    const shareOf = (id: number) => expense?.shares.find(({ member_id: member }) => member === id);
    const { data, setData, errors, clearErrors, post, put, transform, processing, reset } = useForm({
        title: expense?.title ?? '', amount: expense ? String(expense.amount) : '', spent_on: expense?.date ?? (event.date < today() ? event.date : today()),
        paid_by: String(expense?.paid_by ?? members[0].id), method: (expense?.method ?? 'equal') as Method,
        /** Who takes part when it is divided equally, and the numbers when it is not, in the order of the members. */
        joined: members.map(({ id }) => !expense || Boolean(shareOf(id))),
        values: members.map(({ id }) => { const share = shareOf(id); return share && expense?.method !== 'equal' ? String(expense?.method === 'percent' ? share.percent : share.amount) : ''; }),
    });
    const change = (key: 'title' | 'amount' | 'spent_on' | 'paid_by', value: string) => { clearErrors(); setData(key, value); };
    const shareError = Object.entries(errors as Record<string, string>).find(([key]) => key.startsWith('shares'))?.[1];

    const { method, joined } = data;
    const amount = Number(data.amount) || 0;
    const values = data.values.map(hundredths);
    const sum = values.reduce((total, value) => total + value, 0);
    const count = joined.filter(Boolean).length;
    const equal = divideEqually(amount, count);
    /** In percent, what each one comes to. */
    const parts = method === 'percent' ? divide(amount, values) : [];

    const open = (method === 'percent' ? 10000 : Math.round(amount * 100)) - sum;
    const unit = (value: number) => (method === 'percent' ? `${value / 100}%` : taka(value / 100));
    const problem = method === 'equal' ? (count ? '' : 'Choose who it was for') : !amount ? 'Enter the amount first' : open > 0 ? `${unit(open)} left to divide` : open < 0 ? `${unit(-open)} too much` : '';
    // What is left over goes to the first ones, so two amounts can be a paisa apart.
    const [most, least] = [equal[0], equal[count - 1]];
    const each = most === least ? taka(most) : `${taka(least)} or ${taka(most)}`;
    const people = plural(count, 'person', 'people');
    const state = problem || (method !== 'equal' ? 'It adds up' : !amount ? `For ${people}` : count === 1 ? `${each} for one person` : `${each} each, for ${people}`);
    const join = (next: boolean[]) => { clearErrors(); setData('joined', next); };

    const setMethod = (next: Method) => {
        clearErrors();
        // Start from an equal division, so that only the differences have to be typed.
        const start = next === 'equal' ? [] : divideEqually(next === 'percent' ? 100 : amount, count);
        setData({ ...data, method: next, values: joined.map((on, index) => { const part = on ? start[joined.slice(0, index).filter(Boolean).length] : 0; return part ? String(part) : ''; }) });
    };

    const submit = (form: React.FormEvent, another = false) => {
        form.preventDefault();
        if (problem) {
            notify.error('Not saved yet', problem);
            return;
        }
        transform(({ joined: on, values: typed, ...rest }) => ({
            ...rest,
            shares: members.map(({ id }, index) => ({ member_id: id, value: rest.method === 'equal' ? null : typed[index], on: rest.method === 'equal' ? on[index] : hundredths(typed[index]) > 0 }))
                .filter((share) => share.on).map(({ member_id, value }) => ({ member_id, value })),
        }) as never);
        const visit = {
            preserveScroll: true,
            onSuccess: () => {
                notify.success(`${data.title} ${expense ? 'saved' : 'added'}`);
                if (another) setData({ ...data, title: '', amount: '', values: members.map(() => ''), method: 'equal' });
                else onClose();
            },
            onError: (messages: Record<string, string>) => notify.error('The expense was not saved', Object.values(messages)[0]),
        };
        if (expense) put(`${eventUrl(event)}/expenses/${expense.id}`, visit);
        else post(`${eventUrl(event)}/expenses`, visit);
    };

    return <WalletFormDialog open onClose={onClose} title={expense ? 'Edit expense' : 'Add expense'} description={`What was paid for in ${event.name}, and for whom.`}
        onSubmit={submit} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={expense ? 'Save changes' : 'Add expense'} onCreateAnother={expense ? undefined : (form) => submit(form, true)}>
        <div className="goal-pair">
            <WalletField label="What for" error={errors.title}>
                <input className="wallet-form-input" data-autofocus required aria-label="What for" maxLength={255} placeholder="e.g. Hotel" value={data.title} onChange={(input) => change('title', input.target.value)} />
            </WalletField>
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" required aria-label="Amount" placeholder="0" value={data.amount} onChange={(value) => change('amount', value)} />
            </WalletField>
            <WalletChoice label="Paid by" value={data.paid_by} onChange={(value) => change('paid_by', value)} error={errors.paid_by} options={members.map((member) => ({ value: String(member.id), label: memberName(member) }))} />
            <WalletField label="Date" error={errors.spent_on}>
                <input className="wallet-form-input" type="date" required aria-label="Date" value={data.spent_on} onChange={(input) => change('spent_on', input.target.value)} />
            </WalletField>
        </div>
        <div className="split-for">
            <div className="wallet-form-label split-label">For whom{method === 'equal' && members.length > 1 && <button type="button" onClick={() => join(members.map(() => count < members.length))}>{count < members.length ? 'Select all' : 'Clear all'}</button>}</div>
            <Segmented wide label="How to divide it" value={method} onChange={setMethod} options={[{ value: 'equal', label: 'Equally' }, { value: 'amount', label: 'By amount' }, { value: 'percent', label: 'By percent' }]} />
            {method === 'equal' ? <div className="split-picks" role="group" aria-label="For whom">{members.map((member, index) => <label key={member.id}>
                <input type="checkbox" className="sr-only" checked={joined[index]} onChange={(input) => join(joined.map((on, at) => (at === index ? input.target.checked : on)))} />
                <Avatar name={member.name} colors={colors} /><span>{memberName(member)}</span>
            </label>)}</div> : <ul className="split-parts">{members.map((member, index) => <li key={member.id}>
                <Avatar name={member.name} colors={colors} />
                <p>{memberName(member)}{method === 'percent' && <small><Money value={parts[index]} exact /></small>}</p>
                <span>{method === 'amount' && withTaka('৳')}<AmountInput className="wallet-form-input" aria-label={`${method === 'percent' ? 'Percent' : 'Amount'} for ${member.name}`} placeholder="0" value={data.values[index]}
                    onChange={(value) => { clearErrors(); setData('values', data.values.map((old, at) => (at === index ? value : old))); }} />{method === 'percent' && '%'}</span>
            </li>)}</ul>}
            <p className="split-state" data-bad={problem ? true : undefined} aria-live="polite">{withTaka(state)}</p>
            {shareError && <p className="wallet-form-error">{shareError}</p>}
        </div>
    </WalletFormDialog>;
}
