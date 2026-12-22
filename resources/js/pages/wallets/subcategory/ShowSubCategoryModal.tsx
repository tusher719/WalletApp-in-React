import { router } from '@inertiajs/react';
import { useState } from 'react';
import { toastMixin } from '../../../utils/toast';
import IconDisplay from '../Category/IconDisplay';
import { DetailColor, DetailField, DetailGrid, detailDate, WalletDetails } from '../WalletDetails';
import type { SubCategory } from './types';

interface Props {
    isOpen: boolean;
    subcategory: SubCategory | null;
    onClose: () => void;
}

export default function SubCategoryShowModal({ isOpen, subcategory, onClose }: Props) {
    if (!isOpen || !subcategory) return null;
    return <SubcategoryDetails key={subcategory.id} subcategory={subcategory} onClose={onClose} />;
}

function SubcategoryDetails({ subcategory: sub, onClose }: { subcategory: SubCategory; onClose: () => void }) {
    const [status, setStatus] = useState(sub.status);
    const [updating, setUpdating] = useState(false);
    const nextStatus = ({ active: 'inactive', inactive: 'archive', archive: 'active' } as const)[status];
    const cycleStatus = () => {
        setUpdating(true);
        router.put(`/walletsubcat/${sub.id}`, {
            category_id: sub.category_id, name: sub.name, nature: sub.nature,
            subcat_icon: sub.subcat_icon, color: sub.color, status: nextStatus,
        }, {
            preserveScroll: true, preserveState: true,
            onSuccess: () => { setStatus(nextStatus); toastMixin.fire({ icon: 'success', title: `Status changed to ${nextStatus}`, animation: false }); },
            onError: (errors) => { toastMixin.fire({ icon: 'error', title: 'Failed to update status', animation: false, text: Object.values(errors).join(', ') }); },
            onFinish: () => setUpdating(false),
        });
    };
    return <WalletDetails open onClose={onClose} title={sub.name} description="Subcategory details" color={sub.color} status={status}
        icon={<IconDisplay iconName={sub.subcat_icon || 'Layers'} showTooltip={false} className="text-white" />}>
        <DetailGrid>
            <DetailField label="Parent category">{sub.category?.name || 'N/A'}</DetailField>
            <DetailField label="Nature"><span className="capitalize">{sub.nature}</span></DetailField>
            <DetailField label="Color"><DetailColor color={sub.color} /></DetailField>
            <DetailField label="Icon">{sub.subcat_icon || 'None'}</DetailField>
            <DetailField label="Created by">{sub.user?.name || 'N/A'}</DetailField>
            <DetailField label="Created">{detailDate(sub.created_at)}</DetailField>
            <DetailField label="Slug">{sub.subcat_slug || 'N/A'}</DetailField>
            <DetailField label="Status">
                <button type="button" disabled={updating} onClick={cycleStatus} className="rounded-md border border-border px-2 py-1 text-xs hover:bg-muted disabled:opacity-50">
                    {updating ? 'Updating…' : `Change to ${nextStatus}`}
                </button>
            </DetailField>
        </DetailGrid>
    </WalletDetails>;
}
