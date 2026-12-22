# Colors Guide

Version 0.87.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/colors/all`। পছন্দের রং নাম দিয়ে save করে রাখার জায়গা।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/colors/`

| কী বদলাতে চান | File |
|---|---|
| Page, search, sort, delete-এর প্রশ্ন | `Index.tsx` |
| প্রতিটা রং-এর card, code copy | `ColorCard.tsx` |
| Add/edit form | `ColorForm.tsx` |
| Style | `resources/css/colors.css` (toolbar ও button: `collection.css`) |
| Data ও validation | `app/Http/Controllers/Wallet/ColorController.php` |

## মনে রাখবেন

- Code সব সময় `#1a6b1d`-এর মতো ৬ অক্ষরের হতে হবে, আর ছোট হাতের অক্ষরে save হয়।
- একই রং একজন user দুইবার save করতে পারে না।
- Save করা রং এখনো অন্য page-এর color picker-এ দেখায় না। Category, tag বা loan নিজের রং আলাদা রাখে, তাই এখানে delete করলে সেগুলো বদলায় না।
- `routes/web.php` বদলানোর পর কাজ না হলে `php artisan route:clear` চালান।
