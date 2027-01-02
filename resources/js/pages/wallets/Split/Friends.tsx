import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, router } from '@inertiajs/react';
import { ImagePlus, Pencil, Sparkles } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import '../../../../css/split.css';
import { Money } from '../Dashboard/format';
import { CollectionDropdown, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import FriendForm from './FriendForm';
import PictureForm from './PictureForm';
import { draw, toFile } from './pictures';
import { Avatar, Faces, colorsOf, facesOf, friendUrl, sumOf, type FriendInfo, type FriendPart } from './split';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Split', href: '/wallet/split' }, { title: 'Friends', href: '/wallet/split/friends' }];

type Friend = FriendInfo & { parts: FriendPart[] };

/** As many pictures as one upload can carry. */
const AT_ONCE = 20;

export default function Friends({ friends }: { friends: Friend[] }) {
    const [search, setSearch] = useState('');
    const [show, setShow] = useState('all');
    const [open, setOpen] = useState<{ form?: Friend } | { picture: Friend } | null>(null);
    const [drawing, setDrawing] = useState(false);
    const close = () => setOpen(null);
    const colors = colorsOf(friends.map(({ name }) => name));
    const query = search.trim().toLowerCase();
    const shown = friends.filter(({ name, phone, email, parts }) => (!query || `${name} ${phone ?? ''} ${email ?? ''} ${parts.map(({ event }) => event.name).join(' ')}`.toLowerCase().includes(query))
        && (show === 'all' || parts.some(({ balance }) => balance !== 0) === (show === 'open')));
    const bare = friends.filter(({ photo }) => !photo).slice(0, AT_ONCE);

    const drawAll = async () => {
        setDrawing(true);
        try {
            const pictures = await draw('color', bare.map(({ name }) => `${name}-0`), false);
            const files = await Promise.all(pictures.map(toFile));
            router.post('/wallet/split/friends/photos', { images: Object.fromEntries(bare.map(({ id }, index) => [id, files[index]])) }, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => notify.success(`${plural(bare.length, 'picture')} made`),
                onError: (messages) => notify.error('The pictures were not saved', Object.values(messages)[0]),
                onFinish: () => setDrawing(false),
            });
        } catch {
            setDrawing(false);
            notify.error('The pictures could not be made. Please try again.');
        }
    };

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Friends" />
        <Faces.Provider value={facesOf(friends)}>
            <div className="bud-page">
                <WalletCollectionToolbar title="Friends" description={plural(friends.length, 'friend')} item="friend" onCreate={() => setOpen({})} controls={{ search, setSearch }} placeholder="Search friends and events"
                    filters={<CollectionDropdown label="Show" prefix="Show" value={show} onChange={setShow} options={[{ value: 'all', label: 'All' }, { value: 'open', label: 'Open' }, { value: 'even', label: 'Even' }]} />} />
                {bare.length > 0 && <p className="split-bare"><span>{bare.length === 1 ? `${bare[0].name} has no picture yet.` : `${bare.length} friends have no picture yet.`}</span>
                    <button type="button" disabled={drawing} onClick={drawAll}><Sparkles aria-hidden="true" />{drawing ? 'Making…' : bare.length === 1 ? 'Make one' : 'Make pictures for all'}</button></p>}
                {shown.length === 0 && <WalletEmpty label={friends.length ? 'No friends match these filters.' : 'Friends you share costs with show up here.'} onCreate={friends.length ? undefined : () => setOpen({})} createLabel="Add a friend" />}
                <div className="col-grid">{shown.map((friend) => {
                    const balance = sumOf(friend.parts, 'balance');
                    return <article key={friend.id} className="col-item split-friend">
                        <div className="col-item-main">
                            <Avatar name={friend.name} colors={colors} />
                            <div className="col-item-text">
                                <h3><Link href={friendUrl(friend)} title={friend.name}>{friend.name}</Link></h3>
                                <p>{friend.phone || friend.email || 'No phone or email'}</p>
                            </div>
                            <div className="col-item-actions">
                                <button type="button" aria-label={`Picture of ${friend.name}`} title="Picture" onClick={() => setOpen({ picture: friend })}><ImagePlus aria-hidden="true" /></button>
                                <button type="button" aria-label={`Edit ${friend.name}`} title="Edit" onClick={() => setOpen({ form: friend })}><Pencil aria-hidden="true" /></button>
                            </div>
                        </div>
                        <footer><span>{friend.parts.length ? plural(friend.parts.length, 'event') : 'No events yet'}</span>{friend.parts.length > 0 && <span data-state={balance > 0 ? 'gets' : balance < 0 ? 'owes' : undefined}>{balance ? <>{balance > 0 ? 'Gets' : 'Owes'} <b><Money value={Math.abs(balance)} exact /></b></> : 'Even'}</span>}</footer>
                    </article>;
                })}</div>
            </div>
        </Faces.Provider>
        {open && 'picture' in open && <PictureForm friend={open.picture} onClose={close} />}
        {open && !('picture' in open) && <FriendForm friend={open.form} onClose={close} />}
    </AppLayout>;
}
