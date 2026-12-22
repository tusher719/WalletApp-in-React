import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import { WalletAppearance, WalletFields, WalletFormDialog, WalletName, WalletStatus } from '../WalletFormUI';
import type { Tag } from './types';

const defaults = { name: '', icon: 'Tag', color: '#ec4899', status: 'active' };

export default function TagForm({ isOpen, onClose, tag }: { isOpen: boolean; onClose: () => void; tag?: Tag | null }) {
    const { data, setData, errors, post, put, clearErrors, processing } = useForm(defaults);
    const fill = () => {
        clearErrors();
        setData(tag ? { name: tag.name, icon: tag.icon || defaults.icon, color: tag.color || defaults.color, status: tag.status } : defaults);
    };
    useEffect(() => { if (isOpen) fill(); }, [isOpen, tag]);

    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                notify.success(tag ? `${data.name} saved` : `${data.name} created`);
                if (another) setData(defaults);
                else onClose();
            },
        };
        if (tag) put(`/wallettags/${tag.id}`, options);
        else post('/wallettags', options);
    };

    return <WalletFormDialog open={isOpen} onClose={onClose} title={tag ? 'Edit tag' : 'New tag'}
        description={tag ? 'Changes also show wherever the tag is used.' : 'Mark transactions that belong together.'}
        icon={data.icon} color={data.color} name={data.name} status={data.status} onSubmit={submit} onReset={fill} processing={processing}
        submitLabel={tag ? 'Save changes' : 'Create tag'} onCreateAnother={tag ? undefined : (event) => submit(event, true)}>
        <WalletFields>
            <WalletName value={data.name} onChange={(value) => setData('name', value)} error={errors.name} placeholder="e.g. Eid" />
            {tag && <WalletStatus value={data.status} onChange={(value) => setData('status', value)} error={errors.status} hint="Not offered for new transactions." />}
        </WalletFields>
        <WalletAppearance icon={data.icon} color={data.color} onIcon={(value) => setData('icon', value)}
            onColor={(value) => setData('color', value)} iconError={errors.icon} colorError={errors.color} />
    </WalletFormDialog>;
}
