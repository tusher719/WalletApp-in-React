import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { toastMixin } from '../../../utils/toast';
import { WalletFormDialog, WalletName, WalletSelect, WalletStatus, WalletAppearance, natureOptions, typeOptions } from '../WalletFormUI';

interface Category {
    id: number; name: string; type: string; category_icon: string; color: string; category_nature: string; status: string;
}
interface Props { isOpen: boolean; onClose: () => void; category?: Category | null; recentColors?: string[] }

const defaults = {
    name: '', type: 'expense' as 'income' | 'expense' | 'transfer',
    category_nature: 'none' as 'none' | 'want' | 'must' | 'need',
    category_icon: 'Layers', color: '#a855f7', status: 'active' as 'active' | 'inactive' | 'archive',
};

export default function CategoryFormModal({ isOpen, onClose, category, recentColors = [] }: Props) {
    const { data, setData, errors, post, put, reset, clearErrors, processing } = useForm(defaults);
    useEffect(() => {
        if (!isOpen) return;
        clearErrors();
        if (category) setData({
            name: category.name || '', type: (category.type || 'expense') as typeof defaults.type,
            category_nature: (category.category_nature || 'none') as typeof defaults.category_nature,
            category_icon: category.category_icon || 'Layers', color: category.color || defaults.color,
            status: (category.status || 'active') as typeof defaults.status,
        });
        else reset();
    }, [isOpen, category]);
    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        const options = {
            preserveScroll: true, preserveState: true,
            onSuccess: () => {
                reset();
                if (!another) onClose();
                toastMixin.fire({ icon: 'success', title: another ? 'Created! Add another' : category ? 'Category updated' : 'Category created', animation: false });
            },
            onError: (errors: Record<string, string>) => {
                toastMixin.fire({ icon: 'error', title: category ? 'Failed to update' : 'Failed to create', animation: false, text: Object.values(errors).join(', ') });
            },
        };
        if (category) put(`/walletcat/${category.id}`, options);
        else post('/walletcat', options);
    };
    return <WalletFormDialog open={isOpen} onClose={onClose} title={category ? 'Edit category' : 'Create category'}
        description="Set the type, appearance and status of your category." icon={data.category_icon} color={data.color}
        name={data.name} status={data.status} onSubmit={submit} onReset={() => {
            clearErrors();
            if (category) setData({
                name: category.name || '', type: (category.type || 'expense') as typeof defaults.type,
                category_nature: (category.category_nature || 'none') as typeof defaults.category_nature,
                category_icon: category.category_icon || 'Layers', color: category.color || defaults.color,
                status: (category.status || 'active') as typeof defaults.status,
            });
            else reset();
        }}
        processing={processing} submitLabel={category ? 'Save changes' : 'Create category'}
        onCreateAnother={category ? undefined : (event) => submit(event, true)}>
        <WalletName value={data.name} onChange={value => setData('name', value)} error={errors.name} placeholder="e.g. Food & dining" />
        <div className="wallet-form-grid">
            <WalletSelect label="Type" value={data.type} options={typeOptions} onChange={value => setData('type', value as typeof data.type)} error={errors.type} />
            <WalletSelect label="Nature" value={data.category_nature} options={natureOptions} onChange={value => setData('category_nature', value as typeof data.category_nature)} error={errors.category_nature} />
        </div>
        <WalletStatus value={data.status} onChange={value => setData('status', value as typeof data.status)} archive error={errors.status} />
        <WalletAppearance icon={data.category_icon} color={data.color} onIcon={value => setData('category_icon', value)}
            onColor={value => setData('color', value)} recentColors={recentColors} iconError={errors.category_icon} colorError={errors.color} />
    </WalletFormDialog>;
}
