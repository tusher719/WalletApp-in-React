import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, useForm } from '@inertiajs/react';
import dayjs from 'dayjs';
import { ChevronLeft } from 'lucide-react';
import '../../../../css/budgets.css';
import { Money } from '../Dashboard/format';
import Calculator from '../Records/components/Form/Calculator';
import TransactionSelect from '../Records/components/Form/TransactionSelect';
import { WalletChoice, WalletField, WalletName, WalletStatus } from '../WalletFormUI';
import { PERIOD_LABEL, budgetUrl } from './budgets';

interface Item { id: number; name: string; icon: string | null; color: string | null }
interface Category { id: number; name: string; type: string; category_icon: string | null; color: string | null; subcategories?: { id: number; name: string; subcat_icon: string | null; color: string | null }[] }

interface Props {
    budget?: {
        id: number; name: string; amount: number; period: string; start_date: string | null; end_date: string | null; status: string;
        category_ids: number[]; subcategory_ids: number[]; tag_ids: number[]; account_ids: number[]; risk_alert: boolean; alert_threshold: number;
    };
    categories: Category[];
    accounts: Item[];
    tags: Item[];
}

const HINT: Record<string, string> = {
    daily: 'Starts again every day', weekly: 'Runs from Saturday to Friday', monthly: 'Starts again on the 1st', yearly: 'Starts again on 1 January', 'one-time': 'Counts once, between two dates',
};
const toggle = (ids: number[], id: number) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
const options = (items: Item[]) => items.map(({ id, name, icon, color }) => ({ value: id, label: name, icon: icon ?? undefined, color: color ?? undefined }));

