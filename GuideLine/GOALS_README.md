# Goals Guide

Version 0.97.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallet/goals`। কোনো কিছুর জন্য টাকা জমানোর পরিকল্পনা: কত লাগবে, কত জমেছে, কবে হবে।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Goals/`

| কী বদলাতে চান | File |
|---|---|
| List page, search, filter, তিনটা যোগফল, শুরুর idea | `Index.tsx` |
| প্রতিটা goal-এর card | `GoalCard.tsx` |
| Details page, history | `Show.tsx` |
| জমার chart | `HistoryChart.tsx` |
| Add ও edit form | `GoalForm.tsx` |
| টাকা রাখা ও তোলা | `MoneyForm.tsx` |
| Ring, অবস্থার নাম, "a week / a month" হিসাব | `goals.tsx` |
| Style | `resources/css/goals.css` (সাথে `budgets.css`, `collection.css`, `dashboard.css`, `account.css`) |
| সব হিসাব | `app/Services/GoalService.php` |
| Save-এর নিয়ম | `app/Http/Controllers/Wallet/GoalController.php` |
| Table | `goals`, `goal_entries` (তোলা টাকা minus হিসেবে থাকে) |

## হিসাব কীভাবে হয়

- **Saved**: সব entry-র যোগফল। আলাদা কোনো যোগফল database-এ নেই, তাই কখনো অমিল হয় না।
- **To save**: বাকি টাকা ÷ বাকি দিন, আজকের দিনসহ।
- **Your pace**: শেষ ৯০ দিনে গড়ে মাসে কত জমেছে। প্রথম দিনের টাকা ধরা হয় না, কারণ সেটা আগে থেকেই জমা। প্রথম entry-র ১৪ দিন পর থেকে দেখায়।

| অবস্থা | কখন |
|---|---|
| On track | তারিখের আগেই হবে, বা তারিখ নেই, বা এখনো বোঝার সময় হয়নি |
| Behind | এখনকার গতিতে তারিখের পরে হবে |
| Date passed | তারিখ শেষ, টাকা পুরো হয়নি |
| Paused | উপরের যোগফলে ধরা হয় না |
| Reached | টাকা পুরো হয়েছে, বা নিজে "Mark as reached" দিয়েছেন |

## মনে রাখবেন

- Goal-এ টাকা রাখলে **account-এর balance বদলায় না** আর কোনো transaction হয় না। এটা শুধু পরিকল্পনা।
- যত জমেছে তার বেশি তোলা যায় না।
- Settings-এর "Your data"-তে goals-ও download হয়।
