# Goals Guide

Version 0.120.0 · 2026-12-29 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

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
| এক amount কয়েকটা goal-এ ভাগ (Add savings) | `SplitForm.tsx` |
| একটা goal-এ টাকা রাখা ও তোলা | `MoneyForm.tsx` |
| Ring, অবস্থার নাম, "a week / a month" হিসাব | `goals.tsx` |
| Style | `resources/css/goals.css` (সাথে `budgets.css`, `collection.css`, `dashboard.css`, `account.css`) |
| সব হিসাব | `app/Services/GoalService.php` |
| Save-এর নিয়ম | `app/Http/Controllers/Wallet/GoalController.php` |
| Test | `tests/Feature/GoalsTest.php` |
| Table | `goals`, `goal_entries` (তোলা টাকা minus হিসেবে থাকে) |

## Percent দিয়ে ভাগ করা

**Add savings** চাপলে একটা form আসে: amount, account, তারিখ, note।

- **Divide by percent**: কোন goal-এ কত percent লিখবেন, পাশে টাকাটা দেখাবে। যোগফল ১০০% না হলে save হয় না।
- **All in one goal**: পুরো টাকা একটা goal-এ যায়।
- শেষবারের percent মনে থাকে (`goals.share`)। Percent বদলালে আগের জমা বদলায় না।
- পয়সা ভাগ না মিললে বাকি পয়সা বড় ভাগে যায়। এই হিসাব দুই জায়গায় আছে: `GoalService::divide()` আর `SplitForm.tsx`-এর `divide()`। একটা বদলালে অন্যটাও বদলাবেন।
- এক ভাগের সব entry-র `split_id` একই। **Undo** দিলে সবগুলো একসাথে মুছে যায়। কোনো goal থেকে সেই টাকা আগেই তোলা হলে Undo হয় না।

## Account-এর সাথে সম্পর্ক

- Goal-এ রাখা টাকা **account-এর balance-এই থাকে**, শুধু আর free থাকে না। উদাহরণ: bKash ৳10,000, ৳2,000 জমালে ৳8,000 free, ৳2,000 savings।
- তুললে টাকা যে account-এ ছিল সেখানেই আবার free হয়।
- Free টাকার বেশি জমানো যায় না।
- কোনো transaction হয় না, তাই income ও expense-এর হিসাব বদলায় না।
- Dashboard-এর Safe to spend থেকে savings বাদ যায়।
- শুধু BDT account ব্যবহার করা যায়।

## হিসাব কীভাবে হয়

- **Saved**: সব entry-র যোগফল। আলাদা কোনো যোগফল database-এ নেই, তাই কখনো অমিল হয় না।
- **History**: মাস ধরে ভাগ করা, পাশে সেই মাসে মোট কত জমেছে (তোলা টাকা বাদ দিয়ে)। Timeline-এর মতো: সবুজ বিন্দু জমা, লাল বিন্দু তোলা। Amount-এর নিচের হালকা রঙের সংখ্যা হলো ওই entry পর্যন্ত মোট জমা।
- **পুরনো তারিখ**: কোনো দিনেই জমা শূন্যের নিচে নামতে পারে না। জমার আগের তারিখে তোলা যায় না, আর যে জমার টাকা পরে তোলা হয়েছে সেটা আগে মোছা যায় না (`GoalController::lowest`)।
- **Chart**: প্রতিদিনের জন্য একটা বিন্দু। ৪ দিনের কম হলে প্রতিটা entry-র জন্য একটা বিন্দু, শুরু ০ থেকে, নিচে তারিখের বদলে কত জমেছে বা তোলা হয়েছে।
- **History-র percent**: প্রতিটা জমা তার আগের জমার চেয়ে কত বেশি বা কম (`Show.tsx`-এর `Change`)। ↑ মানে বেশি, ↓ মানে কম। প্রথম জমা আর তোলা টাকায় দেখায় না।
- **To save**: বাকি টাকা ÷ বাকি দিন, আজকের দিনসহ।
- **Your pace**: শেষ ৯০ দিনে গড়ে মাসে কত জমেছে। প্রথম দিনের টাকা ধরা হয় না, কারণ সেটা আগে থেকেই জমা। প্রথম entry-র ১৪ দিন পর থেকে দেখায়।

| অবস্থা | কখন |
|---|---|
| Saving | Target নেই, শুধু জমানোর জায়গা |
| On track | তারিখের আগেই হবে, বা তারিখ নেই, বা এখনো বোঝার সময় হয়নি |
| Behind | এখনকার গতিতে তারিখের পরে হবে |
| Date passed | তারিখ শেষ, টাকা পুরো হয়নি |
| Paused | Still to save আর Next 30 days-এ ধরা হয় না, Add savings-এও আসে না |
| Reached | টাকা পুরো হয়েছে, বা নিজে "Mark as reached" দিয়েছেন |

## মনে রাখবেন

- Target amount আর target date দুটোই optional।
- যত জমেছে তার বেশি তোলা যায় না।
- Settings-এর "Your data"-তে goals-ও download হয়।
