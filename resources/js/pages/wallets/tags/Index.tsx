import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { WalletCollectionToolbar, WalletEmpty, plural, useWalletCollection } from '../WalletCollection';
import ShowTag from './ShowTag';
import TableTag from './TableTag';
import TagForm from './TagForm';
import type { Tag } from './types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Tags', href: '/wallettags' }];

type Open = { mode: 'create' } | { mode: 'view' | 'edit' | 'delete'; tag: Tag } | null;

export default function Index({ tags }: { tags: Tag[] }) {
    const collection = useWalletCollection(tags);
    const [open, setOpen] = useState<Open>(null);
    const close = () => setOpen(null);
    const unused = tags.filter((tag) => !tag.records_count).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tags" />

            <div className="space-y-5">
                {tags.length === 0 ? (
                    <>
                        <h1 className="col-heading">Tags</h1>
                        <WalletEmpty label="Tags mark transactions across categories, such as Eid or Office." createLabel="Create a tag" onCreate={() => setOpen({ mode: 'create' })} />
                    </>
                ) : <>
                    <WalletCollectionToolbar title="Tags" item="tag" onCreate={() => setOpen({ mode: 'create' })}
                        description={plural(tags.length, 'tag') + (unused ? `, ${unused} not used yet` : '')}
                        controls={collection} placeholder="Search tags" />
                    {collection.filtered.length === 0 ? (
                        <WalletEmpty label="No tags match these filters." />
                    ) : (
                        <TableTag tags={collection.filtered} onView={(tag) => setOpen({ mode: 'view', tag })}
                            onEdit={(tag) => setOpen({ mode: 'edit', tag })} onDelete={(tag) => setOpen({ mode: 'delete', tag })} />
                    )}
                </>}
            </div>

            <TagForm isOpen={open?.mode === 'create' || open?.mode === 'edit'} onClose={close} tag={open?.mode === 'edit' ? open.tag : null} />
            {open?.mode === 'view' && <ShowTag tag={open.tag} onClose={close}
                onEdit={() => setOpen({ mode: 'edit', tag: open.tag })} onDelete={() => setOpen({ mode: 'delete', tag: open.tag })} />}
            {open?.mode === 'delete' && <DeleteTag tag={open.tag} onClose={close} />}
        </AppLayout>
    );
}

function DeleteTag({ tag, onClose }: { tag: Tag; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const remove = () => router.delete(`/wallettags/${tag.id}`, {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(`${tag.name} deleted`); onClose(); },
        onError: (errors) => notify.error('Could not delete it', Object.values(errors).join(' ')),
    });
    return <ConfirmDialog title={`Delete ${tag.name}?`} confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={onClose}>
        {Boolean(tag.records_count) && <p>It will be removed from <strong>{plural(tag.records_count!, 'transaction')}</strong>. The transactions stay.</p>}
        <p>This can’t be undone.</p>
    </ConfirmDialog>;
}
