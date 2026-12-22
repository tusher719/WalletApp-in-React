import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import './transaction-modal.css';

/** The frame of the add and edit form. It closes with X, Cancel or Escape, not by clicking beside it. */
export default function TransactionDialog({ title, tool, children, onClose }: { title: string; tool?: ReactNode; children: ReactNode; onClose: () => void }) {
    return <Transition appear show as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => {}} onKeyDown={(event: React.KeyboardEvent) => {
            if (event.key === 'Escape' && !event.defaultPrevented) onClose();
        }}>
            <Transition.Child as={Fragment} enter="ease-out duration-200" enterFrom="opacity-0" enterTo="opacity-100">
                <div className="fixed inset-0 bg-black/60" />
            </Transition.Child>
            <div className="fixed inset-0 overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-2 sm:p-4">
                    <Transition.Child as={Fragment} enter="ease-out duration-200" enterFrom="opacity-0 translate-y-2" enterTo="opacity-100 translate-y-0">
                        <Dialog.Panel className="transaction-modal">
                            <header className="tm-header">
                                <Dialog.Title>{title}</Dialog.Title>
                                {tool}
                                <button type="button" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
                            </header>
                            {children}
                        </Dialog.Panel>
                    </Transition.Child>
                </div>
            </div>
        </Dialog>
    </Transition>;
}
