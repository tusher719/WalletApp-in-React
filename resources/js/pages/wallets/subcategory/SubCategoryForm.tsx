import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { toastMixin } from '../../../utils/toast';
import { WalletFormDialog, WalletName, WalletSelect, WalletStatus, WalletAppearance, natureOptions } from '../WalletFormUI';
import type { ParentCategory, SubCategory } from './types';

interface Props { isOpen: boolean; onClose: () => void; categories: ParentCategory[]; selectedCategoryId?: number | null; subcategory?: SubCategory | null; recentColors?: string[] }

export default function SubCategoryForm({ isOpen, onClose, categories, selectedCategoryId, subcategory, recentColors = [] }: Props) {
    const { data, setData, errors, post, put, reset, clearErrors, processing } = useForm({
        category_id: selectedCategoryId ?? categories[0]?.id ?? 0, name: '',
        nature: 'none' as 'none' | 'want' | 'must' | 'need', subcat_icon: 'Layers', color: '#a855f7', status: 'active',
    });
    useEffect(() => {
        if (!isOpen) return;
        clearErrors();
        if (subcategory) setData({
            category_id: subcategory.category_id, name: subcategory.name || '', nature: subcategory.nature || 'none',
            subcat_icon: subcategory.subcat_icon || 'Layers', color: subcategory.color || '#a855f7', status: subcategory.status || 'active',
        });
        else {
            reset();
            setData({ category_id: selectedCategoryId ?? categories[0]?.id ?? 0, name: '', nature: 'none', subcat_icon: 'Layers', color: '#a855f7', status: 'active' });
        }
    }, [isOpen, subcategory, selectedCategoryId]);
    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        const options = {
            preserveScroll: true, preserveState: true,
            onSuccess: () => {
                const parent = data.category_id;
                reset();
                if (another) setData('category_id', parent);
                else onClose();
                toastMixin.fire({ icon: 'success', title: another ? 'Created! Add another' : subcategory ? 'Subcategory updated' : 'Subcategory created', animation: false });
            },
            onError: (errors: Record<string, string>) => {
                toastMixin.fire({ icon: 'error', title: subcategory ? 'Failed to update' : 'Failed to create', animation: false, text: Object.values(errors).join(', ') });
            },
        };
        if (subcategory) put(`/walletsubcat/${subcategory.id}`, options);
        else post('/walletsubcat', options);
    };
    return <WalletFormDialog open={isOpen && (!subcategory || Boolean(subcategory.id))} onClose={onClose}
        title={subcategory ? 'Edit subcategory' : 'Create subcategory'} description="Organize a subcategory under its parent category."
        icon={data.subcat_icon} color={data.color} name={data.name} status={data.status} onSubmit={submit}
        onReset={() => {
            clearErrors();
            if (subcategory) setData({ category_id: subcategory.category_id, name: subcategory.name, nature: subcategory.nature,
                subcat_icon: subcategory.subcat_icon || 'Layers', color: subcategory.color || '#a855f7', status: subcategory.status || 'active' });
            else setData({ category_id: selectedCategoryId ?? categories[0]?.id ?? 0, name: '', nature: 'none', subcat_icon: 'Layers', color: '#a855f7', status: 'active' });
        }}
        processing={processing} submitLabel={subcategory ? 'Save changes' : 'Create subcategory'}
        onCreateAnother={subcategory ? undefined : (event) => submit(event, true)}>
        <WalletSelect label="Category" value={String(data.category_id || '')} options={categories.map(cat => ({ value: cat.id, label: cat.name }))}
            onChange={value => setData('category_id', Number(value))} error={errors.category_id} />
        <WalletName value={data.name} onChange={value => setData('name', value)} error={errors.name} placeholder="e.g. Groceries" />
        <div className="wallet-form-grid">
            <WalletSelect label="Nature" value={data.nature} options={natureOptions} onChange={value => setData('nature', value as typeof data.nature)} error={errors.nature} />
            <WalletStatus value={data.status} onChange={value => setData('status', value)} archive error={errors.status} />
        </div>
        <WalletAppearance icon={data.subcat_icon} color={data.color} onIcon={value => setData('subcat_icon', value)}
            onColor={value => setData('color', value)} recentColors={recentColors} iconError={errors.subcat_icon} colorError={errors.color} />
    </WalletFormDialog>;
}
