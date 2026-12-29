# Budgets Guide

Version 0.97.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallet/budgets`। খরচের একটা সীমা ঠিক করে দেখা যায় কত খরচ হলো আর কত বাকি।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Budget/`

| কী বদলাতে চান | File |
|---|---|
| List page, search, filter, তিনটা যোগফল | `Index.tsx` |
| প্রতিটা budget-এর card (list view-ও) | `BudgetCard.tsx` |
| Details page | `Show.tsx` |
| Details-এর chart, ভাগ, transaction-এর list | `SpendingChart.tsx`, `BreakdownPanel.tsx`, `TransactionList.tsx` |
| আগের period-এর chart আর তুলনা | `HistoryPanel.tsx` |
| Add ও edit form | `Form.tsx` |
| অবস্থার নাম, progress bar, close / reopen / delete-এর প্রশ্ন | `budgets.tsx` |
| Style | `resources/css/budgets.css` (সাথে `collection.css`, `dashboard.css`, `account.css`) |
| কোন খরচ ধরা হবে | `app/Models/Budget.php`, `spending()` |
| অবস্থা, দিন, প্রতিদিনের হিসাব | `app/Services/BudgetService.php`, `formatBudgetData()` |
| Forecast, আগের period খোঁজা | `BudgetService.php`-এর `forecast`, `periodAt()`, `history()` |
| Category, tag, account অনুযায়ী ভাগ | `app/Services/BudgetBreakdownService.php` |
| Limit-এর কাছে গেলে জানানো | `app/Services/BudgetAlerts.php`, bell: `resources/js/components/NoticeBell.tsx` |
| Save-এর নিয়ম | `app/Http/Requests/Budget/StoreBudgetRequest.php` (update-ও এটাই ব্যবহার করে) |

## হিসাব কীভাবে হয়

- শুধু **completed expense** ধরা হয়। Income, transfer, pending ধরা হয় না।
- Category, account বা tag খালি থাকলে সবগুলো ধরা হয়।
- Category বাছলে পুরোটা ধরে। তার কোনো subcategory-ও বাছলে শুধু সেই subcategory-গুলো ধরে।
- **Period**: weekly শুরু হয় Settings-এ বাছা দিনে, না বাছলে শনিবার (`User::weekStart()`)। Closed budget যে period-এ বন্ধ হয়েছে সেটাই দেখায়।
- **You can spend**: বাকি টাকা ÷ বাকি দিন, আজকের দিনসহ।
- **Forecast**: এ পর্যন্ত গড়ে দিনে যত খরচ, তা পুরো period চললে মোট কত হবে। প্রথম আর শেষ দিনে দেখায় না।
- **আগের period**: details page-এর তীর বা chart-এর bar থেকে, address-এ `?period=2026-11-01`। প্রথম খরচের আগের period দেখায় না। নিজের তারিখ দেওয়া budget-এ period একটাই।
- আগের period-ও **আজকের সীমা** দিয়ে মাপা হয়, পুরোনো সীমা database-এ রাখা হয় না।
- Progress bar-এর দাগ দেখায় আজ পর্যন্ত কতটা খরচ হওয়া স্বাভাবিক।

| অবস্থা | কখন |
|---|---|
| On track | সীমার মধ্যে |
| Near limit | "Mark as near limit"-এর শতাংশ ছুঁলে |
| Over budget | সীমার বেশি খরচ হলে |
| Not started / Ended | নিজের দেওয়া তারিখ শুরু হয়নি / শেষ |
| Inactive / Closed | Archived-এ থাকে |

## মনে রাখবেন

- Dashboard আর Budgets page একই `formatBudgetData()` ব্যবহার করে, তাই সংখ্যা সবসময় মেলে। হিসাব বদলালে শুধু সেখানে বদলান।
- উপরের তিনটা যোগফল এক ধরনের period-এর: filter-এ যেটা বাছা, না হলে যেটা সবচেয়ে বেশি। মাস আর বছর একসাথে যোগ হয় না।
- Transaction-এর একাধিক tag থাকলে Tags ভাগে সেটা প্রতিটা tag-এ ধরা হয়, তাই মোট 100%-এর বেশি হতে পারে।
- Details-এর tab-এ কোনো সারিতে click করলে নিচে শুধু সেটার transaction দেখায়। আবার click করলে সব ফেরত আসে।
- Tag বা subcategory ছাড়া খরচ "No tag" / "No subcategory" নামে শেষে থাকে (`id` 0), তাই ভাগগুলো পুরো খরচের সাথে মেলে।
- Chart-এ লাল bar মানে সেই দিন বা মাসে ভাগের চেয়ে বেশি খরচ। "Total so far" দেখায় মোট খরচ কীভাবে সীমার দিকে গেছে।
- **Notification** শুধু app-এর ভেতরে, উপরের bell-এ। Budget-এর অবস্থা Near limit বা Over budget হলে একবার জানায়, একই period-এ একই অবস্থা আবার জানায় না। হিসাব হয় কিছু save করার পর, আর দিনে প্রথমবার app খুললে।
- Cards / List পছন্দ `budgets_view` নামে browser-এ থাকে। Phone-এ শুধু card।
