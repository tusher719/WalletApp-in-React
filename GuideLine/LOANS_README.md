# Loans (ধার / পাওনা) Guide

Version 0.124.0 · 2027-01-02 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/transactions`। আগে এর নাম ছিল "Savings Goals", কিন্তু data ছিল ধারের হিসাব। তাই page-টা ধারের জন্য বানানো।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Loans/`

| কী বদলাতে চান | File |
|---|---|
| Page, উপরের summary, filter, sort, delete-এর প্রশ্ন | `Index.tsx` |
| প্রতিটা মানুষের card | `PersonCard.tsx` |
| Details popup ও entry-র list | `PersonDetails.tsx` |
| মানুষ add/edit form | `PersonForm.tsx` |
| Entry add/edit form | `EntryForm.tsx` |
| Overdue, settled, শতকরা হিসাবের নিয়ম | `loans.ts` |
| Style | `resources/css/loans.css` (card ও toolbar: `collection.css`) |
| Data ও validation | `TransactionController.php`, `TransactionHistoryController.php` |

## হিসাব

- `transactions` table-এর একটা row মানে একজন মানুষ, `transaction_histories`-এর একটা row মানে একটা entry।
- `expense` = আপনি দিয়েছেন (You gave)। `income` ও `gift` = আপনি পেয়েছেন (You received)।
- **Balance = দিয়েছেন − পেয়েছেন।** শূন্যের বেশি হলে সে আপনাকে দেবে, কম হলে আপনি দেবেন, সমান হলে Settled।
- শুধু `completed` entry গোনা হয়। Fee গোনা হয় না।
- Inactive মানুষ উপরের total-এ আসে না। যে ধার আর ফেরত আসবে না, তার জন্য কাজে লাগে।

`target_amount` আর `saved_amount` column এখন আর পড়া বা লেখা হয় না। পুরোনো মান database-এ আছে, মোছা হয়নি।

## মনে রাখবেন

- মানুষ delete করলে তার সব entry-ও মুছে যায় (database cascade)। হিসাব রাখতে চাইলে Inactive করুন।
- এই page-এর entry Records বা Accounts-এর balance বদলায় না।
- Split থেকে আসা entry-তে event-এর link থাকে। এর amount আর type এখানে বদলানো যায় না, মুছলে Split-এ আবার বাকি দেখায়। বিস্তারিত: [SPLIT_README.md](SPLIT_README.md)
