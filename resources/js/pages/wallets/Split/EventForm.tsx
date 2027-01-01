import { type SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { WalletAppearance, WalletField, WalletFormDialog, WalletName } from '../WalletFormUI';
import FriendsInput, { isMe, withDraft, type Friend } from './FriendsInput';
import { FALLBACK, eventUrl, today, type SplitEvent } from './split';

/** Adds an event, or edits `event`. `start` fills in an idea, `known` are names from earlier events to choose from. */
export default function EventForm({ event, start, known = [], onClose }: { event?: SplitEvent; start?: { name: string; icon: string; color: string }; known?: string[]; onClose: () => void }) {
    const { name: me } = usePage<SharedData>().props.auth.user;
    const friends: Friend[] = event ? event.members.filter(({ is_me: mine }) => !mine).map(({ id, name }) => ({ id, name })) : [];
    const { data, setData, errors, setError, clearErrors, post, put, transform, processing, reset } = useForm({
        name: event?.name ?? start?.name ?? '', event_date: event?.date ?? today(), friends, with_me: event ? event.members.some(({ is_me: mine }) => mine) : true,
        icon: event?.icon ?? start?.icon ?? FALLBACK.icon, color: event?.color ?? start?.color ?? FALLBACK.color, note: event?.note ?? '',
    });
    const [draft, setDraft] = useState<{ text: string; editing: number | null }>({ text: '', editing: null });
    const change = (key: 'name' | 'event_date' | 'icon' | 'color' | 'note', value: string) => { clearErrors(key); setData(key, value); };
    const friendError = Object.entries(errors as Record<string, string>).find(([key]) => key.startsWith('friends'))?.[1];
    // A name that is typed but not added yet counts too.
    const joins = !data.with_me && draft.editing === null && isMe(draft.text, me);
    const everyone = joins ? data.friends : withDraft(data.friends, draft.text, draft.editing);
    const mine = data.with_me || joins;
    const count = everyone.length + Number(mine);

    const save = (submit: React.FormEvent) => {
        submit.preventDefault();
        if (count < 2) {
            setError('friends', mine ? 'Add at least one friend' : 'Add at least two people');
            return;
        }
        transform((form) => ({ ...form, friends: everyone, with_me: mine }));
        const visit = {
            preserveScroll: true,
            onSuccess: () => { notify.success(`${data.name} ${event ? 'saved' : 'added'}`); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('The event was not saved', Object.values(messages)[0]),
        };
        if (event) put(eventUrl(event), visit);
        else post('/wallet/split', visit);
    };

    return <WalletFormDialog open onClose={onClose} title={event ? 'Edit event' : 'New event'} description="Something you do with friends and pay for together."
        icon={data.icon} color={data.color} name={data.name} onSubmit={save} onReset={() => { reset(); clearErrors(); setDraft({ text: '', editing: null }); }} processing={processing} submitLabel={event ? 'Save changes' : 'Add event'}>
        <div className="split-head">
            <WalletName value={data.name} onChange={(name) => change('name', name)} error={errors.name} placeholder="e.g. Cox’s Bazar tour" />
            <WalletField label="Date" error={errors.event_date}>
                <input className="wallet-form-input" type="date" required aria-label="Date" value={data.event_date} onChange={(input) => change('event_date', input.target.value)} />
            </WalletField>
        </div>
        <div className="wallet-form-field">
            <div className="wallet-form-label split-label">Who takes part<span>{count > 1 ? `${count} people` : 'Friends need no account'}</span></div>
            <FriendsInput me={me} mine={data.with_me} friends={data.friends} known={known} draft={draft.text} editing={draft.editing} error={friendError}
                onDraft={(text, editing) => { clearErrors(); setDraft({ text, editing }); }} onChange={(next) => { clearErrors(); setData((current) => ({ ...current, friends: next })); }}
                onMine={(next) => { clearErrors(); setData((current) => ({ ...current, with_me: next })); }} />
        </div>
        <WalletField label="Note" error={errors.note}>
            <textarea className="wallet-form-input" aria-label="Note" rows={2} maxLength={1000} placeholder="Optional" value={data.note} onChange={(input) => change('note', input.target.value)} />
        </WalletField>
        <WalletAppearance icon={data.icon} color={data.color} onIcon={(icon) => change('icon', icon)} onColor={(color) => change('color', color)} iconError={errors.icon} colorError={errors.color} />
    </WalletFormDialog>;
}
