# Recurring Guide

Version 0.100.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallet/recurring`। বাড়িভাড়া, বেতন, internet bill-এর মতো যে income বা expense বারবার আসে।

## কোন কাজের জন্য কোন file

| কী বদলাতে চান | File |
|---|---|
| Page, card, Paid / Skip / Pause | `resources/js/pages/wallets/Recurring/Index.tsx` |
| Add ও edit form | `resources/js/pages/wallets/Recurring/RecurringForm.tsx` |
| "Every 2 weeks", মাসের যোগফলের হিসাব | `resources/js/pages/wallets/Recurring/recurring.ts` |
| Style | `resources/css/recurring.css` |
| Dashboard-এর "Coming up" card | `resources/js/pages/wallets/Dashboard/UpcomingPanel.tsx` |
| Transaction বানানো, বাকি bill-এর যোগফল | `app/Services/RecurringService.php` |
| পরের তারিখ বের করা | `app/Models/RecurringTransaction.php`, `occurrenceAfter()` |
| Save-এর নিয়ম | `app/Http/Controllers/Wallet/RecurringController.php` |
| Page খুললে due গুলো যোগ করা | `app/Http/Middleware/AddDueRecurring.php` |
| রোজ রাতের command | `routes/console.php`, `recurring:add` |

## কীভাবে কাজ করে

- **Add it for me**: দিন এলে নিজেই transaction হয় আর balance বদলায়। App-এর যেকোনো page খুললেই হয়, তাই আলাদা কিছু চালাতে হয় না। Server-এ scheduler থাকলে রাত ১২:১০-এও হয়।
- কয়েকবার বাদ পড়লে সব কটা যোগ হয়, প্রতিটা তার নিজের তারিখে। একবারে একটার সবচেয়ে বেশি ১০০টা, বাকিটা পরের page-এ।
- **Ask me first**: "Waiting for you"-তে থাকে। Paid দিলে তার নিজের তারিখে যোগ হয় (আগে দিলে আজকের তারিখে), Skip দিলে কিছু যোগ হয় না।
- মাসের ৩১ তারিখের জিনিস ছোট মাসে শেষ দিনে হয়, তারপর আবার ৩১-এ ফেরে।
- Paused থাকার সময়ের গুলো Resume করলে যোগ হয় না, আজ বা তার পরের দিন থেকে শুরু হয়।
- Account আর ব্যবহার না হলে নিজে থেকে যোগ হয় না, page-এ অপেক্ষা করে।
- Last day পার হলে "Ended" হয়ে যায়।

## মনে রাখবেন

- Recurring মুছলে আগের transaction গুলো থেকে যায়।
- Transfer এখনো করা যায় না, শুধু income ও expense।
- একই due দুইবার যোগ হয় না: button-এর সাথে তারিখ যায়, না মিললে কিছু হয় না।
- Test: `tests/Feature/RecordsTest.php`
