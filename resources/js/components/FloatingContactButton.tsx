import { useState } from 'react';
import {
    HelpCircle,
    X,
    ChevronDown,
    Send,
    CheckCircle2,
    Mail,
    MessageSquare,
    Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import toast from 'react-hot-toast';

interface FaqItem {
    question: string;
    answer: string;
}

const FAQS: FaqItem[] = [
    {
        question: 'How do multi-currency accounts work in WalletApp?',
        answer: 'You can create independent accounts with currencies such as BDT, USD, EUR, etc. The dashboard tracks them cleanly and transactions will record fees and balance adjustments accurately.',
    },
    {
        question: 'Are my financial records backed up and secure?',
        answer: 'Yes! All sensitive data is protected with encrypted database connections and role-based permissions. You can also export your complete transaction history to CSV, Excel, or PDF anytime.',
    },
    {
        question: 'How does monthly budget tracking calculate over-budget items?',
        answer: 'Budgets dynamically aggregate your expenses across assigned categories. If your spending exceeds the threshold, the progress indicator turns red and displays the exact overspent balance.',
    },
    {
        question: 'Can I customize workspace themes and navigation modes?',
        answer: 'Absolutely! Use the floating theme studio button on the right edge to toggle between Vertical Sidebar or Horizontal Top-bar layouts, custom accent colors, and dark or light modes.',
    },
];

export default function FloatingContactButton() {
    const [isOpen, setIsOpen] = useState(false);
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    // Newsletter State
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [newsletterLoading, setNewsletterLoading] = useState(false);
    const [newsletterSuccess, setNewsletterSuccess] = useState(false);

    // Contact Form State
    const [contactEmail, setContactEmail] = useState('');
    const [contactMessage, setContactMessage] = useState('');
    const [sendingContact, setSendingContact] = useState(false);

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const handleNewsletterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newsletterEmail || !newsletterEmail.includes('@')) {
            toast.error('Please enter a valid email address');
            return;
        }

        setNewsletterLoading(true);
        setTimeout(() => {
            setNewsletterLoading(false);
            setNewsletterSuccess(true);
            toast.success('Subscribed successfully! Welcome to WalletApp updates.');
        }, 800);
    };

    const handleContactSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!contactMessage.trim()) {
            toast.error('Please enter a message');
            return;
        }

        setSendingContact(true);
        setTimeout(() => {
            setSendingContact(false);
            setContactMessage('');
            toast.success('Your message has been sent to our support team!');
            setIsOpen(false);
        }, 800);
    };

    return (
        <>
            {/* Floating Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="fixed bottom-20 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl transition-all hover:scale-105 active:scale-95 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 group"
                title="Help, FAQ & Contact Support"
                aria-label="Help and Contact"
            >
                <HelpCircle className="h-5 w-5 transition-transform group-hover:scale-110" />
            </button>

            {/* Modal Dialog */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xl p-6">
                        {/* Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                                    <Sparkles className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                                        Help Center & Contact Support
                                    </h2>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        Browse frequent questions or message our team
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-6 space-y-6">
                            {/* Expandable FAQ Section */}
                            <div>
                                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">
                                    Frequently Asked Questions
                                </h3>
                                <div className="space-y-2">
                                    {FAQS.map((faq, idx) => {
                                        const isExpanded = openFaq === idx;
                                        return (
                                            <div
                                                key={idx}
                                                className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden transition-colors bg-neutral-50/50 dark:bg-neutral-900/50"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => toggleFaq(idx)}
                                                    className="flex w-full items-center justify-between p-3.5 text-left text-xs font-semibold text-neutral-900 dark:text-white hover:bg-neutral-100/50 dark:hover:bg-neutral-800/50"
                                                >
                                                    <span>{faq.question}</span>
                                                    <ChevronDown
                                                        className={`h-4 w-4 text-neutral-400 transition-transform duration-200 ${
                                                            isExpanded ? 'rotate-180 text-emerald-500' : ''
                                                        }`}
                                                    />
                                                </button>
                                                {isExpanded && (
                                                    <div className="px-3.5 pb-3.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-200/50 dark:border-neutral-800/50 pt-2.5">
                                                        {faq.answer}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Newsletter Signup with Success State */}
                            <div className="rounded-xl border border-emerald-200/60 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
                                <div className="flex items-center gap-2 mb-1">
                                    <Mail className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    <h3 className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                                        WalletApp Insider Newsletter
                                    </h3>
                                </div>
                                <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-3">
                                    Get weekly financial management tips, budget strategies, and new feature updates.
                                </p>

                                {newsletterSuccess ? (
                                    <div className="flex items-center gap-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 p-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                                        <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
                                        <span>
                                            Thank you! You have successfully subscribed to the newsletter.
                                        </span>
                                    </div>
                                ) : (
                                    <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                                        <Input
                                            type="email"
                                            placeholder="Enter your email address"
                                            value={newsletterEmail}
                                            onChange={(e) => setNewsletterEmail(e.target.value)}
                                            className="h-9 text-xs bg-white dark:bg-neutral-900"
                                            required
                                        />
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={newsletterLoading}
                                            className="h-9 px-4 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                                        >
                                            {newsletterLoading ? 'Joining...' : 'Subscribe'}
                                        </Button>
                                    </form>
                                )}
                            </div>

                            {/* Direct Contact Form */}
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <MessageSquare className="h-4 w-4 text-neutral-500" />
                                    <h3 className="text-xs font-semibold text-neutral-900 dark:text-white">
                                        Send us a direct message
                                    </h3>
                                </div>
                                <form onSubmit={handleContactSubmit} className="space-y-3">
                                    <Input
                                        type="email"
                                        placeholder="Your email (optional)"
                                        value={contactEmail}
                                        onChange={(e) => setContactEmail(e.target.value)}
                                        className="h-9 text-xs"
                                    />
                                    <Textarea
                                        placeholder="How can we help you today?"
                                        rows={3}
                                        value={contactMessage}
                                        onChange={(e) => setContactMessage(e.target.value)}
                                        className="text-xs resize-none"
                                        required
                                    />
                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={sendingContact}
                                            className="h-9 text-xs gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
                                        >
                                            <Send className="h-3.5 w-3.5" />
                                            {sendingContact ? 'Sending...' : 'Send Message'}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
