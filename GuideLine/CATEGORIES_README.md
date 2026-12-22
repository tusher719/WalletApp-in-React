# Categories, Subcategories ও Tags Guide

Version 0.85.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/`

| কী বদলাতে চান | File |
|---|---|
| Card, filter, search, খালি অবস্থা (তিন page-এই) | `WalletCollection.tsx`, style `resources/css/collection.css` |
| Details popup | `WalletDetails.tsx` |
| Create/edit form-এর কাঠামো | `WalletFormUI.tsx`, `WalletFormUI.css` |
| Delete করার আগের প্রশ্ন (যেকোনো page-এ ব্যবহার করা যায়) | `resources/js/components/ui/confirm-dialog.tsx` |
| Categories | `Index.tsx`, `Category/` |
| Subcategories | `SubCategory.tsx`, `subcategory/` |
| Tags | `tags/` |
| Data ও validation | `app/Http/Controllers/Wallet/` |

Loans page-ও ([LOANS_README.md](LOANS_README.md)) একই card, form, toolbar আর details popup ব্যবহার করে। এগুলো বদলালে সেটাও দেখুন।

## Delete-এর নিয়ম

| কী delete করছেন | Transaction-এর কী হয় |
|---|---|
| Category, transaction আছে | Delete করা যায় না, archive করতে হয় |
| Category, transaction নেই | Delete হয়, সাথে তার subcategory ও template-ও |
| Subcategory | Transaction থাকে, শুধু subcategory খালি হয় |
| Tag | Transaction থাকে, শুধু tag সরে যায় |

**কেন:** database-এ category delete করলে তার সব transaction-ও চিরতরে মুছে যায় (`records.category_id` cascade)। তাই `CategoryController::destroy()` আগে দেখে নেয়। এই check বাদ দেবেন না।

## Status

- নতুন transaction-এর form-এ শুধু **Active** গুলো আসে।
- পুরোনো transaction edit করলে তার নিজের category archived হলেও দেখা যায়। নিয়মটা `RecordForm.tsx`-এর `usable()`-এ।
- Budget আর template form-এ এখনো সব status-ই আসে।

## হিসাব

- Transaction-এর সংখ্যায় মুছে ফেলা transaction বাদ যায়।
- Total-এ শুধু `completed` transaction যোগ হয়।

## Test

`pestphp/pest` `composer.json`-এ আছে, কিন্তু install করা নেই। আবার `add_page_count_to_export_logs` migration শুধু MySQL-এ চলে, আর test চলে SQLite-এ। Test লিখতে হলে আগে এই দুটো ঠিক করতে হবে।
