import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { ExternalLink, Link2, Link2Off } from 'lucide-react';
import { useState } from 'react';
import { eventUrl, type Guests, type SplitEvent } from './split';

/** Turns the page for friends on and off, and says what they can do there. */
export default function GuestLink({ event, guests }: { event: SplitEvent; guests: Guests }) {
    const [busy, setBusy] = useState(false);
    const [asking, setAsking] = useState(false);
    const save = (on: boolean, canAdd: boolean, done: string) => router.put(`${eventUrl(event)}/guests`, { on, can_add: canAdd }, {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setBusy(true),
        onFinish: () => { setBusy(false); setAsking(false); },
        onSuccess: () => notify.success(done),
        onError: (messages) => notify.error('That did not work', Object.values(messages)[0]),
    });

    if (!guests.url) return <div className="split-link-none">
        <i aria-hidden="true"><Link2 /></i>
        <strong>Give friends a page to look at</strong>
        <p>Who has the link sees the expenses, the shares and who owes what, without an account. They can’t change anything.</p>
        <button type="button" disabled={busy} onClick={() => save(true, false, 'The link is ready')}>{busy ? 'Making it…' : 'Make a link'}</button>
    </div>;

    return <div className="split-link">
        <div><input readOnly aria-label="Link to the guest page" value={guests.url} onFocus={(input) => input.target.select()} />
            <a href={guests.url} target="_blank" rel="noopener noreferrer" aria-label="Open the guest page" title="Open the guest page"><ExternalLink aria-hidden="true" /></a></div>
        <p>Anyone with this link can see the event. Your note, Loans and Records are not on it.</p>
        <label className="split-forgive">
            <input type="checkbox" checked={guests.can_add} disabled={busy} onChange={(input) => save(true, input.target.checked, input.target.checked ? 'Friends can send expenses now' : 'Friends can only look now')} />
            <span>Friends can send expenses<small>{guests.can_add ? 'You approve each one before it counts.' : 'Now they can only look.'}</small></span>
        </label>
        {asking ? <p className="split-link-off">The link stops working for everyone. A new one will be different.
            <span><button type="button" onClick={() => setAsking(false)}>Keep it</button><button type="button" data-danger disabled={busy} onClick={() => save(false, false, 'The link is off')}>Turn off</button></span></p>
            : <button type="button" className="split-link-stop" onClick={() => setAsking(true)}><Link2Off aria-hidden="true" />Turn off the link</button>}
    </div>;
}
