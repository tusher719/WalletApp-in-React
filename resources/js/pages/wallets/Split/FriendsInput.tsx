import { ChevronDown, Plus, X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, colorsOf } from './split';

export type Friend = { id: number | null; name: string };

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The friends with what is still in the field: a new name, or the new name of the friend at `editing`. */
export function withDraft(friends: Friend[], draft: string, editing: number | null): Friend[] {
    const name = draft.trim();
    if (!name) return friends;
    return editing === null ? [...friends, { id: null, name }] : friends.map((friend, index) => (index === editing ? { ...friend, name } : friend));
}

/** The user, by their own name or as "You". */
export const isMe = (name: string, me: string) => same(name, me) || same(name, 'you');

/** Everyone in one box. Enter or a comma adds a name, a click on a name changes it. Friends from earlier events (`known`) that match what is typed are in a list below it.
 * The user is in it from the start (`mine`), but can be taken out, and comes back from the same list. */
export default function FriendsInput({ me, mine, friends, known, draft, editing, error, onDraft, onChange, onMine }: {
    me: string; mine: boolean; friends: Friend[]; known: string[]; draft: string; editing: number | null; error?: string;
    onDraft: (draft: string, editing: number | null) => void; onChange: (friends: Friend[]) => void; onMine: (mine: boolean) => void;
}) {
    const input = useRef<HTMLInputElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const [place, setPlace] = useState<CSSProperties>({});
    const listId = useId();
    const [double, setDouble] = useState('');
    const [open, setOpen] = useState(false);
    /** Opened with the icon: everyone is in the list, also while nothing is typed. */
    const [browse, setBrowse] = useState(false);
    /** The name in the list that the arrow keys are at. None at first, so that Enter adds what was typed. */
    const [active, setActive] = useState(-1);
    // The same order every time, so a colour stays with its name while others come and go.
    const colors = colorsOf([me, ...known, ...friends.map(({ name }) => name)]);
    const taken = (name: string, except: number | null = null) => (mine && isMe(name, me)) || friends.some((friend, index) => index !== except && same(friend.name, name));
    const query = draft.trim().toLowerCase();
    const starts = (name: string) => Number(name.toLowerCase().startsWith(query));
    const found = open && (query || browse) && editing === null ? known.filter((name) => name.toLowerCase().includes(query) && !taken(name)).sort((a, b) => starts(b) - starts(a)).slice(0, browse ? undefined : 6) : [];
    // Nobody would think of typing "You", so that one is there before anything is typed.
    const offerMe = open && !mine && editing === null && ['you', me.toLowerCase()].some((name) => name.includes(query));
    const matches = [...(offerMe ? [{ name: me, isUser: true }] : []), ...found.map((name) => ({ name, isUser: false }))];
    const nobody = open && browse && editing === null && !matches.length;
    const listed = matches.length || Number(nobody);
    const people = friends.length + Number(mine);
    // The form scrolls and would cut the list off, so it lies on top of the page: below the box, or above it when there is more room.
    useLayoutEffect(() => {
        if (!listed) return;
        const follow = () => {
            const { top, bottom, left, width } = box.current!.getBoundingClientRect();
            const height = window.visualViewport?.height ?? window.innerHeight;
            const below = height - bottom - 12;
            const above = top - 12;
            const up = below < Math.min(listed * 38 + 10, 200) && above > below;
            setPlace({ left, width, maxHeight: Math.min(Math.max(up ? above : below, 60), 238), ...(up ? { bottom: window.innerHeight - top + 4 } : { top: bottom + 4 }) });
        };
        follow();
        window.addEventListener('resize', follow);
        window.addEventListener('scroll', follow, true);
        window.visualViewport?.addEventListener('resize', follow);
        return () => {
            window.removeEventListener('resize', follow);
            window.removeEventListener('scroll', follow, true);
            window.visualViewport?.removeEventListener('resize', follow);
        };
    }, [listed, people]);
    const message = double && draft ? `${double} is in the list already. Add a letter to tell them apart.` : error;

    /** Adds the names, and leaves the first one that is there already in the field. */
    const add = (names: string[]) => {
        const next = [...friends];
        let left = '';
        let joined = mine;
        names.map((name) => name.trim().slice(0, 100)).filter(Boolean).forEach((name) => {
            if (!joined && isMe(name, me)) joined = true;
            else if (isMe(name, me) || next.some((friend) => same(friend.name, name))) left ||= name;
            else next.push({ id: null, name });
        });
        setDouble(left);
        if (next.length > friends.length) onChange(next);
        if (joined !== mine) onMine(joined);
        onDraft(left, null);
    };
    const choose = ({ name, isUser }: { name: string; isUser: boolean }) => {
        setDouble('');
        // It stays open to choose more than one.
        setOpen(browse);
        setActive(-1);
        if (isUser) onMine(true);
        else onChange([...friends, { id: null, name }]);
        onDraft('', null);
    };
    const commit = () => {
        setOpen(false);
        if (editing === null) add([draft]);
        else if (draft.trim() && taken(draft, editing)) setDouble(draft.trim());
        else {
            setDouble('');
            onChange(withDraft(friends, draft, editing));
            onDraft('', null);
        }
    };
    const type = (value: string) => {
        setDouble('');
        setOpen(true);
        setActive(-1);
        if (editing === null && /[,\n]/.test(value)) {
            const names = value.split(/[,\n]/);
            // What comes after the last comma is still being typed.
            const last = names.pop()!.trimStart();
            add(names);
            if (last) onDraft(last, null);
        } else onDraft(value, editing);
    };
    const edit = (index: number) => {
        setDouble('');
        onDraft(friends[index].name, index);
        input.current?.focus();
    };
    const remove = (index: number) => {
        setDouble('');
        onChange(friends.filter((_, at) => at !== index));
        // The field may be about this friend, or about one that moves up.
        if (editing !== null) onDraft('', null);
        input.current?.focus({ preventScroll: true });
    };

    const toggle = (next: boolean) => {
        setDouble('');
        if (editing !== null) onDraft('', null);
        input.current?.focus({ preventScroll: true });
        setOpen(next);
        setBrowse(next);
        setActive(-1);
    };
    const leave = () => {
        setDouble('');
        onMine(false);
        input.current?.focus({ preventScroll: true });
    };

    return <div>
        <div ref={box} className="split-box" data-bad={message ? true : undefined} onClick={(event) => { if (event.target === event.currentTarget) input.current?.focus(); }}>
            {mine && <span className="split-chip" data-me>
                <Avatar name={me} colors={colors} /><span>You</span>
                <button type="button" title="Remove" aria-label="Remove yourself" onClick={leave}><X aria-hidden="true" /></button>
            </span>}
            {friends.map((friend, index) => <span key={friend.id ?? `new-${friend.name}`} className="split-chip" data-editing={editing === index || undefined}>
                <Avatar name={friend.name} colors={colors} />
                <button type="button" title="Change the name" aria-label={`Change ${friend.name}`} onClick={() => edit(index)}>{friend.name}</button>
                <button type="button" title="Remove" aria-label={`Remove ${friend.name}`} onClick={() => remove(index)}><X aria-hidden="true" /></button>
            </span>)}
            <span className="split-type">
                <input ref={input} role="combobox" aria-expanded={matches.length > 0} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={matches[active] ? `${listId}-${active}` : undefined}
                    onFocus={() => { setOpen(true); setActive(-1); }} onBlur={() => { setOpen(false); setBrowse(false); }} aria-label={editing === null ? 'Add a friend' : `New name for ${friends[editing]?.name}`} aria-invalid={Boolean(message)} autoComplete="off" enterKeyHint="done" maxLength={editing === null ? undefined : 100}
                    placeholder={friends.length || !mine ? 'Add another' : 'Type a name, then Enter'} value={draft} onChange={(event) => type(event.target.value)}
                    onPaste={(event) => {
                        // A list copied from a chat has a name on each line, which the field itself would join.
                        const text = event.clipboardData.getData('text');
                        if (editing !== null || !/\n/.test(text.trim())) return;
                        event.preventDefault();
                        add(`${draft}${text}`.split(/[,\r\n]+/));
                    }}
                    onKeyDown={(event) => {
                        if (event.nativeEvent.isComposing) return;
                        if (matches.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                            event.preventDefault();
                            // One step before the first name is the field itself.
                            const count = matches.length + 1;
                            setActive(((active + 1 + (event.key === 'ArrowDown' ? 1 : -1) + count) % count) - 1);
                        } else if (event.key === 'ArrowDown' && editing === null) { event.preventDefault(); toggle(true); }
                        else if (event.key === 'Enter' && matches[active]) { event.preventDefault(); choose(matches[active]); }
                        else if (event.key === 'Escape' && listed) { event.preventDefault(); setOpen(false); setBrowse(false); }
                        else if (event.key === 'Enter' && (draft.trim() || editing !== null)) { event.preventDefault(); commit(); }
                        else if (event.key === 'Escape' && (draft || editing !== null)) { event.preventDefault(); setDouble(''); onDraft('', null); }
                        else if (event.key === 'Backspace' && !draft && editing === null && friends.length) { event.preventDefault(); edit(friends.length - 1); }
                    }} />
                {draft.trim() && <button type="button" onClick={() => { commit(); input.current?.focus(); }}>{editing === null ? <><Plus aria-hidden="true" />Add</> : 'Save'}</button>}
                {/* The arrow down key does the same, so Tab can skip it. */}
                <button type="button" className="split-open" tabIndex={-1} aria-label="Show earlier friends" title="Show earlier friends" aria-expanded={open && browse} onMouseDown={(event) => event.preventDefault()} onClick={() => toggle(!(open && browse))}><ChevronDown aria-hidden="true" /></button>
            </span>
        </div>
        {matches.length > 0 && createPortal(<ul id={listId} style={place} className="split-matches" role="listbox" aria-label="People to add">
            {/* Pressing must not take the focus from the field, which would close the list before the click. */}
            {matches.map((match, index) => <li key={match.isUser ? 'me' : match.name} id={`${listId}-${index}`} role="option" aria-selected={index === active} ref={(item) => { if (index === active) item?.scrollIntoView({ block: 'nearest' }); }} onMouseDown={(event) => event.preventDefault()} onMouseEnter={() => setActive(index)} onClick={() => choose(match)}>
                <Avatar name={match.name} colors={colors} /><span>{match.isUser ? 'You' : match.name}</span>{match.isUser && <small>{me}</small>}
            </li>)}
        </ul>, document.body)}
        {nobody && createPortal(<p className="split-matches split-nobody" style={place}>{query ? 'Nobody by that name yet. Press Enter to add it.' : known.length ? 'Everyone is in it already.' : 'No friends from earlier events yet. Type a name.'}</p>, document.body)}
        {message && <p className="wallet-form-error" role="alert">{message}</p>}
    </div>;
}
