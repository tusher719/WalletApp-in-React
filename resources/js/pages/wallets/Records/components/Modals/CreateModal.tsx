import { useState } from 'react';
import type { WalletRecord } from '../../types';
import RecordForm, { recordValues, type FormLists, type Template } from '../Form/RecordForm';
import TransactionSelect from '../Form/TransactionSelect';
import TransactionDialog from './TransactionDialog';

interface Props extends FormLists {
    isOpen: boolean;
    onClose: () => void;
    templates?: Template[];
    selectedTemplate?: unknown;
    /** "Add again": the same transaction, but now. */
    copyFrom?: WalletRecord;
    onSuccess?: () => void;
}

export default function CreateModal({ isOpen, onClose, templates = [], selectedTemplate, copyFrom, onSuccess, ...lists }: Props) {
    const [template, setTemplate] = useState((selectedTemplate as Template | null) ?? null);
    if (!isOpen) return null;

    return <TransactionDialog title={copyFrom ? 'Add again' : 'Add transaction'} onClose={onClose}
        tool={templates.length > 0 && !copyFrom && <div className="tm-template">
            <TransactionSelect label="Template" value={template?.id.toString() ?? ''} placeholder="Template" searchPlaceholder="Search templates..."
                onChange={(id) => setTemplate(templates.find((item) => String(item.id) === id) ?? null)} onClear={() => setTemplate(null)}
                options={templates.slice().sort((a, b) => Number(b.is_favorite) - Number(a.is_favorite) || b.usage_count - a.usage_count)
                    .map(({ id, name, icon, color }) => ({ value: id, label: name, icon, color }))} />
        </div>}>
        <RecordForm {...lists} template={template} initial={copyFrom && recordValues(copyFrom, true)}
            onSuccess={() => { onClose(); onSuccess?.(); }} onCancel={onClose} />
    </TransactionDialog>;
}
