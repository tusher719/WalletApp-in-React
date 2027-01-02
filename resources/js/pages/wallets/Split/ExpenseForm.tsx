import AmountInput from '@/components/AmountInput';
import { ReceiptField, receiptData, type ReceiptChange } from '@/components/Receipt';
import Segmented from '@/components/ui/segmented';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Money, amountText } from '../Dashboard/format';
import { divide, hundredths } from '../Goals/SplitForm';
import { plural } from '../WalletCollection';
import { WalletChoice, WalletField, WalletFormDialog } from '../WalletFormUI';
import ItemList, { costsTotal, listOf, listProblem, listTotal, toSave, withRest } from './ItemList';
import { Avatar, divideEqually, eventUrl, memberName, taka, today, withTaka, type Expense, type Method, type Payment, type SplitEvent, type Suggestion } from './split';

/** Adds an expense, or edits `expense`. With `copy` it adds a new one that starts like `expense`. `items` starts with the list. With `suggestion` it approves what a guest sent, with the changes. A `guest` sends it to be approved. What was bought can be listed in a second step, and then gives the amount. */
export default function ExpenseForm({ event, expense: from, suggestion, guest, copy = false, items = false, payments = [], colors, onClose }: { event: SplitEvent; expense?: Expense; payments?: Payment[]; suggestion?: Suggestion; guest?: { url: string; who: number }; copy?: boolean; items?: boolean; colors: Map<string, string>; onClose: () => void }) {
    const { members } = event;
    /** What the form starts with. */
    const like = suggestion ?? from;
    /** The one that is changed. */
    const expense = copy ? undefined : from;
    const shareOf = (id: number) => like?.shares.find(({ member_id: member }) => member === id);
    const { data, setData, errors, clearErrors, post, put, transform, processing, reset } = useForm({
        title: like?.title ?? '',
        // Empty when there is a list: the amount follows that.
        amount: like && !like.items.length ? String(like.amount) : '', spent_on: expense?.date ?? suggestion?.date ?? (event.date < today() ? event.date : today()),
        paid_by: String(like?.paid_by ?? guest?.who ?? members[0].id), method: (like?.method ?? 'equal') as Method,
        /** Who takes part when it is divided equally, and the numbers when it is not, in the order of the members. */
        joined: members.map(({ id }) => !like || Boolean(shareOf(id))),
        values: members.map(({ id }) => { const share = shareOf(id); return share && like?.method !== 'equal' ? String(like?.method === 'percent' ? share.percent : share.amount) : ''; }),
        /** What each one gave the one who paid, for this. */
        given: members.map(({ id }) => String(payments.find((payment) => expense && payment.expense === expense.id && payment.from === id)?.amount ?? '')),
    });
    const [giving, setGiving] = useState(() => data.given.some(Boolean));
    const [step, setStep] = useState<1 | 2>(items ? 2 : 1);
    const [list, setList] = useState(() => listOf(like?.items));
    const [photo, setPhoto] = useState<ReceiptChange>();
    /** A copy is another bill. */
    const saved = (suggestion ?? expense)?.receipt;
    const change = (key: 'title' | 'amount' | 'spent_on' | 'paid_by', value: string) => { clearErrors(); setData(key, value); };
    const shareError = Object.entries(errors as Record<string, string>).find(([key]) => key.startsWith('shares'))?.[1];

    const { method, joined } = data;
    const typed = Number(data.amount) || 0;
    const listed = listTotal(list);
    const amount = typed || listed / 100;
    /** What the list falls short of the typed amount, in paisa. */
    const rest = typed && listed ? Math.round(typed * 100) - listed : 0;
    const values = data.values.map(hundredths);
    const sum = values.reduce((total, value) => total + value, 0);
    const count = joined.filter(Boolean).length;
    const equal = divideEqually(amount, count);
    /** In percent, what each one comes to. */
    const parts = method === 'percent' ? divide(amount, values) : [];

    const open = (method === 'percent' ? 10000 : Math.round(amount * 100)) - sum;
    const unit = (value: number) => (method === 'percent' ? `${value / 100}%` : taka(value / 100));
    /** In paisa. Who paid the bill gives the rest. */
    const given = members.reduce((total, { id }, index) => total + (String(id) === data.paid_by ? 0 : hundredths(data.given[index])), 0);
    const over = given > Math.round(amount * 100) ? 'Others gave more than the amount' : '';
    const payer = members.find(({ id }) => String(id) === data.paid_by);
    const problem = method === 'equal' ? (count ? '' : 'Choose who it was for') : method === 'amount' && !amount ? 'Enter the amount first' : open > 0 ? `${unit(open)} left to divide` : open < 0 ? `${unit(-open)} too much` : '';
    // What is left over goes to the first ones, so two amounts can be a paisa apart.
    const [most, least] = [equal[0], equal[count - 1]];
    const each = most === least ? taka(most) : `${taka(least)} or ${taka(most)}`;
    const people = plural(count, 'person', 'people');
    const state = problem || (method !== 'equal' ? 'It adds up' : !amount ? `For ${people}` : count === 1 ? `${each} for one person` : `${each} each, for ${people}`);
    const sharing = members.filter((_, index) => (method === 'equal' ? joined[index] : values[index] > 0)).length;
    const extra = costsTotal(list);
    const join = (next: boolean[]) => { clearErrors(); setData('joined', next); };

    const setMethod = (next: Method) => {
        clearErrors();
        // Start from an equal division, so that only the differences have to be typed.
        const start = next === 'equal' ? [] : divideEqually(next === 'percent' ? 100 : amount, count);
        setData({ ...data, method: next, values: joined.map((on, index) => { const part = on ? start[joined.slice(0, index).filter(Boolean).length] : 0; return part ? String(part) : ''; }) });
    };

    const next = () => {
        if (problem) notify.error('Not yet', problem);
        else if (amount && over) notify.error('Not yet', over);
        else setStep(2);
    };

    const submit = (form: React.FormEvent, another = false) => {
        form.preventDefault();
        // Without an amount it has to come from the list.
        if (!amount && step === 1) {
            next();
            return;
        }
        const wrong = problem || listProblem(list) || (!amount ? 'Add an item with its amount' : rest ? 'The list and the amount are not the same' : '');
        if (wrong || over) {
            notify.error('Not saved yet', wrong || over);
            if (wrong && !problem) setStep(2);
            else if (!wrong) setStep(1);
            return;
        }
        transform(({ joined: on, values: numbers, given: gave, ...fields }) => ({
            ...fields,
            ...(guest && { sent_by: guest.who }),
            ...receiptData(photo),
            // A file can only be sent with POST.
            ...(photo && expense && { _method: 'put' }),
            amount: String(amount),
            items: toSave(list),
            // Nothing at all would leave it as it was.
            ...(!guest && { advances: given ? members.map(({ id }, index) => ({ member_id: id, amount: gave[index] })).filter(({ member_id: id, amount: value }) => String(id) !== fields.paid_by && hundredths(value) > 0) : null }),
            shares: members.map(({ id }, index) => ({ member_id: id, value: fields.method === 'equal' ? null : numbers[index], on: fields.method === 'equal' ? on[index] : hundredths(numbers[index]) > 0 }))
                .filter((share) => share.on).map(({ member_id, value }) => ({ member_id, value })),
        }) as never);
        const visit = {
            preserveScroll: true,
            onSuccess: () => {
                if (guest) notify.success(`${data.title} sent`, 'It counts once it is approved.');
                else notify.success(`${data.title} ${expense ? 'saved' : 'added'}`);
                if (another) {
                    setData({ ...data, title: '', amount: '', values: members.map(() => ''), given: members.map(() => ''), method: 'equal' });
                    setGiving(false);
                    setList(listOf());
                    setPhoto(undefined);
                    setStep(1);
                }
                else onClose();
            },
            onError: (messages: Record<string, string>) => notify.error('The expense was not saved', Object.values(messages)[0]),
        };
        if (expense && !photo) put(`${eventUrl(event)}/expenses/${expense.id}`, visit);
        else if (expense) post(`${eventUrl(event)}/expenses/${expense.id}`, visit);
        else post(guest?.url ?? (suggestion ? `${eventUrl(event)}/suggestions/${suggestion.id}/approve` : `${eventUrl(event)}/expenses`), visit);
    };

    const startOver = () => { reset(); clearErrors(); setList(listOf(like?.items)); setPhoto(undefined); setGiving(data.given.some(Boolean) && Boolean(expense)); };
    const save = expense ? 'Save changes' : suggestion ? 'Approve' : guest ? 'Send' : 'Add expense';
    const title = suggestion ? 'Change and approve' : guest ? 'Add expense' : save;
    const footer = <>
        {step === 1 ? <button type="button" className="wallet-form-secondary wallet-form-reset" onClick={startOver}><RotateCcw size={15} /> Reset</button>
            : <button type="button" className="wallet-form-secondary wallet-form-reset" onClick={() => setStep(1)}><ArrowLeft size={15} /> Back</button>}
        {expense || suggestion || guest ? <button type="button" className="wallet-form-secondary wallet-form-cancel" onClick={onClose}>Cancel</button>
            : <button type="button" className="wallet-form-secondary" disabled={processing} onClick={(event) => { if (event.currentTarget.form?.reportValidity()) submit(event, true); }}>Save and add another</button>}
        {step === 1 && <button type="button" className="wallet-form-secondary split-next" onClick={(event) => { if (event.currentTarget.form?.reportValidity()) next(); }}>Next <ArrowRight size={15} /></button>}
        <button type="submit" className="wallet-form-submit" disabled={processing}>{processing ? 'Saving…' : save}</button>
    </>;

    return <WalletFormDialog open onClose={onClose} title={step === 1 ? title : `${data.title.trim()}: items`} description={step === 1 ? (guest ? 'What was paid for, and for whom. It counts once it is approved.' : `What was paid for in ${event.name}, and for whom.`) : 'What was bought. Quantity and rate give the amount.'}
        onSubmit={submit} onReset={startOver} processing={processing} submitLabel={save} footer={footer}>
        {step === 2 ? <div className="split-step">
            <ItemList list={list} onChange={setList} />
            <div className="split-total">
                {rest !== 0 && <div className="split-rest" role="alert">
                    <span>{withTaka(rest > 0 ? `${taka(rest / 100)} of ${taka(typed)} is not in the list yet` : `${taka(-rest / 100)} more than the ${taka(typed)} you typed`)}</span>
                    {rest > 0 && <button type="button" onClick={() => setList(withRest(list, rest))}>Add as other cost</button>}
                    {/* Empty, so that it follows the list from here on. */}
                    <button type="button" onClick={() => change('amount', '')}>{withTaka(`Make it ${taka(listed / 100)}`)}</button>
                </div>}
                <div className="split-bill">
                    <p data-bad={problem ? true : undefined} aria-live="polite">{problem ? withTaka(problem) : method === 'equal' && listed > 0 && rest === 0 ? <><b>{withTaka(each)}</b> {count === 1 ? 'for' : 'each, for'} {people}</> : <>For {plural(sharing, 'person', 'people')}</>}</p>
                    <div><small>{extra > 0 && listed > extra ? <>Total, with <Money value={extra / 100} exact /> other costs</> : typed && !listed ? <>In the list, of <Money value={typed} exact /></> : 'Total'}</small><strong data-none={listed ? undefined : true}><Money value={listed / 100} exact /></strong></div>
                </div>
            </div>
        </div> : <>
        <div className="goal-pair">
            <WalletField label="What for" error={errors.title}>
                <input className="wallet-form-input" data-autofocus required aria-label="What for" maxLength={255} placeholder="e.g. Hotel" value={data.title} onChange={(input) => change('title', input.target.value)} />
            </WalletField>
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" aria-label="Amount" placeholder={listed ? `${amountText(listed / 100, true)} from the items` : 'Empty: from the items'} value={data.amount} onChange={(value) => change('amount', value)} />
            </WalletField>
            <WalletChoice label="Paid by" value={data.paid_by} onChange={(value) => change('paid_by', value)} error={errors.paid_by} options={members.map((member) => ({ value: String(member.id), label: memberName(member) }))} />
            <WalletField label="Date" error={errors.spent_on}>
                <input className="wallet-form-input" type="date" required aria-label="Date" value={data.spent_on} onChange={(input) => change('spent_on', input.target.value)} />
            </WalletField>
        </div>
        {!guest && members.length > 1 && (!giving ? <p className="split-fill"><button type="button" onClick={() => setGiving(true)}>Did others give money for it?</button></p> : <div className="split-for">
            <div className="wallet-form-label split-label">Money others gave for it<button type="button" onClick={() => { clearErrors(); setData('given', members.map(() => '')); setGiving(false); }}>Remove</button></div>
            <ul className="split-parts">{members.map((member, index) => member !== payer && <li key={member.id}>
                <Avatar name={member.name} colors={colors} /><p>{memberName(member)}</p>
                <span>{withTaka('৳')}<AmountInput className="wallet-form-input" aria-label={`Money ${member.name} gave`} placeholder="0" value={data.given[index]}
                    onChange={(value) => { clearErrors(); setData('given', data.given.map((old, at) => (at === index ? value : old))); }} /></span>
            </li>)}</ul>
            <p className="split-state" data-bad={(amount > 0 && over) ? true : undefined} aria-live="polite">{withTaka(!given ? `What they gave ${payer?.is_me ? 'you' : payer?.name} to buy it with` : amount > 0 && over ? over : !amount ? `${taka(given / 100)} from others` : `${taka(given / 100)} from others, ${taka((Math.round(amount * 100) - given) / 100)} from ${payer?.is_me ? 'you' : payer?.name}`)}</p>
            {(errors as Record<string, string>).advances && <p className="wallet-form-error">{(errors as Record<string, string>).advances}</p>}
        </div>)}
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
        <WalletField label="Bill" error={(errors as Record<string, string>).receipt}>
            <ReceiptField saved={saved} photo={photo} title={data.title.trim() || 'this expense'} onChange={(next) => { clearErrors(); setPhoto(next); }} />
        </WalletField>
        </>}
    </WalletFormDialog>;
}
