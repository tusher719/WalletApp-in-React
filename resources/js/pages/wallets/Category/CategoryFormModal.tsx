import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import type { Category } from '../types';
import { WalletAppearance, WalletChoice, WalletFields, WalletFormDialog, WalletName, WalletStatus, natureOptions, typeOptions } from '../WalletFormUI';

const defaults = { name: '', type: 'expense', category_nature: 'none', category_icon: 'Layers', color: '#a855f7', status: 'active' };

export default function CategoryFormModal({ isOpen, onClose, category }: { isOpen: boolean; onClose: () => void; category?: Category | null }) {
    const { data, setData, errors, post, put, clearErrors, processing } = useForm(defaults);
    const fill = () => {
        clearErrors();
        setData(category ? {
            name: category.name, type: category.type, category_nature: category.category_nature,
            category_icon: category.category_icon || defaults.category_icon, color: category.color || defaults.color, status: category.status,
        } : defaults);
    };
    useEffect(() => { if (isOpen) fill(); }, [isOpen, category]);

    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                notify.success(category ? `${data.name} saved` : `${data.name} created`);
                if (another) setData({ ...defaults, type: data.type, category_nature: data.category_nature });
                else onClose();
            },
        };
        if (category) put(`/walletcat/${category.id}`, options);
        else post('/walletcat', options);
    };

    return <WalletFormDialog open={isOpen} onClose={onClose} title={category ? 'Edit category' : 'New category'}
        description={category ? 'Changes also show on its past transactions.' : 'Group your income or expenses under one name.'}
        icon={data.category_icon} color={data.color} name={data.name} status={data.status} onSubmit={submit} onReset={fill}
        processing={processing} submitLabel={category ? 'Save changes' : 'Create category'}
        onCreateAnother={category ? undefined : (event) => submit(event, true)}>
        <WalletFields>
            <WalletName value={data.name} onChange={(value) => setData('name', value)} error={errors.name} placeholder="e.g. Food & dining" />
            <WalletChoice label="Type" value={data.type} options={typeOptions} onChange={(value) => setData('type', value)} error={errors.type} />
            <WalletChoice label="Nature" value={data.category_nature} options={natureOptions} onChange={(value) => setData('category_nature', value)} error={errors.category_nature} />
            {category && <WalletStatus value={data.status} onChange={(value) => setData('status', value)} archive error={errors.status}
                hint="Not offered for new transactions." />}
        </WalletFields>
        <WalletAppearance icon={data.category_icon} color={data.color} onIcon={(value) => setData('category_icon', value)}
            onColor={(value) => setData('color', value)} iconError={errors.category_icon} colorError={errors.color} />
    </WalletFormDialog>;
}
