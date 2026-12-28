import { notify } from '@/utils/toast';
import { useForm, usePage } from '@inertiajs/react';
import Calculator from '../Records/components/Form/Calculator';
import { PAYMENT_METHODS, type FormLists } from '../Records/components/Form/RecordForm';
import TransactionSelect from '../Records/components/Form/TransactionSelect';
import { WalletAppearance, WalletChoice, WalletField, WalletFields, WalletFormDialog, WalletName, typeOptions } from '../WalletFormUI';
import type { Template } from './types';

const blank = {
    name: '', icon: 'Star', color: '#10b981', type: 'expense' as Template['type'], default_amount: '', account_id: '', to_account_id: '',
    category_id: '', subcategory_id: '', payment_method: '', default_note: '', is_favorite: false, tags: [] as number[],
};
const id = (item?: { id: number } | null) => (item ? String(item.id) : '');

/** Mount it only while open; it starts from the given template. */
export default function TemplateForm({ template, onClose }: { template?: Template; onClose: () => void }) {
    // The same lists the transaction form uses, which every page already has.
    const { accounts, categories, tags } = usePage().props.globalTransactionData as FormLists;
    const initial: typeof blank = template ? {
        name: template.name, icon: template.icon || 'Star', color: template.color || '#10b981', type: template.type,
        default_amount: Number(template.default_amount) ? String(Number(template.default_amount)) : '',
        account_id: id(template.account), to_account_id: id(template.to_account), category_id: id(template.category), subcategory_id: id(template.subcategory),
        payment_method: template.payment_method ?? '', default_note: template.default_note ?? '', is_favorite: template.is_favorite, tags: template.tags.map((tag) => tag.id),
    } : blank;
    const { data, setData, errors, setError, clearErrors, post, put, processing } = useForm(initial);

    type Data = typeof data;
    const change = (values: Partial<Data>) => {
        clearErrors(...(Object.keys(values) as (keyof Data)[]));
        setData((current) => ({ ...current, ...values }));
    };
    const usable = (item: { id: number; status?: string }, ...current: (string | number)[]) =>
        !item.status || item.status === 'active' || current.map(String).includes(String(item.id));
    const fits = (type?: string) => data.type === 'transfer' || type === data.type;

    const transfer = data.type === 'transfer';
    const category = categories.find((item) => String(item.id) === data.category_id);
    const subcategories = (category?.subcategories ?? []).filter((item) => usable(item, data.subcategory_id));
    const accountOptions = accounts.map(({ id, name, icon, color }) => ({ value: id, label: name, icon, color }));

    const changeType = (type: string) => change({
        type: type as Data['type'],
        ...(type !== 'transfer' && { to_account_id: '' }),
        ...(category && type !== 'transfer' && category.type !== type && { category_id: '', subcategory_id: '' }),
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const missing = Object.fromEntries(Object.entries({
            account_id: data.account_id ? '' : 'Choose an account',
            to_account_id: !transfer || data.to_account_id ? '' : 'Choose where the money goes',
            category_id: data.category_id ? '' : 'Choose a category',
        }).filter(([, message]) => message));
        clearErrors();
        if (Object.keys(missing).length) return setError(missing as Record<keyof Data, string>);

        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => { notify.success(template ? `${data.name} saved` : `${data.name} added`); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('The template was not saved', Object.values(messages)[0]),
        };
        if (template) put(route('template.update', template.id), options);
        else post(route('template.store'), options);
    };

    return <WalletFormDialog open onClose={onClose} title={template ? 'Edit template' : 'Add template'}
        description="Fills in a transaction for you, so you only check it and save."
        icon={data.icon} color={data.color} name={data.name} status="active" onSubmit={submit}
        onReset={() => { clearErrors(); setData(initial); }} processing={processing} submitLabel={template ? 'Save changes' : 'Add template'}>
        <div className="wallet-form-grid">
            <WalletName value={data.name} onChange={(name) => change({ name })} error={errors.name} placeholder="e.g. Bus to office" />
            <WalletChoice label="Type" value={data.type} onChange={changeType} options={typeOptions} error={errors.type} />
        </div>

        <div className="tm-form tpl-amount-field" data-type={data.type}>
            <div className="tm-amount">
                <label htmlFor="template-amount">Amount (optional)</label>
                <div>
                    <span aria-hidden="true">৳</span>
                    <input id="template-amount" type="number" inputMode="decimal" min="0" step="0.01" placeholder="0" autoComplete="off"
                        value={data.default_amount} onChange={(event) => change({ default_amount: event.target.value })} />
                    <Calculator amount={data.default_amount} onInsert={(default_amount) => change({ default_amount })} />
                </div>
                <p>{errors.default_amount || (Number(data.default_amount) > 0 ? 'You can still change it when you use the template' : 'Leave it empty if it is different each time')}</p>
            </div>
        </div>

        <div className="wallet-form-grid tpl-fields">
            <WalletField label={transfer ? 'From' : 'Account'} error={errors.account_id}>
                <TransactionSelect label="Account" value={data.account_id} options={accountOptions} placeholder="Choose" searchPlaceholder="Search accounts..."
                    onChange={(account_id) => change({ account_id, ...(account_id === data.to_account_id && { to_account_id: '' }) })} />
            </WalletField>
            {transfer && <WalletField label="To" error={errors.to_account_id}>
                <TransactionSelect label="Destination account" value={data.to_account_id} options={accountOptions.filter(({ value }) => String(value) !== data.account_id)}
                    placeholder="Choose" searchPlaceholder="Search accounts..." onChange={(to_account_id) => change({ to_account_id })} />
            </WalletField>}
            <WalletField label="Category" error={errors.category_id}>
                <TransactionSelect label="Category" value={data.category_id} placeholder="Choose" searchPlaceholder="Search categories..."
                    options={categories.filter((item) => usable(item, data.category_id) && fits(item.type)).map(({ id, name, category_icon, color }) => ({ value: id, label: name, icon: category_icon || 'Tag', color }))}
                    onChange={(category_id) => change({ category_id, subcategory_id: '' })} />
            </WalletField>
            {subcategories.length > 0 && <WalletField label="Subcategory" error={errors.subcategory_id}>
                <TransactionSelect label="Subcategory" value={data.subcategory_id} placeholder="Optional" searchPlaceholder="Search subcategories..."
                    options={subcategories.map(({ id, name, subcat_icon, color }) => ({ value: id, label: name, icon: subcat_icon || 'Tag', color }))}
                    onChange={(subcategory_id) => change({ subcategory_id })} onClear={() => change({ subcategory_id: '' })} />
            </WalletField>}
            <WalletField label="Payment method" error={errors.payment_method}>
                <TransactionSelect label="Payment method" value={data.payment_method} options={PAYMENT_METHODS} placeholder="Optional"
                    onChange={(payment_method) => change({ payment_method })} onClear={() => change({ payment_method: '' })} />
            </WalletField>
            {tags.length > 0 && <WalletField label="Tags" error={errors.tags}>
                <TransactionSelect label="Tags" multiple value={data.tags.map(String)} placeholder="Optional" searchPlaceholder="Search tags..."
                    options={tags.filter((tag) => usable(tag, ...data.tags)).map(({ id, name, color }) => ({ value: id, label: name, color }))}
                    onChange={(tag) => change({ tags: data.tags.includes(Number(tag)) ? data.tags.filter((item) => item !== Number(tag)) : [...data.tags, Number(tag)] })}
                    onClear={() => change({ tags: [] })} />
            </WalletField>}
        </div>

        <WalletFields>
            <WalletField label="Note" error={errors.default_note}>
                <input className="wallet-form-input" aria-label="Note" placeholder="Optional" maxLength={1000} value={data.default_note} onChange={(event) => change({ default_note: event.target.value })} />
            </WalletField>
        </WalletFields>

        <label className="tpl-favorite">
            <input type="checkbox" checked={data.is_favorite} onChange={(event) => change({ is_favorite: event.target.checked })} />
            Show it with the favorites
        </label>

        <WalletAppearance icon={data.icon} color={data.color} onIcon={(icon) => change({ icon })} onColor={(color) => change({ color })}
            iconError={errors.icon} colorError={errors.color} />
    </WalletFormDialog>;
}
