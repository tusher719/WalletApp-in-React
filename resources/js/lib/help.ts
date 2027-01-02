export interface Answer {
    question: string;
    answer: string;
    /** Where to do it: a page, or a window of the app that opens with this event. */
    link?: { label: string } & ({ href: string } | { event: string });
    /** Other words people may search for. */
    words?: string;
}

/** The questions in the Help window, by subject. */
export const HELP: { subject: string; answers: Answer[] }[] = [
    {
        subject: 'Records',
        answers: [
            { question: 'How do I bring in my old transactions?', answer: 'Import them from a CSV or Excel (.xlsx) file. You see every row before anything is saved, and an import can be undone.', link: { label: 'Import a file', href: '/wallet/records/import' }, words: 'upload bank statement budgetbakers' },
            { question: 'Can the category be filled in for me?', answer: 'Yes. Make a rule with a word, such as "tea". When the note of a new transaction has that word, its category is chosen.', link: { label: 'Open Category rules', href: '/wallet/rules' }, words: 'automatic' },
            { question: 'How do I add something that comes back every month?', answer: 'Add rent, salary or bills under Recurring. The app adds them on their day, or asks you first. For things without a fixed day, a template fills in the form.', link: { label: 'Open Recurring', href: '/wallet/recurring' }, words: 'repeat template subscription salary rent' },
            { question: 'Does a transfer count as an expense?', answer: 'No. Money between your own accounts is neither income nor expense. Only a fee is taken off the balance.', words: 'account move' },
        ],
    },
    {
        subject: 'Budgets and goals',
        answers: [
            { question: 'When does a budget warn me?', answer: 'The bell at the top tells you when a budget is close to its limit and when it goes over. You choose what counts as close in the budget itself, under "Mark as near limit".', link: { label: 'Open Budgets', href: '/wallet/budgets' }, words: 'alert notification limit' },
        ],
    },
    {
        subject: 'Split and loans',
        answers: [
            { question: 'Do my friends need an account?', answer: 'No. A name is enough. With Share you can make a link, so they see the event without signing in.', link: { label: 'Open Split', href: '/wallet/split' }, words: 'guest invite' },
            { question: 'What if a friend pays me back later?', answer: 'Move what they owe to Loans from the event. It is settled in Split then, and you follow it in Loans.', link: { label: 'Open Loans', href: '/transactions' }, words: 'debt lend borrow' },
            { question: 'How does my share get into Records?', answer: 'When everyone in an event is even, "Add to Records" shows up there. It adds only your own share as one expense.', words: 'settle up' },
        ],
    },
    {
        subject: 'Your data',
        answers: [
            { question: 'Can I take my records out of the app?', answer: 'Yes. Records can be downloaded as CSV, Excel or PDF from the Records page, and Settings has a download of all your data.', link: { label: 'Open Settings', href: '/settings/profile' }, words: 'export backup' },
            { question: 'Who can see my records?', answer: 'Other users cannot. Only an event in Split can be seen by others, when you make a link for it.', words: 'privacy private security' },
            { question: 'Does the app work without internet?', answer: 'No. Your data is not kept on the device, so you need a connection to see it and to add to it.', words: 'offline' },
        ],
    },
    {
        subject: 'The app',
        answers: [
            { question: 'Can I change how the app looks?', answer: 'Yes: the theme, colour, text size, spacing, and a sidebar or a top bar.', link: { label: 'Open Appearance', event: 'wallet-open-customizer' }, words: 'dark light mode theme color font' },
            { question: 'How do I sign out on another device?', answer: 'The Password page in Settings lists the devices that are signed in. Sign out one of them, or all others at once.', link: { label: 'Open Password', href: '/settings/password' }, words: 'phone logout lost security session' },
            { question: 'What changed in the last update?', answer: 'The About page lists what is new, better and fixed in every version.', link: { label: 'See what’s new', href: '/about' }, words: 'version changelog' },
        ],
    },
];
