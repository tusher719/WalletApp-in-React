import IconDisplay from '../Category/IconDisplay';
import { DetailColor, DetailField, DetailGrid, detailDate, WalletDetails } from '../WalletDetails';
import type { Tag } from './types';

export default function ShowTag({ tag, onClose }: { tag: Tag; onClose: () => void }) {
    return <WalletDetails open onClose={onClose} title={tag.name} description="Tag details" color={tag.color || '#ec4899'} status={tag.status}
        icon={<IconDisplay iconName={tag.icon || 'Tag'} showTooltip={false} className="text-white" />}>
        <DetailGrid>
            <DetailField label="Slug">{tag.slug || 'N/A'}</DetailField>
            <DetailField label="Icon">{tag.icon || 'Tag'}</DetailField>
            <DetailField label="Color"><DetailColor color={tag.color} /></DetailField>
            <DetailField label="Created">{detailDate(tag.created_at)}</DetailField>
            <DetailField label="Created by">{tag.user?.name || 'N/A'}</DetailField>
            {tag.user?.email && <DetailField label="Email">{tag.user.email}</DetailField>}
        </DetailGrid>
    </WalletDetails>;
}
