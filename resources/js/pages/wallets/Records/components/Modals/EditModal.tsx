import type { WalletRecord } from '../../types';
import RecordForm, { recordValues, type FormLists } from '../Form/RecordForm';
import TransactionDialog from './TransactionDialog';

export default function EditModal({ isOpen, onClose, record, ...lists }: FormLists & { isOpen: boolean; onClose: () => void; record: WalletRecord }) {
    if (!isOpen) return null;
    return <TransactionDialog title="Edit transaction" onClose={onClose}>
        <RecordForm {...lists} recordId={record.id} receipt={record.receipt} initial={recordValues(record)} onSuccess={onClose} onCancel={onClose} />
    </TransactionDialog>;
}
