import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { Pencil, Play, Star, Trash2 } from 'lucide-react';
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
    const rows = [
        { label: type === 'transfer' ? 'From' : 'Account', value: template.account?.name },
        ...(type === 'transfer' ? [{ label: 'To', value: template.to_account?.name ?? 'Not set' }] : []),
        { label: 'Category', value: [template.category?.name, template.subcategory?.name].filter(Boolean).join(' / ') },
    ];

    return <article className="col-item tpl-card" data-type={type}>
        <div className="col-item-main">
            <ItemIcon icon={template.icon} color={template.color} />
            <div className="col-item-text">
                <h3 title={name}>{name}</h3>
                <p>{usage(template)}</p>
            </div>
            <div className="col-item-actions">
                <button type="button" className="tpl-star" aria-pressed={favorite} aria-label={`Favorite: ${name}`} title={favorite ? 'Remove from favorites' : 'Add to favorites'} onClick={onFavorite}>
                    <Star aria-hidden="true" />
                </button>
            </div>
        </div>

        <p className="tpl-amount">
            <span>{TYPE_LABEL[type]}</span>
            {amount > 0 ? <strong><Money value={amount} sign={type === 'income' ? '+' : type === 'expense' ? '−' : 'none'} exact /></strong> : <em>Enter when used</em>}
        </p>

        <dl className="tpl-rows">
            {rows.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd title={value}>{value}</dd></div>)}
        </dl>

        {tags.length > 0 && <div className="tpl-tags" title={tags.map((tag) => tag.name).join(', ')}>
            {tags.slice(0, 3).map((tag) => <span key={tag.id} style={{ '--tag': tag.color } as CSSProperties}>{tag.name}</span>)}
            {tags.length > 3 && <span>+{tags.length - 3}</span>}
        </div>}

        {template.default_note && template.default_note !== name && <p className="tpl-note" title={template.default_note}>{template.default_note}</p>}

        <footer className="tpl-foot">
            <button type="button" className="tpl-use" aria-label={`Use ${name}`} onClick={onUse}><Play aria-hidden="true" />Use</button>
            <div className="col-item-actions">
                <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </footer>
    </article>;
}