export default function Form({ budget, categories, accounts, tags }: Props) {
    const { data, setData, errors, clearErrors, post, put, processing } = useForm({
        name: budget?.name ?? '', amount: budget ? String(budget.amount) : '', period: budget?.period ?? 'monthly',
        start_date: budget?.start_date ?? '', end_date: budget?.end_date ?? '', status: budget?.status ?? 'active',
        category_ids: budget?.category_ids ?? [], subcategory_ids: budget?.subcategory_ids ?? [], tag_ids: budget?.tag_ids ?? [], account_ids: budget?.account_ids ?? [],
        risk_alert: budget?.risk_alert ?? true, alert_threshold: budget?.alert_threshold ?? 80,
    });
    type Data = typeof data;
    const change = (values: Partial<Data>) => {
        clearErrors(...(Object.keys(values) as (keyof Data)[]));
        setData((current) => ({ ...current, ...values }));
    };

    const title = budget ? 'Edit budget' : 'New budget';
    const back = budget ? budgetUrl(budget) : '/wallet/budgets';
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Budgets', href: '/wallet/budgets' }, ...(budget ? [{ title: budget.name, href: back }] : []), { title, href: '#' }];

    const amount = Number(data.amount) || 0;
    const ownDates = data.period === 'one-time';
    const days = ownDates
        ? data.start_date && data.end_date ? dayjs(data.end_date).diff(dayjs(data.start_date), 'day') + 1 : 0
        : { weekly: 7, monthly: dayjs().daysInMonth(), yearly: dayjs().endOf('year').diff(dayjs().startOf('year'), 'day') + 1 }[data.period] ?? 0;

    // Categories and their subcategories are in one menu. Only spending counts, so income categories are left out.
    const spending = categories.filter((item) => item.type !== 'income' || data.category_ids.includes(item.id));
    const categoryOptions = spending.flatMap((category) => [
        { value: `cat_${category.id}`, label: category.name, icon: category.category_icon || 'Tag', color: category.color ?? undefined },
        ...(category.subcategories ?? []).map((sub) => ({ value: `sub_${sub.id}`, label: sub.name, description: category.name, icon: sub.subcat_icon || 'Tag', color: sub.color ?? undefined })),
    ]);
    const pickCategory = (value: string) => {
        const id = Number(value.slice(4));
        change(value.startsWith('cat_') ? { category_ids: toggle(data.category_ids, id) } : { subcategory_ids: toggle(data.subcategory_ids, id) });
    };
    const partly = categories.find((item) => data.category_ids.includes(item.id) && item.subcategories?.some((sub) => data.subcategory_ids.includes(sub.id)));

    const warnings = [...new Set([50, 60, 70, 80, 90, data.alert_threshold])].sort((a, b) => a - b);
    const listError = (key: string) => Object.entries(errors).find(([name]) => name.startsWith(key))?.[1];

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const visit = {
            onSuccess: () => notify.success(`${data.name} ${budget ? 'saved' : 'added'}`),
            onError: (messages: Record<string, string>) => notify.error('The budget was not saved', Object.values(messages)[0]),
        };
        if (budget) return put(budgetUrl(budget), visit);
        post('/wallet/budgets', visit);
    };

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title={title} />

        <form className="bud-form" onSubmit={submit}>
            <header>
                <Link href={back} aria-label="Back"><ChevronLeft aria-hidden="true" /></Link>
                <div>
                    <h1>{title}</h1>
                    <p>A limit for your spending, for everything or only a part of it.</p>
                </div>
            </header>

            <div className="wallet-form-body">
                <div className="bud-fields">
                    <WalletName value={data.name} onChange={(name) => change({ name })} error={errors.name} placeholder="e.g. Groceries" />
                    <WalletChoice label="Period" value={data.period} onChange={(period) => change({ period })} error={errors.period} hint={HINT[data.period]}
                        options={Object.entries(PERIOD_LABEL).map(([value, label]) => ({ value, label }))} />
                    {ownDates && (['start_date', 'end_date'] as const).map((key) => <WalletField key={key} label={key === 'start_date' ? 'First day' : 'Last day'} error={errors[key]}>
                        <input className="wallet-form-input" type="date" required aria-label={key === 'start_date' ? 'First day' : 'Last day'} min={key === 'end_date' ? data.start_date : undefined}
                            value={data[key]} onChange={(event) => change({ [key]: event.target.value })} />
                    </WalletField>)}
                </div>

                <div className="tm-form bud-amount" data-type="income">
                    <div className="tm-amount" data-invalid={errors.amount ? true : undefined}>
                        <label htmlFor="budget-amount">Amount</label>
                        <div>
                            <span aria-hidden="true">৳</span>
                            <input id="budget-amount" type="number" inputMode="decimal" min="0.01" step="0.01" required placeholder="0" autoComplete="off"
                                value={data.amount} onChange={(event) => change({ amount: event.target.value })} />
                            <Calculator amount={data.amount} onInsert={(value) => change({ amount: value })} />
                        </div>
                        <p>{errors.amount || (amount > 0 && days > 1 ? <>About <strong><Money value={amount / days} /></strong> a day</> : 'The most you want to spend')}</p>
                    </div>
                </div>

                <h2>What counts <span>Leave empty to count everything</span></h2>
                <div className="bud-fields">
                    <WalletField label="Categories" error={listError('category_ids') ?? listError('subcategory_ids')}>
                        <TransactionSelect label="Categories" multiple value={[...data.category_ids.map((id) => `cat_${id}`), ...data.subcategory_ids.map((id) => `sub_${id}`)]}
                            options={categoryOptions} placeholder="All" searchPlaceholder="Search categories..." onChange={pickCategory} onClear={() => change({ category_ids: [], subcategory_ids: [] })} />
                        {partly && <p className="wallet-form-hint">Only the chosen subcategories of {partly.name} count.</p>}
                    </WalletField>
                    <WalletField label="Accounts" error={listError('account_ids')}>
                        <TransactionSelect label="Accounts" multiple value={data.account_ids.map(String)} options={options(accounts)} placeholder="All" searchPlaceholder="Search accounts..."
                            onChange={(id) => change({ account_ids: toggle(data.account_ids, Number(id)) })} onClear={() => change({ account_ids: [] })} />
                    </WalletField>
                    {tags.length > 0 && <WalletField label="Tags" error={listError('tag_ids')}>
                        <TransactionSelect label="Tags" multiple value={data.tag_ids.map(String)} options={options(tags)} placeholder="All" searchPlaceholder="Search tags..."
                            onChange={(id) => change({ tag_ids: toggle(data.tag_ids, Number(id)) })} onClear={() => change({ tag_ids: [] })} />
                    </WalletField>}
                    <WalletChoice label="Mark as near limit" value={data.risk_alert ? String(data.alert_threshold) : 'off'} error={errors.alert_threshold}
                        onChange={(value) => change(value === 'off' ? { risk_alert: false } : { risk_alert: true, alert_threshold: Number(value) })}
                        options={[...warnings.map((value) => ({ value: String(value), label: `At ${value}%` })), { value: 'off', label: 'Never' }]}
                        hint={data.risk_alert && amount > 0 ? `When ৳${Math.round(amount * data.alert_threshold / 100).toLocaleString('en-BD')} is spent` : undefined} />
                    {budget && <WalletStatus value={data.status} onChange={(status) => change({ status })} error={errors.status} hint="Moves to Archived and stops counting." />}
                </div>
            </div>

            <footer>
                <Link href={back} className="wallet-form-secondary">Cancel</Link>
                <button type="submit" className="wallet-form-submit" disabled={processing}>{processing ? 'Saving…' : budget ? 'Save changes' : 'Add budget'}</button>
            </footer>
        </form>
    </AppLayout>;
}
