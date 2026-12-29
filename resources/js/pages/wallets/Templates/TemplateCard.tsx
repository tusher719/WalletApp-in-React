import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { Pencil, Star, Trash2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Money } from '../Dashboard/format';
import { ItemIcon } from '../WalletCollection';
import { TYPE_LABEL, type Template } from './types';

function usage({ usage_count, last_used_at }: Template) {
    if (!usage_count) return 'Not used yet';
    const day = last_used_at && dayjs(last_used_at);
    return `Used ${usage_count}×${day ? `, last ${formatDate(day, !day.isSame(dayjs(), 'year'))}` : ''}`;
}

export default function TemplateCard({ template, onUse, onEdit, onDelete, onFavorite }: {
    template: Template; onUse: () => void; onEdit: () => void; onDelete: () => void; onFavorite: () => void;
}) {
    const { name, type, is_favorite: favorite, tags } = template;
    const amount = Number(template.default_amount);
    const category = [template.category?.name, template.subcategory?.name].filter(Boolean).join(' / ');
    const accounts = type === 'transfer' ? `${template.account?.name} → ${template.to_account?.name ?? 'Not set'}` : template.account?.name;
    const from = [TYPE_LABEL[type], accounts].filter(Boolean).join(' · ');
    const note = template.default_note !== name ? template.default_note : null;

    return <article className="col-item tpl-card" data-type={type}>
        <div className="col-item-main">
            <ItemIcon icon={template.icon} color={template.color} />
            <div className="col-item-text">
                <h3 title={name}>{name}</h3>
                {category && <p title={category}>{category}</p>}
            </div>
            <div className="col-item-actions">
                <button type="button" className="tpl-star" aria-pressed={favorite} aria-label={`Favorite: ${name}`} title={favorite ? 'Remove from favorites' : 'Add to favorites'} onClick={onFavorite}>
                    <Star aria-hidden="true" />
                </button>
            </div>
        </div>

        <div className="tpl-main">
            <div>
                {amount > 0 ? <strong><Money value={amount} sign={type === 'income' ? '+' : type === 'expense' ? '−' : 'none'} exact /></strong> : <em>Any amount</em>}
                <p title={from}>{from}</p>
            </div>
            <button type="button" className="tpl-use" aria-label={`Use ${name}`} onClick={onUse}>Use</button>
        </div>

        {(tags.length > 0 || note) && <div className="tpl-tags">
            {tags.slice(0, 3).map((tag) => <span key={tag.id} title={tag.name} style={{ '--tag': tag.color } as CSSProperties}>{tag.name}</span>)}
            {tags.length > 3 && <span title={tags.slice(3).map((tag) => tag.name).join(', ')}>+{tags.length - 3}</span>}
            {note && <p title={note}>{note}</p>}
        </div>}

        <footer className="tpl-foot">
            <p>{usage(template)}</p>
            <div className="col-item-actions">
                <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </footer>
    </article>;
}
