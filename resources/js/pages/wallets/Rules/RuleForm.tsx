import type { SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { useForm, usePage } from '@inertiajs/react';
import TransactionSelect from '../Records/components/Form/TransactionSelect';
import '../Records/components/Modals/transaction-modal.css';
import { WalletField, WalletFormDialog } from '../WalletFormUI';

export interface Rule {
    id: number;
    words: string[];
    category_id: number;
    subcategory_id: number | null;
    category: { name: string; type: string; category_icon: string | null; color: string | null; status: string } | null;
    subcategory: string | null;
}

interface Category {
    id: number; name: string; type: string; status: string; category_icon?: string | null; color?: string | null;
    subcategories?: { id: number; name: string; status: string; subcat_icon?: string | null; color?: string | null }[];
}

/** Adds a rule, or edits `rule`. */
export default function RuleForm({ rule, onClose }: { rule?: Rule; onClose: () => void }) {
    const categories = (usePage<SharedData>().props.globalTransactionData as { categories: Category[] } | null)?.categories ?? [];
    const { data, setData, errors, clearErrors, post, put, processing, reset } = useForm({
        keywords: rule?.words.join(', ') ?? '', category_id: rule ? String(rule.category_id) : '', subcategory_id: rule?.subcategory_id ? String(rule.subcategory_id) : '',
    });
    const usable = (item: { id: number; status: string }, current: string) => item.status === 'active' || String(item.id) === current;
    const options = categories.filter((item) => item.type !== 'transfer' && usable(item, data.category_id))
        .map(({ id, name, type, category_icon, color }) => ({ value: id, label: type === 'income' ? `${name} (income)` : name, icon: category_icon ?? 'Tag', color: color ?? undefined }));
    const subcategories = (categories.find(({ id }) => String(id) === data.category_id)?.subcategories ?? []).filter((item) => usable(item, data.subcategory_id));

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        const visit = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => { notify.success(rule ? 'Rule saved' : 'Rule added'); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('The rule was not saved', Object.values(messages)[0]),
        };
        if (rule) put(`/wallet/rules/${rule.id}`, visit);
        else post('/wallet/rules', visit);
    };

    return <WalletFormDialog open onClose={onClose} title={rule ? 'Edit rule' : 'New rule'} description="A word in the note chooses the category for you."
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={rule ? 'Save changes' : 'Add rule'}>
        <WalletField label="When the note has" error={errors.keywords}>
            <input className="wallet-form-input rule-input" aria-label="Words in the note" data-autofocus required maxLength={500} placeholder="e.g. pathao, uber, রিকশা"
                value={data.keywords} onChange={(event) => { clearErrors('keywords'); setData('keywords', event.target.value); }} />
            <p className="wallet-form-hint">One of them is enough. Put a comma between words. Large and small letters are the same.</p>
        </WalletField>
        <WalletField label="Category" error={errors.category_id}>
            <TransactionSelect label="Category" value={data.category_id} options={options} placeholder="Choose" searchPlaceholder="Search categories..." emptyMessage="No categories found"
                onChange={(value) => { clearErrors(); setData((current) => ({ ...current, category_id: value, subcategory_id: '' })); }} />
        </WalletField>
        {subcategories.length > 0 && <WalletField label="Subcategory" error={errors.subcategory_id}>
            <TransactionSelect label="Subcategory" value={data.subcategory_id} placeholder="None" searchPlaceholder="Search subcategories..." onChange={(value) => setData('subcategory_id', value)} onClear={() => setData('subcategory_id', '')}
                options={subcategories.map(({ id, name, subcat_icon, color }) => ({ value: id, label: name, icon: subcat_icon ?? 'Tag', color: color ?? undefined }))} />
        </WalletField>}
    </WalletFormDialog>;
}
