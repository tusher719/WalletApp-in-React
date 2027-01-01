import ConfirmDialog from '@/components/ui/confirm-dialog';
import { notify } from '@/utils/toast';
import { useRef } from 'react';
import { eventText, type Expense, type Payment, type SplitEvent } from './split';

/** The account as text, to paste in WhatsApp or Messenger. */
export default function ShareDialog({ event, expenses, payments, onClose }: { event: SplitEvent; expenses: Expense[]; payments: Payment[]; onClose: () => void }) {
    const field = useRef<HTMLTextAreaElement>(null);
    const text = eventText(event, expenses, payments);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            // Without https the browser only copies what is selected.
            field.current?.select();
            if (!document.execCommand('copy')) {
                notify.error('It could not be copied', 'Select the text and copy it yourself.');
                return;
            }
        }
        notify.success('Copied', 'Paste it in the chat with your friends.');
        onClose();
    };
    return <ConfirmDialog title="Share with friends" confirmLabel="Copy text" danger={false} onConfirm={copy} onClose={onClose}>
        <p>Copy this and paste it in WhatsApp or Messenger.</p>
        <textarea ref={field} className="split-text" readOnly rows={Math.min(14, text.split('\n').length)} aria-label="Text to share" value={text} />
    </ConfirmDialog>;
}
