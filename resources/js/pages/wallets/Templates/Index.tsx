import ConfirmDialog from '@/components/ui/confirm-dialog';
import { useTransactionModal } from '@/contexts/TransactionModalContext';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { Receipt } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/templates.css';
import { CollectionDropdown, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import TemplateCard from './TemplateCard';
import TemplateForm from './TemplateForm';
import { TYPE_LABEL, type Template } from './types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Templates', href: '/wallets/templates' }];

type Open = { mode: 'create' } | { mode: 'edit' | 'delete'; template: Template } | null;

const sorters: Record<string, (a: Template, b: Template) => number> = {
    used: (a, b) => b.usage_count - a.usage_count || a.name.localeCompare(b.name),
    recent: (a, b) => (b.last_used_at ?? '').localeCompare(a.last_used_at ?? '') || b.id - a.id,
    az: (a, b) => a.name.localeCompare(b.name),
};

export default function Index({ templates }: { templates: Template[] }) {
    const { openModal } = useTransactionModal();
    const [search, setSearch] = useState('');
    const [type, setType] = useState('all');
    const [sort, setSort] = useState('used');
    const [open, setOpen] = useState<Open>(null);
    const [deleting, setDeleting] = useState(false);
    const close = () => setOpen(null);
    const add = () => setOpen({ mode: 'create' });

    const query = search.trim().toLowerCase();
    const text = (item: Template) => [item.name, item.default_note, item.account?.name, item.to_account?.name, item.category?.name, item.subcategory?.name, ...item.tags.map((tag) => tag.name)].join(' ').toLowerCase();
    const shown = templates.filter((item) => (type === 'all' || item.type === type) && (!query || text(item).includes(query))).sort(sorters[sort]);
    const favorites = shown.filter((item) => item.is_favorite);
    const groups = [
        { title: 'Favorites', items: favorites, favorite: true },
        { title: favorites.length ? 'Other templates' : 'Templates', items: shown.filter((item) => !item.is_favorite), favorite: false },
    ].filter(({ items }) => items.length);

    const used = templates.reduce((sum, item) => sum + item.usage_count, 0);
    const count = (value: string) => templates.filter((item) => item.type === value).length;

    const toggleFavorite = (template: Template) => router.post(route('template.favorite', template.id), {}, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => notify.success(template.is_favorite ? `${template.name} removed from favorites` : `${template.name} added to favorites`),
        onError: (errors) => notify.error('Could not change it', Object.values(errors).join(' ')),
    });
    const remove = (template: Template) => router.delete(route('template.destroy', template.id), {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setDeleting(true),
        onFinish: () => setDeleting(false),
        onSuccess: () => { notify.success(`${template.name} deleted`); close(); },
        onError: (errors) => notify.error('Could not delete it', Object.values(errors).join(' ')),
    });

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Templates" />

        <div className="space-y-5">
            {templates.length === 0 ? <>
                <h1 className="col-heading">Templates</h1>
                <WalletEmpty label="Save a transaction you make often, and add it again with a few clicks." createLabel="Add a template" onCreate={add} />
            </> : <>
                <WalletCollectionToolbar title="Templates" description={`${plural(templates.length, 'template')}, used ${plural(used, 'time')}`} item="template" onCreate={add}
                    controls={{ search, setSearch }} placeholder="Search templates" filters={<>
                        <CollectionDropdown label="Type" prefix="Type" value={type} onChange={setType} options={[
                            { value: 'all', label: 'Any' }, ...Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label: `${label} (${count(value)})` })),
                        ]} />
                        <CollectionDropdown label="Sort" prefix="Sort" value={sort} onChange={setSort} options={[
                            { value: 'used', label: 'Most used' }, { value: 'recent', label: 'Last used' }, { value: 'az', label: 'Name A–Z' },
                        ]} />
                        <button type="button" className="col-create tpl-transaction" aria-label="Add transaction" title="Add transaction" onClick={() => openModal()}>
                            <Receipt className="h-4 w-4" aria-hidden="true" /><span>Transaction</span>
                        </button>
                    </>} />

                {groups.length === 0 && <WalletEmpty label="No templates match these filters." />}
                {groups.map(({ title, items, favorite }) => <section key={title} className="tpl-group">
                    <h2>{title} <span>{items.length}</span></h2>
                    <ul className={favorite ? 'col-grid' : 'tpl-list'}>
                        {items.map((template) => <TemplateCard key={template.id} row={!favorite} template={template} onUse={() => openModal(template as never)}
                            onFavorite={() => toggleFavorite(template)} onEdit={() => setOpen({ mode: 'edit', template })} onDelete={() => setOpen({ mode: 'delete', template })} />)}
                    </ul>
                </section>)}
            </>}
        </div>

        {open?.mode === 'create' && <TemplateForm onClose={close} />}
        {open?.mode === 'edit' && <TemplateForm template={open.template} onClose={close} />}
        {open?.mode === 'delete' && <ConfirmDialog title={`Delete ${open.template.name}?`} confirmLabel="Delete" processing={deleting} onConfirm={() => remove(open.template)} onClose={close}>
            <p>{open.template.usage_count > 0 ? 'Transactions made with it stay as they are. ' : ''}This can’t be undone.</p>
        </ConfirmDialog>}
    </AppLayout>;
}
