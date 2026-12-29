import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { Ellipsis, Pencil, Star, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { Money } from '../Dashboard/format';
import { ItemIcon } from '../WalletCollection';
import { TYPE_LABEL, type Template } from './types';

interface Props { template: Template; onUse: () => void; onEdit: () => void; onDelete: () => void; onFavorite: () => void }

function lastUsed({ usage_count, last_used_at }: Template) {
    if (!usage_count) return 'Not used yet';
    const day = last_used_at && dayjs(last_used_at);
    return day ? `Last used ${formatDate(day, !day.isSame(dayjs(), 'year'))}` : undefined;
}

function Amount({ template: { type, default_amount } }: { template: Template }) {
    const amount = Number(default_amount);
    return amount > 0
        ? <strong className="tpl-amount"><Money value={amount} sign={type === 'income' ? '+' : type === 'expense' ? '−' : 'none'} exact /></strong>
        : <em className="tpl-amount">Any amount</em>;
}

function Uses({ template }: { template: Template }) {
    return <span className="tpl-uses" title={lastUsed(template)}>{template.usage_count ? `${template.usage_count}×` : 'Not used yet'}</span>;
}

function TemplateMenu({ template, onEdit, onDelete, onFavorite }: Omit<Props, 'onUse'>) {
    // Edit and Delete open a dialog, which keeps the focus.
    const opensDialog = useRef(false);
    const openDialog = (open: () => void) => () => { opensDialog.current = true; open(); };

    return <div className="col-item-actions">
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <button type="button" aria-label={`More for ${template.name}`} title="More"><Ellipsis aria-hidden="true" /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="wallet-filter-menu" onCloseAutoFocus={(event) => {
                if (opensDialog.current) event.preventDefault();
                opensDialog.current = false;
            }}>
                <DropdownMenuItem onSelect={onFavorite}><Star aria-hidden="true" />{template.is_favorite ? 'Remove from favorites' : 'Add to favorites'}</DropdownMenuItem>
                <DropdownMenuItem onSelect={openDialog(onEdit)}><Pencil aria-hidden="true" />Edit</DropdownMenuItem>
                <DropdownMenuItem onSelect={openDialog(onDelete)}><Trash2 aria-hidden="true" />Delete</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    </div>;
}

/** A template as a tile (favorites) or a row of the list. The name uses it, and its click area covers everything but the menu. */
export default function TemplateCard({ row = false, onUse, ...props }: Props & { row?: boolean }) {
    const { template } = props;
    const { name, type } = template;
    const category = [template.category?.name, template.subcategory?.name].filter(Boolean).join(' / ');
    const accounts = type === 'transfer' ? `${template.account?.name} → ${template.to_account?.name ?? 'Not set'}` : template.account?.name;
    const meta = [category, accounts].filter(Boolean).join(' · ');

    const main = <>
        <ItemIcon icon={template.icon} color={template.color} />
        <div className="col-item-text">
            <div className="col-item-name"><button type="button" title={name} aria-label={`Use ${name}`} onClick={onUse}>{name}</button></div>
            <p title={`${TYPE_LABEL[type]} · ${meta}`}>{row ? meta : type === 'transfer' ? accounts : category || accounts}</p>
        </div>
    </>;

    if (row) return <li className="col-item tpl-item tpl-row" data-type={type}>
        {main}
        <Uses template={template} />
        <Amount template={template} />
        <span className="tpl-use" aria-hidden="true">Use</span>
        <TemplateMenu {...props} />
    </li>;

    return <li className="col-item tpl-item" data-type={type}>
        <div className="col-item-main">{main}<TemplateMenu {...props} /></div>
        <div className="tpl-tile-foot"><Amount template={template} /><Uses template={template} /></div>
    </li>;
}
