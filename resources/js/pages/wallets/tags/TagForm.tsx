import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { toastMixin } from '../../../utils/toast';
import { WalletFormDialog, WalletName, WalletStatus, WalletAppearance } from '../WalletFormUI';
import type { Tag } from './types';

interface Props { isOpen: boolean; onClose: () => void; tag?: Tag | null }
const defaults = { name: '', icon: 'Tag', color: '#ec4899', status: 'active' };

export default function TagForm({ isOpen, onClose, tag }: Props) {
    const { data, setData, errors, post, put, reset, clearErrors, processing } = useForm(defaults);
    const fill = () => {
        clearErrors();
        if (tag) setData({ name: tag.name || '', icon: tag.icon || defaults.icon, color: tag.color || defaults.color, status: tag.status || 'active' });
        else reset();
    };
    useEffect(() => { if (isOpen) fill(); }, [isOpen, tag]);
    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const options = {
            preserveScroll: true, preserveState: true,
            onSuccess: () => {
                reset(); onClose();
                toastMixin.fire({ icon: 'success', title: tag ? 'Tag updated successfully' : 'Tag created successfully', animation: false });
            },
            onError: (errors: Record<string, string>) => {
                toastMixin.fire({ icon: 'error', title: tag ? 'Failed to update tag' : 'Failed to create tag', animation: false, text: Object.values(errors).join(', ') });
            },
        };
        if (tag) put(`/wallettags/${tag.id}`, options);
        else post('/wallettags', options);
    };
    return <WalletFormDialog open={isOpen} onClose={onClose} title={tag ? 'Edit tag' : 'Create tag'}
        description="Give your tag a name and a recognizable appearance." icon={data.icon} color={data.color}
        name={data.name} status={data.status} onSubmit={submit} onReset={fill} processing={processing}
        submitLabel={tag ? 'Save changes' : 'Create tag'}>
        <WalletName value={data.name} onChange={value => setData('name', value)} error={errors.name} placeholder="e.g. Weekend" />
        <WalletStatus value={data.status} onChange={value => setData('status', value)} error={errors.status} />
        <WalletAppearance icon={data.icon} color={data.color} onIcon={value => setData('icon', value)}
            onColor={value => setData('color', value)} iconError={errors.icon} colorError={errors.color} />
    </WalletFormDialog>;
}
