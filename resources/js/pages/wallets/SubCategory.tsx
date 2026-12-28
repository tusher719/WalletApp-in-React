import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import ShowSubCategoryModal from './subcategory/ShowSubCategoryModal';
import SubCategoryForm from './subcategory/SubCategoryForm';
import SubCategoryTable from './subcategory/SubCategoryTable';
import type { ParentCategory, SubCategory } from './subcategory/types';
import { WalletCollectionToolbar, WalletEmpty, plural, useWalletCollection } from './WalletCollection';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Subcategories', href: '/walletsubcat' }];

const fields = {
    text: (sub: SubCategory) => sub.category.name,
    nature: (sub: SubCategory) => sub.nature,
};

type Open = { mode: 'create'; categoryId: number | null } | { mode: 'view' | 'edit' | 'delete'; sub: SubCategory } | null;

export default function SubCategoryIndex({ subcategories, categories }: { subcategories: SubCategory[]; categories: ParentCategory[] }) {
    const collection = useWalletCollection(subcategories, fields);
    const [open, setOpen] = useState<Open>(null);
    const close = () => setOpen(null);
    const create = () => setOpen({ mode: 'create', categoryId: null });
    const parents = new Set(subcategories.map((sub) => sub.category_id)).size;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Subcategories" />

            <div className="space-y-5">
                {subcategories.length === 0 ? (
                    <>
                        <h1 className="col-heading">Subcategories</h1>
                        <WalletEmpty label="Subcategories split a category into parts, such as Lunch and Dinner under Food." createLabel="Create a subcategory" onCreate={create} />
                    </>
                ) : <>
                    <WalletCollectionToolbar title="Subcategories" item="subcategory" onCreate={create}
                        description={`${subcategories.length} in ${plural(parents, 'category', 'categories')}`}
                        controls={collection} withNature withArchive placeholder="Search subcategories" />
                    {collection.filtered.length === 0 ? (
                        <WalletEmpty label="No subcategories match these filters." />
                    ) : (
                        <SubCategoryTable subcategories={collection.filtered} onView={(sub) => setOpen({ mode: 'view', sub })}
                            onEdit={(sub) => setOpen({ mode: 'edit', sub })} onDelete={(sub) => setOpen({ mode: 'delete', sub })}
                            onCreate={(categoryId) => setOpen({ mode: 'create', categoryId })} />
                    )}
                </>}
            </div>

            <SubCategoryForm isOpen={open?.mode === 'create' || open?.mode === 'edit'} onClose={close} categories={categories}
                subcategory={open?.mode === 'edit' ? open.sub : null} selectedCategoryId={open?.mode === 'create' ? open.categoryId : null} />
            {open?.mode === 'view' && <ShowSubCategoryModal subcategory={open.sub} onClose={close}
                onEdit={() => setOpen({ mode: 'edit', sub: open.sub })} onDelete={() => setOpen({ mode: 'delete', sub: open.sub })} />}
            {open?.mode === 'delete' && <DeleteSubCategory sub={open.sub} onClose={close} />}
        </AppLayout>
    );
}

function DeleteSubCategory({ sub, onClose }: { sub: SubCategory; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const remove = () => router.delete(`/walletsubcat/${sub.id}`, {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(`${sub.name} deleted`); onClose(); },
        onError: (errors) => notify.error('Could not delete it', Object.values(errors).join(' ')),
    });
    return <ConfirmDialog title={`Delete ${sub.name}?`} confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={onClose}>
        {Boolean(sub.records_count) && <p>Its <strong>{plural(sub.records_count!, 'transaction')}</strong> will stay in {sub.category.name}, without a subcategory.</p>}
        <p>This can’t be undone.</p>
    </ConfirmDialog>;
}
