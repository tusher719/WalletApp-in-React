# Dashboard Guide

Version 0.120.0 · 2026-12-29 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Dashboard-এ কাজ করার আগে এই file টা পড়ুন। কোন card কোন file-এ, হিসাব কীভাবে হয়, আর কোন design নিয়ম মানতে হবে, সব এখানে আছে।

## Page layout

```
┌───────────────────────────────────────────────┐
│ December 2026        [date range] [+ Add]     │  Index.tsx
├───────────────────────────────────────────────┤
│ Safe to spend | Today | Expected at month end │  SafeToSpendPanel
├───────────────────────────────────────────────┤
│ Today's tasks                                 │  TodayTasksPanel
├───────────────────────────────────────────────┤
│ Coming up (recurring থাকলে)                   │  UpcomingPanel
├──────────────┬────────────────────────────────┤
│ Accounts     │ Income | Expenses | Net savings│  WalletPanel, IncomeExpensePanel
├──────────────┼────────────────────────────────┤
│ Money check  │ Compared with before           │  HealthPanel (1/3), ComparisonPanel (2/3)
├──────────────┴─┬──────────────┬───────────────┤
│ Latest         │ Where it     │ Budgets       │  RecentActivity, CategoryPanel, BudgetPanel
│ transactions   │ went         │               │
└────────────────┴──────────────┴───────────────┘
```

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Dashboard/`

| কী বদলাতে চান | File |
|---|---|
| Card-এর জায়গা বা ক্রম, date range | `Index.tsx` |
| Safe to spend card | `SafeToSpendPanel.tsx`, হিসাব `getSafeToSpend()` |
| Today's tasks card | `TodayTasksPanel.tsx`, data `getTodayTasks()` |
| Accounts card | `WalletPanel.tsx` |
| Income / Expenses / Net savings chart | `IncomeExpensePanel.tsx` |
| Gauge-এর চেহারা | `HealthPanel.tsx` |
| Gauge-এর হিসাব ও সীমা | `health.ts` |
| আগের period-এর সাথে তুলনা | `ComparisonPanel.tsx` |
| Latest transactions | `RecentActivity.tsx` |
| Category donut | `CategoryPanel.tsx` |
| Budgets | `BudgetPanel.tsx` |
| টাকা, শতাংশ ও তারিখ দেখানোর নিয়ম | `format.tsx` |
| রং, spacing, responsive | `resources/css/dashboard.css` |
| Data ও query | `app/Http/Controllers/DashboardController.php` |

Dashboard-এর বাইরে, সব page-এ চলে:

| জিনিস | File |
|---|---|
| Help dialog, message পাঠানোর form | `resources/js/components/HelpCenter.tsx` |
| Help-এর প্রশ্ন ও উত্তর | `resources/js/lib/help.ts` |
| Messages page (`/messages`), শুধু owner দেখে | `resources/js/pages/messages/Index.tsx`, `app/Http/Controllers/SupportMessageController.php` |
| উপরের bell | `resources/js/components/NoticeBell.tsx`, style `resources/css/help.css` |
| Sidebar-এর নিচের profile menu (Settings, Help, Log out) | `resources/js/components/nav-user.tsx`, `user-menu-content.tsx` |
| Ctrl+K search | `resources/js/components/GlobalCommandSearch.tsx` |
| Sidebar, top bar ও search-এর page-এর তালিকা (নতুন page এখানে যোগ করুন) | `resources/js/lib/navigation.ts` |
| কোন page এখন খোলা, Records-এর শেষ filter মনে রাখা | `resources/js/hooks/use-nav-links.ts` |
| Menu-র group খোলা-বন্ধ (tree) | `resources/js/components/nav-main.tsx`, `hooks/use-nav-groups.ts`, style `workspace-navigation.css` |
| সব page-এর common component | [COMPONENTS_README.md](COMPONENTS_README.md) |
| Theme, রং, layout | [APPEARANCE_README.md](APPEARANCE_README.md) |
| Profile ও profile photo | [PROFILE_README.md](PROFILE_README.md) |
| Analytics page | [ANALYTICS_README.md](ANALYTICS_README.md) |
| Categories, Subcategories, Tags | [CATEGORIES_README.md](CATEGORIES_README.md) |
| Task Lists, Tasks | [TASKS_README.md](TASKS_README.md) |
| Top bar layout। `IN_BAR`-এর page-গুলো সরাসরি bar-এ থাকে, বাকিগুলো নিজে থেকেই Components menu-তে যায়। Menu দুটো mouse রাখলেই খোলে (Radix NavigationMenu), touch ও keyboard-এ চাপ দিলে | `resources/js/components/app-horizontal-header.tsx` |
| Back to top, 200px scroll করলেই আসে | `resources/js/components/ScrollToTopButton.tsx`, style `resources/css/custom.css` |
| উপরের scroll bar | `resources/js/components/ScrollProgressBar.tsx`, style `resources/css/custom.css` |
| Sidebar ও উপরের header-এর চেহারা | `resources/css/workspace-navigation.css` |

Help যেকোনো জায়গা থেকে খোলা যায়:

```ts
window.dispatchEvent(new CustomEvent('wallet-open-help'));
```

## হিসাবের নিয়ম

শুধু `completed` record গোনা হয়।

### Safe to spend

সবসময় চলতি মাসের হিসাব, উপরে যে date range-ই বাছা থাকুক।

- **প্রতিদিনের সীমা** = (এই মাসের income − এই মাসের expense + আজকের খরচ) ÷ আজসহ মাসের বাকি দিন। আজকের খরচ আবার যোগ হয়, তাই সীমাটা দিনের মাঝে বদলায় না।
- Account-এ যত টাকা আছে তার বেশি কখনো দেখায় না। তখন card-এ "Limited by your balance" লেখা আসে।
- Goal-এ জমানো টাকা বাদ যায়: এ মাসে যত জমেছে তা income থেকে, আর মোট savings account-এর টাকা থেকে। Card-এ "put in savings" দেখায়।
- এই মাসে income যোগ না করলে সীমা ০ দেখায়, আর card-এ সেটা লেখা থাকে।
- **মাস শেষে কত থাকবে** = এখন যা বাকি − (এ মাসের গড় দৈনিক খরচ × আজকের পরের দিনগুলো)।
- এই মাসে যে recurring expense এখনো বাকি (late-সহ), তা আগেই বাদ যায়: "kept for bills"। আসবে এমন recurring income ধরা হয় না।
- দেওয়া হয়ে যাওয়া recurring bill খরচ হিসেবে ধরা হয়, কিন্তু "spent today" বা গড় দৈনিক খরচে না, কারণ সেটা রোজ আসে না।

### Today's tasks

সবসময় আজকের হিসাব, উপরে যে date range-ই বাছা থাকুক।

- আগে late task (পুরোনোটা আগে), তারপর আজকের। সবচেয়ে বেশি ৬টা, বাকি থাকলে "See 3 more" দেখায়।
- আজকের task শেষ করলে কাটা দাগ দিয়ে থেকে যায়। Late task শেষ করলে card থেকে চলে যায়।
- কিছু না থাকলে পরের task আর তার তারিখ দেখায়।
- Checkbox আর list-এর রং আসে `Task & List/tasks.tsx` থেকে।

### Coming up

আগামী ৩০ দিনের recurring, late গুলো আগে, সবচেয়ে বেশি ৬টা। কোনো recurring চালু না থাকলে card টা দেখায় না। নিয়ম: [RECURRING_README.md](RECURRING_README.md)

### Money check gauge

কাঁটা ডান দিকে মানে ভালো, বাম দিকে মানে খারাপ। সীমা বদলাতে `health.ts`-এর `place(...)`-এর চারটা সংখ্যা বদলান।

| Gauge | কীসের হিসাব | লাল | হলুদ | সবুজ |
|---|---|---|---|---|
| Balance | এই গতিতে খরচ হলে টাকা কত মাস চলবে | ১ মাসের কম | ১–৩ মাস | ৩ মাস বা বেশি |
| Cash flow | Income-এর কত % রয়ে গেছে | ০%-এর কম | ০–২০% | ২০% বা বেশি |
| Spending | আগের period-এর তুলনায় খরচ | ১০%-এর বেশি বাড়তি | ১০% কম থেকে ১০% বেশি | ১০%-এর বেশি কম |

তুলনা করার মতো data না থাকলে কাঁটা মাঝখানে থাকে, আর নিচে কারণ লেখা থাকে।

### পুরোনো দিনের balance

প্রতিদিনের balance database-এ রাখা হয় না। `withBalances()` আজকের total থেকে শুরু করে record গুলো পেছন দিকে বাদ দিয়ে হিসাব করে।

- Transfer fee balance থেকে বাদ যায়।
- শুধু active account গোনা হয়।
- ভবিষ্যৎ তারিখের record আজকের ধরা হয়, কারণ app সেটা সাথে সাথেই balance-এ যোগ করে।
- **মনে রাখবেন:** `RecordService::updateAccountBalances()`-এর নিয়ম বদলালে এখানেও বদলাতে হবে।
- Record ছাড়া account-এর টাকা হাতে edit করলে পুরোনো দিনের balance-ও বদলে যাবে।

### আগের period

একই সংখ্যক দিন পেছনে যায়। যেমন December (৩১ দিন)-এর আগের period হলো ৩১ October থেকে ৩০ November। চলতি মাস শেষ না হলেও তুলনা হয় পুরো আগের period-এর সাথে।

## Design নিয়ম

1. **প্রতিটা card-এর নিজের কাজ থাকবে।** একই সংখ্যা বড় করে দুই জায়গায় নয়।
2. **সাজানোর জন্য কিছু নয়।** Gradient, প্রতিটা title-এর পাশে icon box, বা সব card একই রকম করা যাবে না।
3. **রঙের মানে আছে।** সবুজ ভালো, লাল খারাপ। খরচ বাড়লে লাল।
4. **ফাঁকা জায়গা রাখা যাবে না।** পাশাপাশি card-এর height সমান থাকবে।
5. **রং variable থেকে নিন** (`--primary`, `--dash-*`), যাতে theme ও dark mode নিজে থেকেই কাজ করে।
6. **টাকা সবসময় `<Money />` দিয়ে দেখান।** App-এর font-এ ৳ নেই, তাই এটা আলাদা font ব্যবহার করে।
7. **Content-এর উপর ভাসমান button নয়।**

### Responsive

Layout screen-এর নয়, content-এর width দেখে বদলায় (`@container dash`), তাই sidebar খোলা বা বন্ধ দুটোতেই ঠিক থাকে।

| Content width | কী হয় |
|---|---|
| 960px-এর বেশি | উপরের ছবির মতো |
| 960px বা কম | Today's tasks ২ column, Latest transactions পুরো width, নিচে ২টা card |
| 820px বা কম | Accounts/chart এবং Money check/Compared উপর-নিচে |
| 600px বা কম | সব card একটার নিচে একটা; ৩টা gauge আর Safe to spend-এর নিচের ২টা অংশ পাশাপাশি |

## কাজ শেষে যা check করবেন

```powershell
npx tsc --noEmit
```

```powershell
npx eslint resources/js/pages/wallets/Dashboard
```

```powershell
npm run build
```

Browser-এ 320px, 375px, 768px ও desktop দেখুন, light ও dark দুটোতেই। এমন একটা date range-ও দেখুন যেখানে কোনো data নেই।

Page হঠাৎ সাদা বা কালো হয়ে গেলে, আর console-এ `does not provide an export` বা `Element type is invalid` থাকলে, Vite file-এর অসম্পূর্ণ copy cache করেছে। File টা আবার save করুন বা `npm run dev` নতুন করে চালান।

## নতুন version দেওয়ার নিয়ম

Version হলো `major.feature.fix`। কী বদলেছে, সেটা দেখে সংখ্যা বাড়ে:

| কী বদলেছে | কোন সংখ্যা | উদাহরণ |
|---|---|---|
| নতুন feature | মাঝেরটা, শেষেরটা আবার 0 হয় | 1.0.1 → 1.1.0 |
| UI/UX, speed বা bug fix | শেষেরটা | 1.0.1 → 1.0.2 |
| পুরো app বদলানো | প্রথমটা | 1.4.2 → 2.0.0 |

1. একসাথে কয়েক রকম বদল হলে সবচেয়ে বড়টা ধরুন।
2. `CHANGELOG.md`-এর উপরে নতুন version আর কী বদলেছে লিখুন। About page (`/about`) এই file থেকেই What's new দেখায়, তাই সহজ ভাষায় লিখুন।
3. Version বদলান। এটা `package.json` ও `package-lock.json` দুটোই বদলায়:

```powershell
npm version 1.1.0 --no-git-tag-version
```

4. `README.md`-এর উপরের version আর তারিখ বদলান। Commit message-এ version লিখবেন না।
5. Dashboard-এর গঠন বা হিসাব বদলালে এই guide-ও update করুন।
6. Commit করে tag দিন:

```powershell
git tag -a v1.1.0 -m "Version 1.1.0"
```

## জানা সমস্যা

- **Owner** হলো সবচেয়ে পুরোনো account। অন্য কেউ হলে `.env`-এ `OWNER_ID=` দিয়ে user-এর id দিন।
- Help-এর message database-এ থাকে, email যায় না। Reply চাপলে নিজের email app খোলে।
- Ant Design-এর `reset.css` Tailwind-এর button রং চাপা দেয়। `bg-primary` button-এর জন্য `custom.css`-এ ঠিক করা আছে, তাই নতুন main button-এ `bg-primary text-primary-foreground` দিন।
- Expense বা transfer fee শুধু balance থেকে কাটে, Expenses-এর মোটে যোগ হয় না।
- Compared with before-এর "Now … more/less" একই দিনের সাথে তুলনা, যেমন এই মাসের 29 তারিখ পর্যন্ত আর গত মাসের 29 তারিখ পর্যন্ত। উপরের Income/Expenses-এর % পুরো period-এর সাথে, তাই মাসের মাঝে দুটো আলাদা হতে পারে।
- Budget limit পার হলে bar-এর হালকা অংশ limit-এর ভেতরের খরচ, গাঢ় অংশ বেশি খরচ।
- Accounts card-এর % হলো যেসব account-এ টাকা আছে তাদের মোট টাকার কত ভাগ। 1%-এর কম হলে `<1%`, আর টাকা না থাকলে বা minus হলে 0% ও খালি bar। Bar-এর রং account-এর নিজের রং।
- সব account-এর টাকা ৳ ধরে যোগ হয়, অন্য currency convert হয় না।
- "Dashboard Demo" account ও তার record `DashboardDemoSeeder`-এর নমুনা data।

## এরপর যা করা যায়

- Help-এর message email-এও পাঠানো।
