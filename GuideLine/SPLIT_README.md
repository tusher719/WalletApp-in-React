# Split Guide

Version 0.122.0 · 2027-01-01 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallet/split`। বন্ধুদের সাথে মিলে খরচ (tour, খাওয়া, birthday) ভাগ করার হিসাব: কে কত দিয়েছে, কে কাকে কত দেবে।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Split/`

| কী বদলাতে চান | File |
|---|---|
| List page, search, তিনটা যোগফল, event-এর card | `Index.tsx` |
| Details page, খরচের list | `Show.tsx` |
| Settle up: কে পাবে, কে কে দেবে, কত দেওয়া হয়েছে | `SettleUp.tsx` |
| মানুষদের avatar, আর তার tooltip-এ কার কত | `People.tsx` |
| Event-এর form | `EventForm.tsx` |
| বন্ধুদের নাম লেখার box, আগের event-এর বন্ধুদের suggestion | `FriendsInput.tsx` |
| খরচের form, ভাগ করার তিন নিয়ম | `ExpenseForm.tsx` |
| "Paid" করার form | `PayForm.tsx` |
| Records-এ নিজের ভাগ যোগ করার form | `RecordForm.tsx` |
| Share করার লেখা | `ShareDialog.tsx`, লেখাটা বানায় `split.tsx`-এর `eventText()` |
| Style | `resources/css/split.css` (সাথে `goals.css`, `budgets.css`, `account.css`) |
| সব হিসাব | `app/Services/SplitService.php` |
| Save-এর নিয়ম | `app/Http/Controllers/Wallet/SplitController.php` |
| Test | `tests/Feature/SplitTest.php` |
| Table | `split_events`, `split_members`, `split_expenses`, `split_shares`, `split_payments` |

## হিসাব

- **Balance = দিয়েছে − নিজের ভাগ + শোধ করেছে − শোধ পেয়েছে।** শূন্যের বেশি হলে সে পাবে, কম হলে দেবে।
- **Settle up**: যে সবচেয়ে বেশি দেবে, সে আগে দেয় যে সবচেয়ে বেশি পাবে তাকে। তাই payment সবসময় মানুষের সংখ্যার চেয়ে কম।
- সব হিসাব পয়সায় হয়। সমান ভাগে পয়সা না মিললে বাকিটা প্রথম জনদের কাছে যায়। এই হিসাব দুই জায়গায় আছে: `SplitService::divideEqually()` আর `split.tsx`-এর `divideEqually()`। একটা বদলালে অন্যটাও বদলাবেন।
- Percent-এর ভাগ Goals-এর হিসাবই ব্যবহার করে (`GoalService::divide()`)।
- বাকির চেয়ে বেশি শোধ করা যায় না। কম দিলে বাকিটা open থাকে।

## Records-এর সাথে সম্পর্ক

- Split-এর কোনো খরচ বা payment account-এর balance বদলায় না।
- সবাই সমান হলে **Add to Records** আসে। শুধু নিজের ভাগটা একটা expense হয়, কারণ তখন পকেট থেকে ঠিক ওইটুকুই গেছে।
- একবারই যোগ হয়। পরে ভাগ বদলালে **Update the record** ওই record-এর amount ঠিক করে।
- Record মুছলে আবার যোগ করা যায়। Event মুছলে record থেকে যায়।
- শুধু active BDT account আর expense category ব্যবহার করা যায়।

## মনে রাখবেন

- বন্ধুরা শুধু নাম, তাদের account লাগে না। এক event-এ একই নাম দুবার দেওয়া যায় না।
- "You" শুরুতেই থাকে, কিন্তু বাদ দেওয়া যায় (অন্যদের হিসাব শুধু রাখার জন্য)। Box-এ ক্লিক করলে dropdown থেকে আবার আনা যায়। You না থাকলে অন্তত দুজন লাগে।
- যে বন্ধু কোনো খরচ বা payment-এ আছে, তাকে বাদ দেওয়া যায় না।
- Loans page-এর সাথে এখনো কোনো সম্পর্ক নেই।
