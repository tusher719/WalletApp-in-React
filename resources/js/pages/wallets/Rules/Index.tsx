import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { matchRule } from '@/lib/category-rules';
import type { BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/rules.css';
import { CollectionDropdown, ItemIcon, StatusBadge, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import RuleForm, { type Rule } from './RuleForm';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Category rules', href: '/wallet/rules' }];

export default function Index({ rules }: { rules: Rule[] }) {
    const [search, setSearch] = useState('');
    const [type, setType] = useState('all');
    const [note, setNote] = useState('');
    const [open, setOpen] = useState<{ mode: 'new' } | { mode: 'edit' | 'delete'; rule: Rule } | null>(null);
    const [deleting, setDeleting] = useState(false);
    const close = () => setOpen(null);

    const query = search.trim().toLowerCase();
    const shown = rules.filter(({ words, category, subcategory }) => (type === 'all' || category?.type === type)
        && (!query || [...words, category?.name, subcategory].join(' ').toLowerCase().includes(query)));

    // The type of a transaction is known when a rule is used, here it can be either.
    const usable = rules.map((rule) => ({ ...rule, keywords: rule.words.join(',') }));
    const matches = ['expense', 'income'].flatMap((kind) => matchRule(usable, note, ({ category }) => category?.type === kind && category.status === 'active') ?? []);

    const remove = (rule: Rule) => router.delete(`/wallet/rules/${rule.id}`, {
        preserveScroll: true,
        onStart: () => setDeleting(true),
        onFinish: () => setDeleting(false),
        onSuccess: () => { notify.success('Rule deleted'); close(); },
        onError: () => notify.error('The rule could not be deleted', 'Please try again.'),
    });

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Category rules" />
        <div className="rule-page">
            {rules.length === 0 ? <>
                <h1 className="col-heading">Category rules</h1>
                <WalletEmpty label="Write “pathao” in a note and let the app choose Transport. Rules also fill in categories when you import a file." createLabel="Add a rule" onCreate={() => setOpen({ mode: 'new' })} />
            </> : <>
                <WalletCollectionToolbar title="Category rules" description={`${plural(rules.length, 'rule')} for new and imported transactions`} item="rule" onCreate={() => setOpen({ mode: 'new' })}
                    controls={{ search, setSearch }} placeholder="Search rules" filters={<CollectionDropdown label="Type" prefix="Type" value={type} onChange={setType} options={[
                        { value: 'all', label: 'Any' }, { value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' },
                    ]} />} />

                <div className="rule-try">
                    <label htmlFor="rule-note">Try a note</label>
                    <input id="rule-note" value={note} placeholder="e.g. Uber to the airport" autoComplete="off" onChange={(event) => setNote(event.target.value)} />
                    <p role="status">{!note.trim() ? 'Shows which category it would get.' : matches.length === 0 ? 'No rule fits this note.' : matches.map(({ id, category, subcategory }) =>
                        <span key={id}><ItemIcon icon={category?.category_icon ?? undefined} color={category?.color ?? undefined} small />{[category?.name, subcategory].filter(Boolean).join(', ')}</span>)}</p>
                </div>

                {shown.length === 0 ? <WalletEmpty label="No rules match these filters." /> : <ul className="rule-list">
                    {shown.map((rule) => {
                        const { id, words, category, subcategory } = rule;
                        const name = [category?.name, subcategory].filter(Boolean).join(', ');
                        return <li key={id} className="col-item">
                            <div className="rule-words">{words.map((word) => <span key={word}>{word}</span>)}</div>
                            <ArrowRight aria-label="becomes" />
                            <div className="rule-category">
                                <ItemIcon icon={category?.category_icon ?? undefined} color={category?.color ?? undefined} small />
                                <span>{name}<small>{category?.type === 'income' ? 'Income' : 'Expense'}{category && category.status !== 'active' && ', not used while the category is not active'}</small></span>
                                {category && <StatusBadge status={category.status} />}
                            </div>
                            <div className="col-item-actions">
                                <button type="button" aria-label={`Edit the rule for ${name}`} title="Edit" onClick={() => setOpen({ mode: 'edit', rule })}><Pencil aria-hidden="true" /></button>
                                <button type="button" aria-label={`Delete the rule for ${name}`} title="Delete" data-danger onClick={() => setOpen({ mode: 'delete', rule })}><Trash2 aria-hidden="true" /></button>
                            </div>
                        </li>;
                    })}
                </ul>}
            </>}
            <p className="rule-note">A rule never changes a category you chose yourself, or transactions you already have. <Link href="/wallet/records/import">Import a file</Link></p>
        </div>

        {open?.mode === 'new' && <RuleForm onClose={close} />}
        {open?.mode === 'edit' && <RuleForm rule={open.rule} onClose={close} />}
        {open?.mode === 'delete' && <ConfirmDialog title="Delete this rule?" confirmLabel="Delete" processing={deleting} onConfirm={() => remove(open.rule)} onClose={close}>
            <p>Notes with <strong>{open.rule.words.join(', ')}</strong> no longer choose {open.rule.category?.name}. Your transactions stay as they are.</p>
        </ConfirmDialog>}
    </AppLayout>;
}
