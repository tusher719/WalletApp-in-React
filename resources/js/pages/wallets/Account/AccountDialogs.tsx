import ConfirmDialog from '@/components/ui/confirm-dialog';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { plural } from '../WalletCollection';
import { AccountMoney, type Account } from './accounts';

export function restoreAccount(account: Account) {
    const { name, account_type, amount, currency, color, icon } = account;
    router.put(`/account/update/${account.slug}`, { name, account_type, amount, currency, color, icon, status: 'active' }, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => notify.success(`${name} is back in use`),
        onError: (errors) => notify.error('Could not restore it', Object.values(errors).join(' ')),
    });
}

/** Archives an account in use; deletes one that is archived already. The server decides by the same rule. */
export function RemoveAccount({ account, onClose }: { account: Account; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const archived = account.status === 'archive';
    const { transactions, templates, recurring } = account.owned;
    const lost = [
        transactions && plural(transactions, 'transaction'), templates && plural(templates, 'template'), recurring && plural(recurring, 'recurring transaction'),
    ].filter(Boolean).join(', ');

    const remove = () => router.delete(`/account/destroy/${account.slug}`, {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(`${account.name} ${archived ? 'deleted' : 'archived'}`); onClose(); },
        onError: (errors) => notify.error(archived ? 'Could not delete it' : 'Could not archive it', Object.values(errors).join(' ')),
    });

    return <ConfirmDialog title={`${archived ? 'Delete' : 'Archive'} ${account.name}?`} confirmLabel={archived ? 'Delete' : 'Archive'} danger={archived}
        processing={processing} onConfirm={remove} onClose={onClose}>
        {archived ? <>
            {lost && <p><strong>{lost}</strong> will be deleted too, also from your reports.</p>}
            <p>This can’t be undone.{lost && ' To keep the history, leave the account archived.'}</p>
        </> : <p>{account.status === 'active' && account.amount !== 0 && <>Its <strong><AccountMoney value={account.amount} currency={account.currency} /></strong> will no longer count in your total. </>}
            The transactions stay, and you can restore the account later.</p>}
    </ConfirmDialog>;
}
