import TransactionFormModal from './TransactionFormModal';
import { type Color } from './types';

export default function TransactionCreateModal({ isOpen, onClose, colors }: { isOpen: boolean; onClose: () => void; colors?: Color[] }) {
    return <TransactionFormModal open={isOpen} onClose={onClose} colors={colors} />;
}
