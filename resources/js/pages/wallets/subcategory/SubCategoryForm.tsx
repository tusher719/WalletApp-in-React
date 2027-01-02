import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import { WalletAppearance, WalletChoice, WalletFields, WalletFormDialog, WalletName, WalletSelect, WalletStatus, natureOptions } from '../WalletFormUI';
import type { ParentCategory, SubCategory } from './types';

const defaults = { category_id: 0, name: '', nature: 'none', subcat_icon: 'Layers', color: '#a855f7', status: 'active' };

export default function SubCategoryForm({ isOpen, onClose, categories, selectedCategoryId, subcategory }: {
    isOpen: boolean; onClose: () => void; categories: ParentCategory[]; selectedCategoryId?: number | null; subcategory?: SubCategory | null;
}) {
    const { data, setData, errors, post, put, clearErrors, processing } = useForm(defaults);
    const fill = () => {
        clearErrors();
        setData(subcategory ? {
            category_id: subcategory.category_id, name: subcategory.name, nature: subcategory.nature,
            subcat_icon: subcategory.subcat_icon || defaults.subcat_icon, color: subcategory.color || defaults.color, status: subcategory.status,
        } : { ...defaults, category_id: selectedCategoryId ?? 0 });
    };
    useEffect(() => { if (isOpen) fill(); }, [isOpen, subcategory, selectedCategoryId]);

    // A category no longer in use is offered only when it is already the parent.
    const parents = categories.filter((category) => category.status === 'active' || [subcategory?.category_id, selectedCategoryId].includes(category.id));

    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                notify.success(subcategory ? `${data.name} saved` : `${data.name} created`);
                if (another) setData({ ...defaults, category_id: data.category_id, nature: data.nature });
                else onClose();
            },
        };
        if (subcategory) put(`/walletsubcat/${subcategory.id}`, options);
        else post('/walletsubcat', options);
    };

    return <WalletFormDialog open={isOpen} onClose={onClose} title={subcategory ? 'Edit subcategory' : 'New subcategory'}
        description={subcategory ? 'Changes also show on its past transactions.' : 'Split a category into smaller parts.'}
        icon={data.subcat_icon} color={data.color} name={data.name} status={data.status} onSubmit={submit} onReset={fill}
        processing={processing} submitLabel={subcategory ? 'Save changes' : 'Create subcategory'}
        onCreateAnother={subcategory ? undefined : (event) => submit(event, true)}>
        <WalletFields>
            <WalletName value={data.name} onChange={(value) => setData('name', value)} error={errors.name} placeholder="e.g. Groceries" />
            <WalletSelect label="Category" value={String(data.category_id || '')} options={parents.map((category) => ({ value: category.id, label: category.name, icon: category.category_icon || undefined, color: category.color || undefined }))}
                onChange={(value) => setData('category_id', Number(value))} error={errors.category_id} />
            <WalletChoice label="Nature" value={data.nature} options={natureOptions} onChange={(value) => setData('nature', value)} error={errors.nature} />
            {subcategory && <WalletStatus value={data.status} onChange={(value) => setData('status', value)} archive error={errors.status}
                hint="Not offered for new transactions." />}
        </WalletFields>
        <WalletAppearance icon={data.subcat_icon} color={data.color} onIcon={(value) => setData('subcat_icon', value)}
            onColor={(value) => setData('color', value)} iconError={errors.subcat_icon} colorError={errors.color} />
    </WalletFormDialog>;
}
