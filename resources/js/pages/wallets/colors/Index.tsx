import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import '../../../../css/colors.css';
import { CollectionDropdown, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import { hexToHsv } from '../WalletColorPicker';
import ColorCard from './ColorCard';
import ColorForm from './ColorForm';
import { colorName, type Color } from './types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Colors', href: '/colors/all' }];

type Open = { mode: 'create' } | { mode: 'edit' | 'delete'; color: Color } | null;

/** Rainbow order, with greys at the end. */
const shade = ({ color_code }: Color) => {
    const { h, s } = hexToHsv(color_code);
    return s < 0.1 ? 360 : h;
};

export default function Index({ colors }: { colors: Color[] }) {
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('recent');
    const [open, setOpen] = useState<Open>(null);
    const close = () => setOpen(null);

    const query = search.trim().toLowerCase();
    const shown = colors.filter((color) => `${color.color_name ?? ''} ${color.color_code}`.toLowerCase().includes(query));
    if (sort === 'az') shown.sort((a, b) => colorName(a).localeCompare(colorName(b)));
    if (sort === 'shade') shown.sort((a, b) => shade(a) - shade(b));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Colors" />

            <div className="color-page space-y-5">
                {colors.length === 0 ? (
                    <>
                        <h1 className="col-heading">Colors</h1>
                        <WalletEmpty label="Save the shades you like, with a name for each." createLabel="Create a color" onCreate={() => setOpen({ mode: 'create' })} />
                    </>
                ) : <>
                    <WalletCollectionToolbar title="Colors" item="color" description={plural(colors.length, 'color')} onCreate={() => setOpen({ mode: 'create' })}
                        controls={{ search, setSearch }} placeholder="Search colors by name or code"
                        filters={<CollectionDropdown label="Sort" prefix="Sort" value={sort} onChange={setSort} options={[
                            { value: 'recent', label: 'Newest' }, { value: 'az', label: 'Name A–Z' }, { value: 'shade', label: 'Shade' },
                        ]} />} />
                    {shown.length === 0 ? (
                        <WalletEmpty label="No colors match this search." />
                    ) : (
                        <div className="color-grid">
                            {shown.map((color) => <ColorCard key={color.id} color={color}
                                onEdit={() => setOpen({ mode: 'edit', color })} onDelete={() => setOpen({ mode: 'delete', color })} />)}
                        </div>
                    )}
                </>}
            </div>

            <ColorForm isOpen={open?.mode === 'create' || open?.mode === 'edit'} onClose={close} color={open?.mode === 'edit' ? open.color : null} />
            {open?.mode === 'delete' && <DeleteColor color={open.color} onClose={close} />}
        </AppLayout>
    );
}

function DeleteColor({ color, onClose }: { color: Color; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const name = colorName(color);
    const remove = () => router.delete(`/colors/${color.id}`, {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(`${name} deleted`); onClose(); },
        onError: (errors) => notify.error('Could not delete it', Object.values(errors).join(' ')),
    });
    return <ConfirmDialog title={`Delete ${name}?`} confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={onClose}>
        <p>Anything already using this shade keeps it. This can’t be undone.</p>
    </ConfirmDialog>;
}
