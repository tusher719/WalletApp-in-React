import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { WalletChoice, WalletField, WalletFormDialog } from '../../wallets/WalletFormUI';
import { PRIORITIES, type Priority, type TaskList } from '../tasks';

/** Adds a list, or edits `list`. `start` fills in a suggestion. */
export default function ListForm({ list, start, onClose }: { list?: TaskList; start?: { title: string; description: string }; onClose: () => void }) {
    const { data, setData, errors, clearErrors, post, put, processing, reset } = useForm({
        title: list?.title ?? start?.title ?? '', description: list?.description ?? start?.description ?? '', priority: list?.priority ?? ('medium' as Priority),
    });
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData(key, value); };

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        const visit = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => { notify.success(`${data.title} ${list ? 'saved' : 'added'}`); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('The list was not saved', Object.values(messages)[0]),
        };
        if (list) put(`/tasklists/${list.id}`, visit);
        else post('/tasklists', visit);
    };

    return <WalletFormDialog open onClose={onClose} title={list ? 'Edit list' : 'New list'} description="A list keeps tasks that belong together."
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={list ? 'Save changes' : 'Add list'}>
        <WalletField label="Title" error={errors.title}>
            <input className="wallet-form-input" aria-label="Title" data-autofocus required maxLength={255} placeholder="e.g. Shopping"
                value={data.title} onChange={(event) => change('title', event.target.value)} />
        </WalletField>
        <WalletChoice label="Priority" value={data.priority} onChange={(value) => change('priority', value)} options={PRIORITIES} error={errors.priority} hint="Lists with a high priority come first." />
        <WalletField label="Description" error={errors.description}>
            <textarea className="wallet-form-input" aria-label="Description" rows={3} maxLength={5000} placeholder="Optional" value={data.description} onChange={(event) => change('description', event.target.value)} />
        </WalletField>
    </WalletFormDialog>;
}
