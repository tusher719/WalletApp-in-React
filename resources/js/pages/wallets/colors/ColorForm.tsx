import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import WalletColorPicker from '../WalletColorPicker';
import { WalletFields, WalletFormDialog, WalletName } from '../WalletFormUI';
import type { Color } from './types';

const defaults = { color_name: '', color_code: '#10b981' };

export default function ColorForm({ isOpen, onClose, color }: { isOpen: boolean; onClose: () => void; color?: Color | null }) {
    const { data, setData, errors, post, clearErrors, processing } = useForm(defaults);
    const fill = () => {
        clearErrors();
        setData(color ? { color_name: color.color_name ?? '', color_code: color.color_code } : defaults);
    };
    useEffect(() => { if (isOpen) fill(); }, [isOpen, color]);

    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        post(color ? `/colors/${color.id}/update` : '/colors/store', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                notify.success(color ? `${data.color_name} saved` : `${data.color_name} created`);
                if (another) setData(defaults);
                else onClose();
            },
        });
    };

    return <WalletFormDialog open={isOpen} onClose={onClose} title={color ? 'Edit color' : 'New color'}
        description={color ? 'Change its name or shade.' : 'Save a shade under a name.'}
        icon="Palette" color={data.color_code} name={data.color_name} status="active" onSubmit={submit} onReset={fill} processing={processing}
        submitLabel={color ? 'Save changes' : 'Create color'} onCreateAnother={color ? undefined : (event) => submit(event, true)}>
        <WalletFields>
            <WalletName value={data.color_name} onChange={(value) => setData('color_name', value)} error={errors.color_name} placeholder="e.g. Leaf green" />
            <WalletColorPicker value={data.color_code} onChange={(value) => setData('color_code', value)} error={errors.color_code} />
        </WalletFields>
    </WalletFormDialog>;
}
