import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { WalletChoice, WalletField, WalletFields, WalletFormDialog, WalletSelect } from '../../wallets/WalletFormUI';
import { PRIORITIES, type Priority, type Task } from '../tasks';

/** Adds a task, or edits `task`. `listId` is the list chosen at the start. */
export default function TaskForm({ task, lists, listId, onClose }: { task?: Task; lists: { id: number; title: string }[]; listId?: number | null; onClose: () => void }) {
    const { data, setData, errors, clearErrors, post, put, processing, reset } = useForm({
        title: task?.title ?? '', description: task?.description ?? '', due_date: task?.due_date ?? '',
        task_list_id: String(task?.task_list_id ?? listId ?? (lists.length === 1 ? lists[0].id : '')), priority: task?.priority ?? ('medium' as Priority),
    });
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData(key, value); };

    const save = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        const visit = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                notify.success(`${data.title} ${task ? 'saved' : 'added'}`);
                if (another) reset('title', 'description');
                else onClose();
            },
            onError: (messages: Record<string, string>) => notify.error('The task was not saved', Object.values(messages)[0]),
        };
        if (task) put(`/tasks/${task.id}`, visit);
        else post('/tasks', visit);
    };

    return <WalletFormDialog open onClose={onClose} title={task ? 'Edit task' : 'New task'} description="Something to do, on one of your lists."
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={task ? 'Save changes' : 'Add task'}
        onCreateAnother={task ? undefined : (event) => save(event, true)}>
        <WalletField label="Title" error={errors.title}>
            <input className="wallet-form-input" aria-label="Title" data-autofocus required maxLength={255} placeholder="e.g. Pay the electricity bill"
                value={data.title} onChange={(event) => change('title', event.target.value)} />
        </WalletField>
        <WalletFields>
            <WalletSelect label="List" value={data.task_list_id} onChange={(value) => change('task_list_id', value)} error={errors.task_list_id && 'Choose a list.'}
                options={lists.map(({ id, title }) => ({ value: id, label: title }))} />
            <WalletField label="Due date" error={errors.due_date}>
                <input className="wallet-form-input" type="date" aria-label="Due date" value={data.due_date} onChange={(event) => change('due_date', event.target.value)} />
            </WalletField>
            <WalletChoice label="Priority" value={data.priority} onChange={(value) => change('priority', value)} options={PRIORITIES} error={errors.priority} />
        </WalletFields>
        <WalletField label="Description" error={errors.description}>
            <textarea className="wallet-form-input" aria-label="Description" rows={3} maxLength={5000} placeholder="Optional" value={data.description} onChange={(event) => change('description', event.target.value)} />
        </WalletField>
    </WalletFormDialog>;
}
