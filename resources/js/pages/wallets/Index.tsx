import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import CategoryFormModal from './Category/CategoryFormModal';
import CategoryShowModal from './Category/CategoryShowModal';
import CategoryTable from './Category/CategoryTable';
import type { Category } from './types';
import { WalletCollectionToolbar, WalletEmpty, plural, useWalletCollection } from './WalletCollection';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Categories', href: '/walletcat' }];

const fields = {
    text: (category: Category) => [category.type, ...(category.subcategories ?? []).map((sub) => sub.name)].join(' '),
    nature: (category: Category) => category.category_nature,
    type: (category: Category) => category.type,
};

type Open = { mode: 'create' } | { mode: 'view' | 'edit' | 'delete'; category: Category } | null;

export default function Index({ categories }: { categories: Category[] }) {
    const collection = useWalletCollection(categories, fields);
    const [open, setOpen] = useState<Open>(null);
    const close = () => setOpen(null);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Categories" />

            <div className="space-y-5">
                {categories.length === 0 ? (
                    <>
                        <h1 className="col-heading">Categories</h1>
                        <WalletEmpty label="Categories sort your income and expenses, such as Food or Salary." createLabel="Create a category" onCreate={() => setOpen({ mode: 'create' })} />
                    </>
                ) : <>
                    <WalletCollectionToolbar title="Categories" item="category" onCreate={() => setOpen({ mode: 'create' })}
                        description={plural(categories.length, 'category', 'categories')}
                        controls={collection} withType withNature withArchive placeholder="Search categories" />
                    {collection.filtered.length === 0 ? (
                        <WalletEmpty label="No categories match these filters." />
                    ) : (
                        <CategoryTable categories={collection.filtered} onView={(category) => setOpen({ mode: 'view', category })}
                            onEdit={(category) => setOpen({ mode: 'edit', category })} onDelete={(category) => setOpen({ mode: 'delete', category })} />
                    )}
                </>}
            </div>

            <CategoryFormModal isOpen={open?.mode === 'create' || open?.mode === 'edit'} onClose={close} category={open?.mode === 'edit' ? open.category : null} />
            {open?.mode === 'view' && <CategoryShowModal category={open.category} onClose={close}
                onEdit={() => setOpen({ mode: 'edit', category: open.category })} onDelete={() => setOpen({ mode: 'delete', category: open.category })} />}
            {open?.mode === 'delete' && <DeleteCategory category={open.category} onClose={close} />}
        </AppLayout>
    );
}

/** A category with transactions cannot be deleted: the database would delete the transactions with it. It can be archived. */
function DeleteCategory({ category, onClose }: { category: Category; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const options = (done: string) => ({
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(done); onClose(); },
        onError: (errors: Record<string, string>) => notify.error('Nothing was changed', Object.values(errors).join(' ')),
    });
    const archive = () => router.put(`/walletcat/${category.id}`, {
        name: category.name, type: category.type, category_nature: category.category_nature,
        category_icon: category.category_icon || 'Layers', color: category.color || '#64748b', status: 'archive',
    }, options(`${category.name} archived`));

    if (category.records_count) {
        const archived = category.status === 'archive';
        return <ConfirmDialog title={`${category.name} is in use`} danger={false} confirmLabel="Archive it" processing={processing}
            onConfirm={archived ? undefined : archive} onClose={onClose}>
            <p>Deleting it would also delete its <strong>{plural(category.records_count, 'transaction')}</strong>, so it can’t be deleted.</p>
            <p>{archived ? 'It is already archived, so new transactions don’t offer it.' : 'Archive it instead. Its transactions stay as they are, and new transactions no longer offer it.'}</p>
        </ConfirmDialog>;
    }

    const also = [
        category.subcategories_count ? plural(category.subcategories_count, 'subcategory', 'subcategories') : '',
        category.templates_count ? plural(category.templates_count, 'template') : '',
    ].filter(Boolean).join(' and ');
    return <ConfirmDialog title={`Delete ${category.name}?`} confirmLabel="Delete" processing={processing} onClose={onClose}
        onConfirm={() => router.delete(`/walletcat/${category.id}`, options(`${category.name} deleted`))}>
        <p>{also && <>Its <strong>{also}</strong> will be deleted too. </>}This can’t be undone.</p>
    </ConfirmDialog>;
}
