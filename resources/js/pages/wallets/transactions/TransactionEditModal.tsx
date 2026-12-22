import TransactionFormModal from './TransactionFormModal';
import { type Color, type Transaction } from './types';

export default function TransactionEditModal({ transaction, onClose, colors }: { transaction: Transaction; onClose: () => void; colors?: Color[] }) {
    return <TransactionFormModal open transaction={transaction} onClose={onClose} colors={colors} />;
}
