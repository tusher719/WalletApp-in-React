# Import ও Category Rules Guide

Version 0.97.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

- Import: `/wallet/records/import`, Transactions page-এর Import button
- Category rules: `/wallet/rules`, sidebar-এর Components-এ

## কোন কাজের জন্য কোন file

| কী বদলাতে চান | File |
|---|---|
| Import page | `resources/js/pages/wallets/Import/Index.tsx`, style `resources/css/import.css` |
| Column-এর নামের তালিকা, server-এ পাঠানো | `Import/fields.ts` |
| CSV ও Excel পড়া | `app/Services/SheetReader.php` |
| কোন column কী, তারিখ ও টাকা পড়া, duplicate, save, undo | `app/Services/RecordImportService.php` |
| Rules page ও form | `resources/js/pages/wallets/Rules/`, style `resources/css/rules.css` |
| কোন rule মেলে | `app/Models/CategoryRule.php` `match()` **আর** `resources/js/lib/category-rules.ts` |
| Table | `record_imports`, `category_rules`, `records.import_id` |

## Import কীভাবে কাজ করে

1. File বাছলে column-গুলো নিজে চেনে। ভুল হলে বদলানো যায়। তারিখ আর টাকার column লাগবেই।
2. প্রতিটা পছন্দ বদলালে সব সারি আবার দেখা হয়: **Ready**, **Already here**, **Left out** (কারণসহ)। তখনো কিছু save হয় না।
3. "Import" চাপলে শুধু Ready-গুলো একসাথে save হয়। একটায় সমস্যা হলে কোনোটাই হয় না।

- **File**: CSV বা `.xlsx`, ৫ MB আর ২,০০০ সারি পর্যন্ত। Excel-এর প্রথম sheet পড়ে। পুরোনো `.xls` হয় না, সেটা Excel থেকে `.xlsx` করে নিন।
- **টাকা**: `1,234.50`, `1.234,50`, `৳ ৫০০`, `(500)`, `500 Dr` সব বোঝে। Type বা আলাদা column না থাকলে minus মানে খরচ। কোনোটাতেই minus না থাকলে সব খরচ ধরে, page-এ বদলানো যায়।
- **তারিখ**: দিন আগে না মাস আগে তা file দেখে বোঝে, page-এ বদলানো যায়। ভবিষ্যতের তারিখ নেয় না।
- **Already here**: একই তারিখ, type, টাকা আর account-এর transaction আগে থেকে থাকলে।
- **Category**: file-এ না থাকলে আগে category rule, তারপর page-এ বাছা category। File-এর নতুন নাম নতুন category হয়, বা নিজের একটার সাথে মেলানো যায়।
- **BudgetBakers**: transfer-এর দুই সারি জোড়া লেগে একটা transfer হয়। এক দিক না থাকলে বাদ পড়ে।
- **Balance "Stays as it is now"**: পুরোনো transaction আনার জন্য, যেগুলো আজকের balance-এ আগেই ধরা আছে।
- **Undo**: ওই file-এর সব transaction মুছে balance ফিরিয়ে দেয়। নতুন category থেকে যায়।

## Rule কীভাবে মেলে

- Comma দিয়ে আলাদা করা যেকোনো একটা শব্দ note-এ থাকলেই হয়। ছোট-বড় হাতের অক্ষর সমান।
- শব্দের **শুরু** থেকে মেলে: "tea" দিলে "Tea stall" মেলে, "Steak" মেলে না।
- একাধিক rule মিললে সবচেয়ে লম্বা শব্দটা জেতে।
- Expense-এর rule শুধু expense-এ, income-এর rule শুধু income-এ কাজ করে। Category active না থাকলে rule কাজ করে না।

## মনে রাখবেন

- Rule মেলানোর নিয়ম দুই জায়গায় আছে (PHP আর TypeScript)। একটা বদলালে অন্যটাও বদলান।
- নতুন bank-এর column-এর নাম না চিনলে `RecordImportService::FIELDS`-এ নামটা যোগ করুন, ছোট হাতের অক্ষরে।
