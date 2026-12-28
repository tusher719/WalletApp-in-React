import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IMAGE_TYPES, useImageUpload } from '@/hooks/use-image-upload';
import { useInitials } from '@/hooks/use-initials';
import { formatDate } from '@/lib/preferences';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Camera, ImageIcon, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import Cover from './Cover';
import CoverDialog from './CoverDialog';

export default function ProfileHero() {
    const { auth, accountStats } = usePage<SharedData & { accountStats?: { label: string; value: number; href: string }[] }>().props;
    const { user } = auth;
    const initials = useInitials()(user.name);
    const photo = useImageUpload('photo');
    const cover = useImageUpload('cover');
    const [choosing, setChoosing] = useState(false);

    return (
        <>
            <div className="hero-cover">
                <Cover name={user.preferences.cover} picture={user.cover_picture} />
                <button type="button" onClick={() => setChoosing(true)}>
                    <ImageIcon aria-hidden="true" />
                    Change cover
                </button>
            </div>
            <div className="hero-body">
                <label className="hero-photo" title={user.avatar ? 'Change photo' : 'Upload photo'}>
                    <Avatar className="size-full">
                        <AvatarImage src={user.avatar ?? undefined} alt="" className="object-cover" />
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <span>{photo.busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Camera aria-hidden="true" />}</span>
                    <input type="file" accept={IMAGE_TYPES} disabled={photo.busy} aria-label={user.avatar ? 'Change photo' : 'Upload photo'} onChange={photo.fromInput} />
                </label>
                <div className="hero-name">
                    <h1>{user.name}</h1>
                    <p>{[user.occupation, user.email].filter(Boolean).join(' · ')}</p>
                    <p>Member since {formatDate(user.created_at)}</p>
                </div>
                {accountStats && (
                    <ul className="hero-stats">
                        {accountStats.map((stat) => (
                            <li key={stat.label}>
                                <Link href={stat.href}>
                                    <strong>{stat.value.toLocaleString()}</strong>
                                    {stat.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                {user.bio && <p className="hero-bio">{user.bio}</p>}
            </div>
            {choosing && <CoverDialog user={user} upload={cover} onClose={() => setChoosing(false)} />}
            {photo.dialog}
            {cover.dialog}
        </>
    );
}
