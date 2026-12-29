# Templates Guide

Version 0.119.0 · 2026-12-29 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallets/templates`। বারবার হয় এমন transaction সেভ করে রাখার জায়গা। Tile বা row-তে চাপলে transaction form ভরা অবস্থায় খোলে, দেখে save করলেই হয়।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Templates/`

| কী বদলাতে চান | File |
|---|---|
| Page, search, filter, sort, Favorites ভাগ, delete-এর প্রশ্ন | `Index.tsx` |
| প্রতিটা template: Favorites-এর tile, বাকিগুলোর list-এর row (`row`), আর "⋯" menu | `TemplateCard.tsx` |
| Add ও edit form | `TemplateForm.tsx` |
| Style | `resources/css/templates.css` (card ও toolbar: `collection.css`) |
| Data ও validation | `app/Http/Controllers/Wallet/TemplatesController.php` |

Form-এর frame `WalletFormUI.tsx` থেকে, amount box আর calculator transaction form থেকে আসে। ওগুলো বদলালে এটাও দেখুন।

## মনে রাখবেন

- Form-এর account, category আর tag আসে সব page-এ থাকা `globalTransactionData` থেকে (`HandleInertiaRequests.php`), page নিজে পাঠায় না।
- Amount খালি বা 0 মানে "প্রতিবার লিখতে হবে"। Card-এ তখন "Any amount" দেখায়। Database-এ `null` থাকে।
- ব্যবহারের সংখ্যা বাড়ে transaction save হলে (`RecordsController::store()`, `template_id` দিয়ে), "Use" চাপলেই নয়।
- Template delete করলে আগের transaction মোছে না। কিন্তু account বা category একেবারে delete করলে তার template-ও মুছে যায় (database cascade)।
