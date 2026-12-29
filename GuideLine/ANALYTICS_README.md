# Analytics Guide

Version 0.97.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallet/analytics`। টাকা কোথায় গেল, আগের সময়ের চেয়ে কম না বেশি, সব এক জায়গায়।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Analytics/`

| কী বদলাতে চান | File |
|---|---|
| Page-এর গঠন, card-এর ক্রম, filter | `Index.tsx` |
| Income, Expenses, Net, Saved আর bar chart | `CashFlowPanel.tsx` |
| Where the money went (income থেকে category) | `MoneyMapPanel.tsx` (Recharts Sankey) |
| Must, need or want | `NaturePanel.tsx` |
| Spending calendar | `SpendingCalendar.tsx` |
| Balance chart | `BalancePanel.tsx` |
| নিচের report table | `ReportTable.tsx` |
| Report-এর সংখ্যার পাশের button আর calendar-এর দিন থেকে খোলা transaction-এর window | `RecordsDialog.tsx` (data: `AnalyticsController::records()`, `/wallet/analytics/records`) |
| "12% more" লেখা, Records page-এর link | `analytics.tsx` |
| Style, Must/Need/Want-এর রং | `resources/css/analytics.css` (সাথে `dashboard.css`, `records.css`) |
| Filter panel (Records-এর সাথে একই, `report` দিলে type, status, sort থাকে না) | `Records/components/Filters/SearchAndFilters.tsx` |
| "My filter" (নাম দিয়ে save করা filter) | `Records/components/Filters/SavedFilters.tsx` (Transactions-এও একই), থাকে `users.preferences`-এর `saved_filters`-এ, সর্বোচ্চ ২০টা, তারিখ আর sort save হয় না। Type ও status শুধু Transactions-এ কাজ করে; যেটাতে শুধু এ দুটো আছে সেটা এখানে দেখায় না |
| পাশের panel-এর শিরোনাম ও Reset button (Records-এও) | `Records/components/Filters/FilterSide.tsx` |
| সব হিসাব | `app/Services/AnalyticsService.php` |
| আগের দিনের balance (Dashboard-ও ব্যবহার করে) | `app/Services/BalanceHistory.php` |
| Filter ও default তারিখ | `app/Http/Controllers/Wallet/AnalyticsController.php` |

## হিসাব কীভাবে হয়

- শুধু **completed income ও expense** গোনা হয়। Transfer, transfer fee, pending ও cancelled বাদ।
- **আগের period**: একই দৈর্ঘ্যের সর্বোচ্চ ৩টা। পুরো মাস বাছলে মাস ধরে পেছায়, নইলে দিন ধরে। প্রথম record-এর আগের period দেখায় না।
- চলতি period শেষ না হলে "So far" লেখা থাকে, কিন্তু তুলনা হয় আগের **পুরো** period-এর সাথে।
- **Chart-এর ভাগ**: ৬২ দিন পর্যন্ত দিন ধরে, ১৮৬ দিন পর্যন্ত সপ্তাহ ধরে, তার বেশি হলে মাস ধরে। সপ্তাহ শুরু হয় Settings-এ বাছা দিনে।
- **Cash flow chart-এর ধরন**: menu থেকে Area (default), Columns, Up and down, Lines, Running total, Net only। বাছাটা localStorage-এর `analytics_cash_flow_chart`-এ থাকে। নতুন ধরন দিলে `CashFlowPanel.tsx`-এর `CHARTS`-এ যোগ করুন।
- **Where the money went**: সবচেয়ে বড় ৪টা income আর ৭টা expense category আলাদা, বাকিগুলো "3 more"-এর মতো একসাথে। খরচ income-এর বেশি হলে "Not covered by income" দেখায়। Phone-এ income-এর ভাগ থাকে না, জায়গা নেই। কোনো নাম বা রঙের উপর mouse রাখলে শুধু সেটা উজ্জ্বল থাকে।
- **Must, need, want**: আগে subcategory-র nature, সেটা না থাকলে category-র। কোনোটাই না থাকলে "Not set"।
- **Balance**: সব active account-এর, বা filter-এ বাছা account-এর। অন্য filter এতে কাজ করে না। আজকের balance থেকে পেছনে গিয়ে বের করা হয়, তাই ভবিষ্যতের দিন দেখায় না।

## মনে রাখবেন

- Filter শুরু হয় `RecordService::filteredQuery()` থেকে, তাই যেকোনো সংখ্যায় click করলে Records page-এ একই যোগফল দেখায়। নতুন filter দিলে `AnalyticsController::FILTERS`-এও দিন।
- Must/Need/Want-এর তিনটা রং light ও dark দুটোতেই color-blind check পাশ করা। বদলালে আবার check করুন, আর পাশে নাম রাখুন।
- "No subcategory" সারির সংখ্যায় link নেই, কারণ Records page-এ এমন filter নেই। পাশের button কাজ করে (`no_subcategory=1`)। একই subcategory একাধিক category-র record-এ থাকলেও link থাকে না, button শুধু ওই category-র record দেখায় (`in_category`)।
