# Accounts Guide

Version 0.120.0 · 2026-12-29 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/account/index` (সব account) আর `/account/activity/{slug}` (একটা account)।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Account/`

| কী বদলাতে চান | File |
|---|---|
| List, New Account / Show Archive panel, Accounts Overview | `Index.tsx` |
| একটা account-এর page, tab দুইটা | `Details.tsx` |
| Balance Chart tab | `BalancePanel.tsx` |
| Records tab | `TransactionsPanel.tsx` |
| Add/edit form | `AccountForm.tsx` |
| Archive, delete, restore | `AccountDialogs.tsx` |
| Account-এর ধরন (Cash, Bank...) ও তার icon | `accounts.tsx` |
| Style | `resources/css/account.css` (chart ও তালিকা: `dashboard.css`) |
| Data, হিসাব ও validation | `app/Http/Controllers/Wallet/AccountController.php` |

## হিসাব কীভাবে হয়

- **Total balance**: শুধু active আর BDT account-এর যোগফল। Inactive ও archived বাদ।
- **Free / in savings**: balance থেকে goal-এ রাখা টাকা বাদ দিলে free। Goal-এ টাকা থাকলেই শুধু দেখায়। নিয়ম: [GOALS_README.md](GOALS_README.md)
- **Money in / Money out / Net change**: বেছে নেওয়া সময়ের completed record। Transfer আর fee-ও ধরা হয়, কারণ এতে ওই account-এর balance বদলায়।
- **Balance chart**: প্রতিদিনের balance database-এ থাকে না। এখনকার balance থেকে পেছনে গিয়ে একটা একটা record বাদ দিয়ে বের করা হয়। তাই form থেকে হাতে balance বদলালে পুরনো দিনের balance-ও ততটুকু সরে যায়।
- ৯২ দিন পর্যন্ত chart দিন হিসেবে, তার বেশি হলে মাস হিসেবে।

## মনে রাখবেন

- প্রথমবার delete করলে account শুধু archive হয়। Archived account আবার delete করলে চিরতরে মুছে যায়, আর তার transaction, template ও recurring transaction-ও মুছে যায়।
- নাম বদলালেও account-এর ঠিকানা (slug) বদলায় না।
- `RecordService::updateAccountBalances()`-এর নিয়ম বদলালে `AccountController::movement()`-ও বদলাতে হবে, না হলে chart ভুল দেখাবে।
