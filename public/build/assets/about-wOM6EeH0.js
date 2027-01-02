import{r as l,j as e,a2 as T,a3 as y,g as S}from"./vendor-voTBd6tx.js";import{m as C,v as g,A as E}from"./app-layout-DtDZoHIW.js";import{n as v}from"./dialog-Cc3rgm2A.js";import{h as j,i as R,E as D,S as G}from"./icons-SdGenLr7.js";import"./ui-r9iGg4p2.js";import"./utils-DyM_teMs.js";import"./button-BzVZwCyn.js";import"./segmented-DxQKDOLW.js";import"./app-Bq4bvW-C.js";/* empty css            */const L=`# Changelog

All notable changes to WalletApp. Newest first.

**Version rule:** \`major.feature.fix\`, by what changed for the people who use the app.

| What changed | Number | Example |
|---|---|---|
| Something new that can be done (Added) | the middle one goes up, the last one starts at 0 | 1.0.1 → 1.1.0 |
| Design, wording or speed (Changed), or a bug (Fixed) | the last one goes up | 1.0.1 → 1.0.2 |
| A change that turns the app around | the first one goes up | 1.4.2 → 2.0.0 |

One release has one number, named after the largest change in it. Up to 0.126.0 the middle number was the number of commits.

The current version lives in \`package.json\` and is shown under the app name and in the Help dialog.
The About page (\`/about\`) is made from this file, so write for the people who use the app.
Versions before 0.81.0 were assigned afterwards from the git history; they were never tagged.
Each one is numbered by the last commit of its period.

## [1.0.0] - 2027-01-02

### Added

- About: a page with what is new in each version, what the app is for, and the facts about the app and your browser that help with a problem. It opens from the version under the app name, the menu of your account, Help and the search.
- A dot beside the version shows that there is something new to read.

### Changed

- Split: when friends have no picture, the Friends page says so in one quiet line instead of a green bar.
- The version number says what kind of change it was: a new feature, or a better design or a fix. It starts at 1.0.0 now.

## [0.130.0] - 2027-01-02

### Added

- Split: a Friends page, and a profile for each friend with phone, email, a note, totals, who was there too and what is open in every event. The same person is one friend in all events.
- Split: a picture for each friend, drawn or a photo of your own. It can be chosen in the form of the friend too, and shows everywhere in Split. Guests see only drawn pictures, and never the phone number, email or note.
- Split: the history of a friend, with the sum behind the balance, each expense and payment under its day, what was due after it, and filters for expenses and payments.
- Your data: the download has the friends of Split.

### Changed

- Split: Full details shows in green what comes to a person and in red what they owe or used.
- The line that shows how far a page is scrolled goes around the Back to top button.

### Fixed

- Split: on a phone, the back button left the page when Full details was open. It closes Full details now, and the buttons in it are large enough for a finger.

## [0.129.1] - 2027-01-02

### Changed

- Split: Settle up has a card for each person who gets money, with who gives it. The pictures at the top of Full details overlap.

## [0.129.0] - 2027-01-02

### Added

- Split: Mark paid asks who the money went to, also when that is someone else than planned.
- Split: Full details opens beside the page and shows how the amount of each person comes about.

### Changed

- Split: a new layout for Settle up.

## [0.128.0] - 2027-01-02

### Added

- Split: Money given writes down money that anyone gave anyone, also through someone else. An expense can say what others gave the one who paid.

## [0.127.1] - 2027-01-02

### Fixed

- Records: the link of a single transaction opens its details. It had no page before.

## [0.127.0] - 2027-01-02

### Added

- Moving pictures on the pages for an update, a wrong link and an error, and a page of our own when there is no internet.

## [0.126.2] - 2027-01-02

### Changed

- Pages load with far fewer files, built files stay in the browser for a year, and the icon library is no longer loaded as a whole.

## [0.126.1] - 2027-01-02

### Changed

- The dropdowns in forms can be searched, and chosen tags show as chips.
- The icon picker has more icons and a new layout.

## [0.126.0] - 2027-01-02

### Added

- Records and Split: a photo of the bill with each transaction and each expense. Take it with the phone or choose one, open it large from the details, and change or remove it when you edit. A small mark in the list shows which ones have it.
- Split: friends can send the photo along with an expense from the guest page, so you can check it before you approve. Who has the link sees the photos of that event.
- The photos are made smaller before they are sent, without the place where they were taken. They are private, are deleted together with what they belong to, and are in the download of your data.

## [0.125.0] - 2027-01-02

### Added

- Split: a guest page for each event. Who has the link sees the expenses, the shares and who owes what, without an account, and can change nothing. Your note, Loans, Records and what you forgave are not on it. The link can be turned off, and a new one is always different.
- Split: friends can send expenses from the guest page, when you allow it. Each one waits until you approve it, change and approve it, or reject it, and counts for nothing before that. One with the same amount as an expense that is there already is pointed out. The bell tells how many wait.

### Changed

- Split: Share shows what is sent as a bill, and sends everything or only who owes what. It can be opened in WhatsApp, or on a phone in any other app, next to copying it. The text also says what is settled already.

## [0.124.0] - 2027-01-02

### Added

- Split: what is open between you and a friend can be moved to Loans, for who pays later. Move one or all of them, the whole amount or a part, to someone who is already in Loans or a new person, with a date to pay it back by. In Split it counts as settled then. The balance of your accounts does not change.
- Split: what was moved can be taken back, and is open in Split again. The same happens when it is deleted in Loans. Once some of it is paid back in Loans, that has to be deleted first.
- Split: when someone gives less than they owe, the rest can be forgiven in Mark as paid, also all of it. Then nothing stays open. What you forgive is added to your cost in Records, and what you are forgiven comes off it.
- Loans: an entry that came from Split has a link to its event. Its amount can't be changed in Loans.

## [0.123.0] - 2027-01-01

### Added

- Split: Next in the expense form opens a list of what was bought, with item, quantity, unit, rate and amount. Quantity and rate give the amount, and quantity and amount give the rate. Travel, delivery and tips go under Other costs.
- Split: the amount of an expense can be left empty, and then comes from the list. When both are there, they have to be the same.
- Split: the text to share and the data download have the items too.

### Changed

- Split: the expenses stand under their day, each with who paid, what was bought, who it was for, your share and the amount. A click opens what was bought and what it comes to for each one. A menu has everything else: view it, see its members, add items, edit it, add a copy, copy it as text or delete it.

## [0.122.0] - 2027-01-01

### Added

- Split: a new page for what you pay for together with friends, such as a tour. Add an event with friends, who need no account, and write down who paid what and for whom. You are in it from the start, but can leave yourself out. An expense is divided equally, by amount or by percent.
- Split: Settle up shows who gives whom how much, in few payments. A payment can be marked as paid, also for a part of it, and deleted again.
- Split: Share copies the whole account as text, to paste in WhatsApp or Messenger.
- Split: when everyone is even, your own share can be added to Records as one expense. If the share changes later, the same record can be brought up to date.
- Your data: the download has the events, expenses and payments of Split.

## [0.121.0] - 2026-12-29

### Changed

- Forms in a dialog are lower: the icon is beside the title instead of in a preview row, Icon and Color have no heading of their own, and a note starts as one line and grows with the text. All forms share this.
- Goals: the history is a timeline, grouped by month, with what was saved in it. Each entry tells the account the money came from or went back to, and has the amount on the right, with the total so far below it and a tag with an arrow for how many percent more or less it is than the time before. Money taken out is not compared.
- Goals: the chart has a curved line with a dot for each day. With fewer than four days it has a dot for each entry instead, so it also shows when everything was saved on one day.
- The totals on Goals, Budgets and Recurring say what they are counted over. A bar shows how much of all targets is saved, and how much of the budgets is used, with a mark for the part of the period that has passed.
- Goals: Saved, Target and Done stand side by side at the top of the details page, each with its name above it.
- Goals: Target amount and Target date sit side by side, and so do Saved already and the account it is in. The amount to save each month shows only when it can be worked out.

### Fixed

- Goals: money could be taken out on a date before it was saved, or an entry deleted that was taken out later, so the total in the history went below zero. Both are refused now, with the reason.

## [0.120.0] - 2026-12-29

### Added

- Goals: Add savings puts one amount into several goals by percent, or all of it into one goal. The percentages have to add up to 100 and are remembered for the next time. The last divided amount can be undone in one go.
- Goals: a goal can do without a target, as a place to save in. The target amount and the target date are both optional.
- Goals are connected to accounts. Savings come from an account and go back to it when they are taken out. The money stays in the balance of the account but is not free, and no more than what is free can be saved.
- Accounts, account details and the dashboard show how much of the balance is free and how much is in savings.

### Changed

- Safe to spend leaves out the money in savings.
- Goals: Saved at the top counts every goal, also paused and reached ones.
- Your data: the goals download has the account of each entry.

## [0.119.0] - 2026-12-29

### Changed

- Templates: favorites are tiles and the other templates a list below them. A click anywhere on a tile or a row opens the transaction form. Favorite, Edit and Delete are in one menu (the three dots).
- Templates: the tags and the note are no longer on the card. They are filled in on the form as before.

## [0.118.0] - 2026-12-29

### Changed

- Templates: new cards. The amount is large with Use beside it, the category is under the name, and the tags and the note share one line. No coloured box or empty space, so the cards are lower.

## [0.117.0] - 2026-12-29

### Changed

- Transactions: Completed and All statuses show Net large at the top right, and one bar for income against expense with the amounts below it. The cards are a third lower.
- Budgets, Goals and Recurring: the totals at the top have the names on the left and the amounts on the right, as on the dashboard.

## [0.116.0] - 2026-12-29

### Changed

- Analytics: in "Where the money went" the names stand beside the colours instead of on top of them, and pointing at a category lights up only its part.
- Dashboard: a light bar behind each day of the chart, so days without money are easy to see. Days still to come have none. The bar under the mouse gets an outline.

## [0.115.0] - 2026-12-29

### Changed

- Dashboard: Safe to spend, and Income, Expenses and Net savings above the chart, have the names on the left and the amounts on the right, so they are lower. The same on the page of an account.

## [0.114.0] - 2026-12-29

### Changed

- The line at the top that shows how far down the page is moves smoothly instead of in steps.
- Back to top appears after a little scrolling, not only at the end of the page. On a phone it is only the arrow.

## [0.113.0] - 2026-12-29

### Added

- Analytics: "Where the money went" shows in one picture how the income was split over the categories and how much is left over.

## [0.112.0] - 2026-12-29

### Added

- A bell in the top bar lists the budgets that are close to their limit or over it, and a message appears once when a budget gets there.
- Messages page, only for the owner of the app, with what people sent from the Help window.

### Fixed

- Help: "Send message" really sends the message. Before, it only said so.

### Removed

- The newsletter form in Help, which did nothing, and answers there that were not true.

## [0.111.0] - 2026-12-29

### Added

- Amount fields put the commas in while you type: 12500 shows as 12,500.

## [0.110.0] - 2026-12-29

### Changed

- Buttons, fields and lists have one of two heights on all pages: 40px in forms and at the top of a page, 36px inside cards and tables. The login and registration pages keep their larger fields.

## [0.109.0] - 2026-12-29

### Fixed

- Home page: the Budget planning card no longer promises a notification that the app does not send. It says you can see which budgets are close to their limit.

## [0.108.0] - 2026-12-29

### Changed

- Home page: the green, the font, the buttons, the corners and the title sizes are the same as on the login page and in the app. The features are separate cards like the dashboard ones. The sections stay where they were.

### Removed

- Two Google fonts that only the home page loaded.

## [0.107.0] - 2026-12-29

### Changed

- Appearance panel: a line between all sections, and every choice has its drawing in the same frame with the name below it. Animation is a sliding switch.
- The Appearance tab in Settings uses the same frames.
- Flat colours instead of gradients on the login picture, the home page and the dashboard.

### Removed

- Gradient styles that no page used.

## [0.106.0] - 2026-12-29

### Changed

- Where it went: a category opens its transactions of the period.
- Compared with before: shows how much more or less it is now than on the same day of the last period and a year ago.
- Budgets: in a bar that is over its limit, the strong part is what went over, so a little over no longer looks like a lot.
- Money check: only the part of the gauge the needle is in keeps its full colour.
- Latest transactions: the dates are grey, as they are not links.

### Fixed

- Where it went showed a small category as 0%, now as <1%.

## [0.105.0] - 2026-12-29

### Changed

- The Accounts card on the dashboard shows a bar and a share of the total for each account, below one bar that splits the total by account. It has the same background as the other cards instead of green, and "All accounts" moved above the list.

## [0.104.0] - 2026-12-29

### Fixed

- The dashboard, Transactions and Analytics gave an error 500 on the live server when opened directly, because a header that lists the files to load was too large for it. The header is gone; the pages load the same files as before.

## [0.103.0] - 2026-12-29

### Fixed

- A deploy stopped at its first line on hosting without shell access, because the server has no \`/dev/fd\`.

### Changed

- The check mode of a deploy also looks whether the server can make a database backup.

## [0.102.0] - 2026-12-29

### Added

- After the tests pass, GitHub builds the app and keeps it on the branch \`deploy\`, from which cPanel can put it on the live site without SSH.
- A deploy backs up the database first and stops when that fails. If a later step fails, the code of before comes back. A check mode shows what a deploy would do and changes nothing.
- Deploying by itself after a push is off until the variable \`DEPLOY_AUTO\` is set on GitHub.

## [0.101.0] - 2026-12-29

### Added

- Undo in the message after deleting one or several transactions. It stays for 8 seconds, with a line that shows the time.
- The groups of the menu open and close, with lines that lead to their pages, in the sidebar, on phones and in the menu of the top bar layout. The browser remembers which ones are closed, and a closed group still shows the page that is open.
- Placeholders in the shape of the content while a page, the transactions or the window with transactions on Analytics take long to load.
- Tasks can be sorted by title, list, due date and priority from the header of the table.

### Changed

- New look for the messages: an icon with a color for its meaning, and more time for errors.
- Progress bars look and work the same on the dashboard, Budgets, Loans and Tasks, and fill in when they appear. The rings of goals and tasks do so too.
- The switches on the dashboard, Budgets, Goals and Import slide to the choice. Changes against the last period and the status of a transaction are shown as a label.
- The tables of Tasks and Analytics have a header band.

## [0.100.0] - 2026-12-23

Run \`composer install\` and \`npm install\` after updating. Details: [GuideLine/RECURRING_README.md](GuideLine/RECURRING_README.md)

### Added

- Recurring page, in the sidebar under Wallets: rent, salary and other transactions that come back every day, week, month or year. They are added by themselves on the day, or wait until you confirm with Paid or Skip. They can be paused and can have a last day. The dashboard shows what comes in the next 30 days in a new Coming up card.
- Recently deleted, behind the bin button on Transactions: restore a deleted transaction with its tags and its effect on the balance, or delete it for good.
- A page of the app's own for an address that does not exist or is not yours.
- Tests for transactions, recurring, deleted transactions and who may open what.

### Changed

- Safe to spend keeps the recurring expenses that still come this month aside.
- "Your data" also contains the recurring transactions.

### Fixed

- An amount or fee that is too large, or an impossible date, gave an error page. The form now says what is wrong.
- Nine addresses, such as \`/walletcat/create\`, gave a server error.
- Dates that make no sense in the address of the dashboard no longer break it, and an error on Transactions no longer looks like an empty list.
- Changing the category of several transactions at once could combine a subcategory with the wrong category.

### Security

- The limit on failed sign-ins could be avoided with a false sender address. Registration, password reset and password confirmation now have a limit too.
- Whole requests are no longer written to the log, and error details are no longer shown to visitors.
- Updated the PHP and JavaScript packages, which had known security problems.

## [0.99.0] - 2026-12-23

### Changed

- Top bar layout: larger links in the middle of the bar, without icons, a clear mark on the current page, and the same colors as the sidebar. Components and Todos open when the mouse is over them; a click is not needed. On phones and tablets the menu lists every page in the groups of the sidebar.
- Top bar layout: one button for the theme instead of two, and Help is in the profile menu, as in the sidebar layout. The line with the page name is only shown for pages inside another page.

### Fixed

- Analytics and Category rules were missing from the top bar, and Records did not open with the filters used last. The top bar and the sidebar now read the same list of pages.

## [0.98.0] - 2026-12-23

### Fixed

- The menus in forms, such as the category in New subcategory, are no longer cut off by the window they are in. They open over it, on the side with more room, and show more choices at once.

## [0.97.0] - 2026-12-23

Run \`php artisan migrate\` after updating: goals, category rules and imports get their own tables. Details: [GuideLine/GOALS_README.md](GuideLine/GOALS_README.md), [GuideLine/IMPORT_README.md](GuideLine/IMPORT_README.md)

### Added

- Goals page, in the sidebar and the search: save for something with a target, an optional date, an icon and a color. Put money in or take it out, and see what to save each week or month, whether you are on track, and when you get there at your own pace. Each goal has a chart and a history. Goals can be paused, marked as reached and reopened. They are a plan of their own: account balances do not change.
- Import transactions from CSV or Excel, with the Import button on Transactions. It recognizes the columns of a bank statement, of this app's own export and of BudgetBakers, shows every row before anything is saved, marks those you already have, and says why a row is left out. Account balances can change with the import or stay as they are. An import can be undone as a whole.
- Category rules, in the sidebar under Components: a word in the note, such as "pathao", chooses the category of a new or imported transaction. A category you chose yourself is never changed.
- Budget details: go back to earlier periods, compare the last six in a chart, and see where the spending will end at the pace so far. The progress bar marks where you should be today.
- "My filter" on Transactions too. Saved filters are shared with Analytics, and here they also keep the type and the status.

### Changed

- Clicking a day in the spending calendar shows its transactions in a window, instead of leaving Analytics.
- "Your data" also downloads the goals, and the backup holds the category rules.

## [0.96.0] - 2026-12-23

Details: [GuideLine/ANALYTICS_README.md](GuideLine/ANALYTICS_README.md)

### Added

- Analytics page, in the sidebar and the search. It opens with this year, and any other dates can be chosen.
  - Cash flow: income, expenses, net savings and the part of the income that was saved, with a chart by day, week or month. A menu changes the chart to area, columns, up and down, lines, running total or net only, and the choice is remembered in the browser.
  - Must, need or want: how much of the spending had to be paid and how much was a choice, from the nature of each category and subcategory.
  - Spending calendar: what was spent on each day of a month. Click a day to see its transactions.
  - Balance over time, with the lowest and highest day.
  - Income and expenses report: every category and subcategory next to up to three earlier periods of the same length. Click an amount to open its transactions on the Transactions page, or the button beside it to see them in a window without leaving the report.
- Filters on Analytics for text, account, category, tag, payment method and amount, the same ones as on Transactions. A set of filters can be saved under a name and chosen again from "My filter", on every device.

### Changed

- Cards and lists on every page have no outline any more, only the lines inside them. In light mode a soft shadow shows where a card ends.
- The filters on Transactions have an icon in each field, the amount in its own box, and a "Reset filters" button that stays in view while the fields scroll.
- The balance history of the dashboard is worked out in one place that Analytics uses too. Its figures are the same.

## [0.95.0] - 2026-12-23

Run \`php artisan migrate\` and \`npm install\` after updating: users get new columns, and \`react-easy-crop\` is a new library. Details: [GuideLine/PROFILE_README.md](GuideLine/PROFILE_README.md)

### Added

- Profile photo: upload, change and remove it on the profile page. It is shown in the sidebar and the top bar as well. Only its owner can open it.
- Adjust a picture before it is saved: drag to move it, and scroll, pinch or use the slider to zoom.
- Cover: five drawn ones in the accent color (Waves, Rosettes, Coins, Weave, Plain) or your own picture.
- Personal information: phone, birthday, occupation and a short text about you. All are optional; the last two are shown in the profile header.
- "Your year" on the profile page: how many records were added on each day of the last year, the days in a row now and the longest run.
- Preferences: the account for new transactions, the first day of the week, and how dates look. They belong to the account, so they are the same on every device.
- "Your data": download everything as one ZIP with CSV files for Excel and a full \`backup.json\`.
- Signed-in devices: see which browsers are signed in, and sign out one or all others. "Remember me" stops working on them too.

### Changed

- Settings has a new design. Every page starts with a profile header: a cover in the accent color with the woven lines of a banknote, the photo, and the number of accounts, records, budgets and tasks. The menu became tabs in it.
- Profile page: a photo card to choose or drop a picture on, a Save button that is only active when something changed, and a smaller Delete account card.
- The Password tab is now called Security. It has a button to show each password, a strength meter with a checklist, and a note when the two new passwords differ.
- Appearance page: the options are cards that use the whole width, instead of one long list.
- Dates look the same on every page and follow the chosen format. The date range button showed "Dec 1, 2026" where other places showed "1 Dec 2026".
- "This week" in the date range, the calendars and weekly budgets all start on the chosen day, Saturday unless changed. Before, some of them started on Sunday.

## [0.94.0] - 2026-12-23

### Changed

- Sidebar: a clearer mark on the current page, softer icons, even spacing between the groups, and a scrollbar that only shows while the mouse is over it. The profile button also shows the email.
- Tasks has its own icon in the sidebar and the search. It used the Dashboard's.
- Help moved from the sidebar into the profile menu.
- The app version is shown under the name in the sidebar and the top bar, in place of "Workspace".

### Removed

- The Repository and Documentation links above the profile. They led to the Laravel starter kit, not to this app.

### Fixed

- The profile menu of the narrow sidebar opened to the left, towards the edge of the screen.

## [0.93.0] - 2026-12-23

### Added

- "Today's tasks" on the dashboard, under Safe to spend: the late tasks first, then the ones due today, with a checkbox to finish them there. When nothing is due it names the next task and its date.

## [0.92.0] - 2026-12-23

The Task Lists and Tasks pages keep their layout, with the panel on the left, in the look of the other pages. Details: [GuideLine/TASKS_README.md](GuideLine/TASKS_README.md)

### Added

- A checkbox on every task, on both pages. Before, a task could only be completed in its edit form.
- Priority and star for tasks and lists. They already decided the order, but could not be seen or changed.
- Tasks can be filtered by list, and by overdue. The panel counts the overdue ones.
- An empty Task Lists page offers six ready ideas, such as Shopping and Bills, that fill in the form. With fewer than four lists, up to three more are shown below them.
- Each list has an icon and a color, by the words in its title. The color is also shown in the tasks table.
- The panel shows how much is done as a ring, and has an icon for each count.
- A task can be added from the card and the details of a list, and several one after another with "Save and add another".

### Changed

- The colored boxes with counts are one plain panel. On a phone it takes much less room.
- A list card shows its progress once instead of three times.
- In the tasks table the description is under the title, and the checkbox replaces the Status column.
- In the details of a list, "Add task" is the main button, and every button has an icon.
- Open tasks come first, then starred ones, then by priority and due date.
- Adding and editing use one form per page, like the wallet pages.

### Fixed

- Only the first 10 tasks could be seen, because the page buttons never appeared.
- Editing a task showed its due date as empty, and saving moved it to the day before.
- The columns of the list cards were broken.
- A message was shown twice after adding or deleting.
- The Tasks page loaded every task only to count them.
- Without a list, the task form could not be saved and did not say why. The page now leads to Task Lists.

## [0.91.0] - 2026-12-23

The Budgets pages keep their layout, with the look of the other wallet pages and numbers that can be trusted. Details: [GuideLine/Budget_README.md](GuideLine/Budget_README.md)

### Added

- Search, and filters for period and order. The chosen view, cards or list, is remembered.
- Each card names its categories, accounts and tags, and says how much can be spent per day.
- The calculator in the amount box, and the amount per day while typing.
- Budgets whose dates have passed are in their own "Ended" section.
- On the details page, choosing a category, subcategory, tag or account shows only its transactions.
- The chart can show the total so far against the limit, with the highest day, the biggest category, the days without spending and the day the limit was passed beside it.

### Changed

- Title, search, filters and buttons are in one row. Active and Archived are in the Show menu.
- The three totals are about one kind of period, such as all monthly budgets, instead of adding months and years together.
- The details page has one row of numbers and a bar chart with the budget per day. It says in one sentence what can still be spent.
- The tabs have icons and counts. Each row in them has its icon, number of transactions, share and a bar.
- Adding and editing use one form with two fields per row, also in dark mode, where it was white.
- "Notifications" is now "Mark as near limit": the app never sent any, the setting only changes the label of the budget.
- The dashboard uses the same calculation, and leaves out budgets whose dates have passed.

### Fixed

- A budget over its limit said "left" instead of "over".
- "Recent transactions" showed the oldest ones first.
- The advice on the details page was the wrong way round: it warned when less was spent than planned.
- A closed budget started counting again every month. It now keeps the period it was closed in.
- Choosing a category together with a subcategory of another one counted nothing.
- A budget could be saved with the category, account or tag of another user, or with an amount of 0.
- A budget with its own dates can last one day.
- The Tags and Subcategories charts left out spending without one, so a small part looked like everything. It is now shown as "No tag" and "No subcategory".

## [0.90.0] - 2026-12-23

The Templates page keeps its cards and its favorites on top, with a cleaner look and a much shorter form. Details: [GuideLine/TEMPLATES_README.md](GuideLine/TEMPLATES_README.md)

### Added

- The calculator in the amount box of a template.
- Sort by most used, last used or name. The search also finds accounts, subcategories and tags.
- Each card shows when the template was last used.
- The type of an existing template can be changed.

### Changed

- Title, search, filters and buttons are in one row. The five boxes with counts are gone: the total is under the title, and the count of each type is in the Type menu.
- A star on the card shows and changes a favorite. Before, a badge and a heart said the same thing.
- The form has two fields per row instead of six sections, with icons in the menus. It does not close by clicking outside.
- A template without an amount says "Enter when used" instead of −৳0.
- Deleting asks in the app's own dialog and says what happens to the transactions.

### Fixed

- A template could be saved with an account, category or tag of another user, or with a subcategory of another category.
- A transfer could be saved without a destination account.
- The search icon was invisible, and the link in the page header led to another page.

## [0.89.0] - 2026-12-23

The Records page has a new list with one card per transaction, and a new form that shows what happens to your balance. Its totals are correct, and nothing overlaps. Details: [GuideLine/RECORDS_README.md](GuideLine/RECORDS_README.md)

### Added

- List density: roomy, medium or compact. The browser remembers the choice.
- The select bar is always above the list. It selects everything on the page, and shows the sum of what is selected.
- A checkbox on each day selects the whole day. Shift and a click selects everything in between.
- Export only the selected transactions.
- "Add again" makes a new transaction like an old one, with today's date.
- A calculator in the amount box. Insert puts the result in as the amount. It also works with the keyboard.
- The form shows the balance of the account before and after, also for transfers and edits.
- "All dates" in the date picker of the Records page.
- Exact minimum and maximum amounts next to the slider, also above 100,000. The slider now works by touch.
- "Export again" in the export history, with the same filters and columns.
- Messages after changing or deleting several transactions together.

### Changed

- The date, totals, notes, tags, time and amounts no longer overlap on any screen size. Navy panels, gradients and percent badges are gone.
- Clicking a transaction opens its details, so the separate view button is gone. Edit and delete are always visible, also on touch screens.
- Below about 880px of content width the filter panel becomes a drawer. It closes with X or "Show records", not by clicking outside.
- Adding and editing share one new form: type, a large amount, then two fields per row, with icons in the menus. It does not close by clicking outside.
- What is missing in the form is shown at the field itself.
- Sorted by amount, the list is no longer split by day and shows the date in each row.
- Excel and CSV are one export option, because both always gave the same CSV file.
- The date arrows move whole months by months, also on the dashboard. From December, "previous" gave 31 October to 30 November.

### Fixed

- The totals counted only the transactions on the current page, not all that match the filters. Day totals were wrong when a day continued on the next page.
- The page said this month while it showed all dates.
- Filters from a link (for example from an account) or remembered from last time were not the ones shown in the panel.
- Setting both ends of the amount range lost the minimum.
- Choosing a category together with a subcategory of another one found nothing.
- Selected transactions stayed selected after changing the page or filters, so "Delete" could remove ones not on screen.
- The chosen export columns were ignored, and the export searched only in notes.
- Download links in the export history led nowhere, because the files were never kept.
- The calendar in the transaction form was cut off, so the date could not be changed.
- After changing the type, a category of the old type was still saved without being shown.
- A failed save was reported as a success, and it closed the form. Now the reason is shown and the form stays open with what was typed.
- Changing a transaction without a fee could fail on the server.
- The details of a transfer did not show the receiving account.
- Messages of the transaction form were invisible outside the Records page.

## [0.88.0] - 2026-12-23

The accounts list and the page of each account keep their layout, with a cleaner look and correct numbers. Details: [GuideLine/ACCOUNTS_README.md](GuideLine/ACCOUNTS_README.md)

### Added

- Total balance in the Accounts Overview.
- The page of an account has a period picker and a chart of its real balance, with transfers and fees counted.
- Archived accounts can be opened, and any icon can be chosen for an account.

### Changed

- No more gradients and moving effects. The side panel is only as tall as its buttons, and on phones they sit above the list.
- Adding and editing use the same form as the other pages.
- Deleting an archived account now says how many transactions, templates and recurring transactions will be deleted with it.
- The Records tab groups the transactions by day.
- The Balance Chart tab shows net change, money in and money out instead of repeating the balance, type and status.

### Fixed

- Renaming an account from its own page led to "not found". The address now stays the same.
- The page said "All Time" but showed six months, and its balance chart showed income minus expenses.
- Pending and failed transactions were counted, and transfers into the account were missing.
- An account with a balance below zero could not be edited.

### Removed

- Edit, delete and view buttons in the account's transaction list that did nothing. Use "Open in records" instead.

## [0.87.0] - 2026-12-23

The Colors page now looks and works like Categories and Tags. Details: [GuideLine/COLORS_README.md](GuideLine/COLORS_README.md)

### Added

- Clicking a color copies its code.
- Sort by newest, name or shade.

### Changed

- The table is now a grid of color cards, two per row on phones.
- Adding and editing use the same form and color picker as the other pages. A name is now required.
- Deleting asks in the app's own dialog instead of the browser's.

### Fixed

- The search box did nothing. It now looks at names and codes.
- Any text was accepted as a color code, and the same color could be saved twice.
- The "Colors" link in the header led to a page that doesn't exist.

### Removed

- The View dialog, which only repeated the name and code, and three addresses that only gave an error (\`/colors/create\`, \`/colors/{id}\`, \`/colors/{id}/edit\`).

## [0.86.0] - 2026-12-23

The Savings Goals page is now Loans, because that is what it was used for. Same address, all entries kept. Details: [GuideLine/LOANS_README.md](GuideLine/LOANS_README.md)

### Added

- Totals of what is owed to you, what you owe and what is overdue.
- "Entry" button on every card. The entry form shows what the balance will be before saving.
- A person can be added together with the first entry.
- Filters for owes you, you owe, overdue and settled; sort by recent, largest or name. The search also looks in entry notes.
- Setting a person to Inactive leaves them out of the totals.

### Changed

- One compact card per person with the open balance and how much was paid back. Clicking it opens all entries, with the balance after each one. This replaces the separate details and History dialogs.
- "Income" and "Expense" read "You received" and "You gave".
- The balance is always worked out from the entries. Target and saved amounts can no longer be typed in.

### Fixed

- Adding, editing or deleting an entry replaced the saved amount with received minus given, which for a loan became 0.
- An open details dialog did not show an entry that was just added.
- Entries without a reference got an invented "TXN-..." one.
- Pending and failed entries counted towards the saved amount.
- A note longer than 255 characters caused a server error.
- History showed amounts with a dollar sign.
- The hand cursor was missing on many buttons, menu items, tabs and checkboxes across the app.

### Removed

- The Savings Goals layout, its created-date filter and gift entries for new records. Existing gift entries still count.

## [0.85.0] - 2026-12-23

Categories, Subcategories and Tags rebuilt. Details: [GuideLine/CATEGORIES_README.md](GuideLine/CATEGORIES_README.md)

### Added

- Each category, subcategory and tag shows how many transactions use it. Categories also show the total, and the details link to those transactions.
- A Type filter on Categories and a "Most used" order.
- "Add" button on every group of subcategories, with the category already chosen.
- "Save and add another" for tags.
- Shared \`confirm-dialog.tsx\` that says what a deletion does.

### Changed

- Page title, search, filters and the create button share one row.
- Compact cards that open on click, with edit and delete always visible. A status is shown only when it is not active; inactive and archived items come last.
- Filters name themselves on the button instead of two of them reading "All".
- Forms are shorter: type, nature and status are menus, two fields to a row. Status appears only when editing. Enter saves and closes. Clicking outside no longer closes a form, so typed text is not lost. This also applies to the Savings Goals form.
- The forms, icon picker and color picker follow the accent color.
- A new category name must be unique within its type, and a new subcategory name within its category. Existing duplicates can still be edited.

### Fixed

- **Deleting a category silently deleted all its transactions.** A category with transactions can no longer be deleted; it can be archived.
- Archived and inactive categories, subcategories and tags were still offered for new transactions.
- Escape did not close the forms, and Tab could leave them.
- Category cards listed subcategories that belong to another user.
- The sidebar highlighted Wallets on the Subcategories page.
- Pages with a long name on them were wider than the screen on 320px phones.

### Removed

- Slug, icon name, creator and email from the details.

## [0.84.0] - 2026-12-23

### Changed

- **Ctrl+K search** rebuilt with \`cmdk\` on the shared dialog. It accepts missing or swapped letters, other names for a page (\`bkash\`, \`khoroch\`, \`transactions\`), and lists every page in the sidebar. It also has new actions: create a budget, switch theme, open Help. Follows the accent color.
- The page list lives in \`resources/js/lib/navigation.ts\`, shared by the sidebar and the search.

### Fixed

- Search links to Budgets and Templates led to pages that do not exist.
- "Quick Add Transaction" in the search did nothing.
- New transactions and savings entries added between midnight and 6 am got the previous day's date, because the form used UTC.

### Removed

- Shortcut hints in the search (\`G D\`, \`N\` and others) that were never connected to anything.
- \`axios\` lines in \`app.tsx\`: they repeated axios defaults, and the package was never listed in \`package.json\`.

## [0.83.0] - 2026-12-23

Appearance settings rebuilt. Details: [GuideLine/APPEARANCE_README.md](GuideLine/APPEARANCE_README.md)

### Added

- **Text size**: small, default or large, for the whole app.
- **Spacing**: comfortable or compact, to fit more on the screen.
- **Page width**: full or centered (1320px). Shown on screens of 1600px and wider, where it makes a difference.
- Custom accent colors accept \`#abc\` and \`abcdef\` too, show an error for an invalid code, and are remembered after choosing a preset.
- Button text turns dark on light accent colors such as amber, so it stays readable.
- Open tabs update together when a setting changes.

### Changed

- The drawer is called "Appearance". The page behind it is no longer blurred, so each change is visible as it is made, and Reset and Done stay in view.
- The drawer closes only with the close button or Done. The page behind it is dimmed and does not react to clicks.
- The drawer header is as tall as the app header next to it, in both layouts and on phones.
- The drawer and Settings > Appearance share one component, \`AppearanceOptions.tsx\`.
- The accent color now reaches the shared button, form buttons, the active sidebar item, the date range icon and the scroll progress bar. Green for income, active and completed stays green.
- Corners now also change the dashboard cards and Ant Design controls.

### Fixed

- "Sticky Navigation Bar" did nothing. It is now "Keep the top bar visible" and works in both layouts.
- Choosing a preset color erased the saved custom color.
- Main buttons had black text in light mode on several pages.
- The top bar layout scrolled sideways on 1024px screens, and "Savings Goals" wrapped onto two lines.

### Removed

- "Glassmorphism Blur" switch (no part of the app used it), the live preview card, and \`appearance-tabs.tsx\`.

## [0.82.0] - 2026-12-23

### Added

- **Safe to spend** card at the top of the dashboard: how much can be spent per day until the end of the month, how much of today's limit is left, and what will remain at the current pace. Calculated in \`DashboardController::getSafeToSpend()\`.

## [0.81.0] - 2026-12-23

Dashboard redesign. Details: [GuideLine/DASHBOARD_README.md](GuideLine/DASHBOARD_README.md)

### Added

- **Money check** card: three gauges (Balance, Cash flow, Spending) with a needle and a one-line reason.
- **Accounts** card: total, share of each account, and the six largest accounts.
- **Income / Expenses / Net savings** card: click a figure to change the chart.
- Closing balance for every day or month in \`DashboardController::withBalances()\`.
- **Help** in the sidebar, and in the top bar of the horizontal layout.
- App version in \`package.json\` and in the Help dialog.
- This changelog and the dashboard guide.

### Changed

- "Compared with before" shows running totals, and the current line stops at today.
- Latest transactions are grouped by day, with category icons and highlighted dates.
- Rising expenses are red and rising income is green (before, both used the card's own color).
- The page title is the selected period, for example "December 2026".
- Changing the date range keeps the scroll position.
- Back to top is a labelled pill that appears only at the end of a page.
- Savings Goals cards use the full width.

### Fixed

- The page scrolled sideways on tablets because the header search box did not shrink.
- The dashboard's green button had black text in light mode.
- The date range text wrapped onto two lines on phones.
- Floating buttons covered amounts.

### Removed

- Floating theme button (use the sliders icon in the top bar) and floating help button.
- Old dashboard components: \`SummaryCards\`, \`SpendingChart\`, \`CategorySpendingChart\`, \`AccountsGrid\`, \`BudgetGrid\`, \`ComparisonChart\`.

## [0.80.0] - 2026-07-28 to 2026-12-22 (commits 76–80)

- Theme update (\`f44bed0\`)
- Database index migration and controller updates (\`5ff449f\`)
- New login, landing page, navigation, transaction form and first dashboard redesign; demo data seeder (\`03740a5\`)
- Shared UI for categories, subcategories and tags (\`68965b5\`)
- Savings Goals (\`/transactions\`) redesign (\`93ca3fc\`)

## [0.75.0] - 2026-01-02 to 2026-01-05 (commits 70–75)

- Record export and export history (\`6555e99\`, \`291ca89\`)
- Template icons, colors and UI (\`050b4b1\`, \`0ba3d1c\`)
- Global transaction button (\`873fb0e\`) and bulk action totals (\`1bd6054\`)

## [0.69.0] - 2025-12-02 to 2025-12-31 (commits 52–69)

- Budgets (\`c0e7c83\`, \`cbd2201\`, \`eeb8539\`)
- Record templates (\`86ff269\`, \`50bbe04\`, \`5fe03e0\`)
- Records and Budget controllers split into services and repositories (\`89cc034\`, \`f75bac8\`)
- Account archive, date timezone fix, balance race condition fix (\`55b3fd5\`)
- Faster queries, pagination and loading skeletons (\`6876f7e\`, \`6255f5f\`, \`63bb68d\`)
- PDF export and period comparison (\`5201786\`, \`93277b0\`)
- Vercel deployment config (\`3ff0791\`)

## [0.51.0] - 2025-09-19 to 2025-11-30 (commits 21–51)

- Accounts and account activity (\`6d3b7ef\`, \`ff9f516\`, \`ca3aed9\`)
- Records: create, edit, delete, search and filters (\`684f4fd\`, \`b9bd3eb\`, \`a6ce863\`)
- Date range picker (\`ea30003\`)
- UI updates for categories, subcategories, tags and tasks

## [0.20.0] - 2025-03-27 to 2025-08-08 (commits 1–20)

- Project start: login, sidebar, categories, subcategories, tags and colors
- Transactions and transaction history
- Task lists and tasks
`,I={Added:"new",Changed:"improved",Fixed:"fixed",Security:"fixed",Removed:"removed"};function M(o){const t=[];let i;for(const s of o.split(/\r?\n/)){const a=s.match(/^## \[(.+?)\] - (\d{4}-\d\d-\d\d)(?: to (\d{4}-\d\d-\d\d))?/),r=t[t.length-1];if(a)t.push({version:a[1],from:a[2],to:a[3]??a[2],changes:[]}),i=void 0;else if(r)s.startsWith("### ")?i=I[s.slice(4).trim()]:s.startsWith("- ")?r.changes.push({kind:i,text:s.slice(2).replace(/\s*\((?:`[0-9a-f]{7,8}`(?:, )?)+\)/g,"").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1")}):/^\s+\S/.test(s)&&r.changes.length&&(r.changes[r.changes.length-1].text+=` ${s.trim()}`);else continue}return t}const w=M(L),F=[{title:"About",href:"/about"}],x="https://github.com/tusher719/WalletApp-in-React",m=6,k={new:"New",improved:"Improved",fixed:"Fixed",removed:"Removed"},N=[{name:"Records",href:"/wallet/records",text:"what you earn and spend, with a photo of the bill"},{name:"Budgets",href:"/wallet/budgets",text:"a limit, and a warning before you reach it"},{name:"Goals",href:"/wallet/goals",text:"what you save for, and how far you are"},{name:"Split",href:"/wallet/split",text:"costs with friends, and who gives whom how much"},{name:"Loans",href:"/transactions",text:"what you lent and borrowed"},{name:"Analytics",href:"/wallet/analytics",text:"where your money goes"}],u=o=>S(o).format("D MMM YYYY");function O({children:o}){const t=o.match(/^([A-Z][\w ,&]{2,24}): /),i=t?o.slice(t[0].length):o;return e.jsxs("p",{children:[t&&e.jsxs("b",{children:[t[1]," "]}),(t?i[0].toUpperCase()+i.slice(1):i).split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((s,a)=>a%2===0?e.jsx(l.Fragment,{children:s},a):s[0]==="`"?e.jsx("code",{children:s.slice(1,-1)},a):e.jsx("b",{children:s.slice(2,-2)},a))]})}function B(){var a;const o=navigator.userAgent,t=o.match(/(Edg|OPR|SamsungBrowser|Firefox|Chrome)\/(\d+)/)??o.match(/(Version)\/(\d+).*Safari/),i={Edg:"Edge",OPR:"Opera",SamsungBrowser:"Samsung Internet",Version:"Safari"},s=(a=[["Android",/Android/],["iPhone or iPad",/iPhone|iPad/],["Windows",/Windows/],["Mac",/Mac OS/],["Linux",/Linux/]].find(([,r])=>r.test(o)))==null?void 0:a[0];return[t?`${i[t[1]]??t[1]} ${t[2]}`:"Unknown browser",s].filter(Boolean).join(" on ")}const P=()=>`${window.innerWidth} × ${window.innerHeight}`,W=o=>(window.addEventListener("resize",o),()=>window.removeEventListener("resize",o));function _(){const[o,t]=l.useState("all"),[i,s]=l.useState(""),[a,r]=l.useState(m),c=i.trim().toLowerCase(),p=w.map(n=>({...n,changes:n.changes.filter(d=>(o==="all"||d.kind===o)&&(!c||n.version.startsWith(c)||d.text.toLowerCase().includes(c)))})).filter(({changes:n})=>n.length),h=n=>{t(n),r(m)};return e.jsxs("section",{className:"about-card about-news",children:[e.jsxs("header",{children:[e.jsx("h2",{children:"What’s new"}),e.jsxs("label",{children:[e.jsx(G,{"aria-hidden":"true"}),e.jsx("input",{type:"search","aria-label":"Search what is new",placeholder:"Search",value:i,onChange:n=>{s(n.target.value),r(m)}})]})]}),e.jsx("div",{className:"about-kinds",role:"group","aria-label":"Kind of change",children:["all","new","improved","fixed"].map(n=>e.jsx("button",{type:"button","aria-pressed":n===o,onClick:()=>h(n),children:n==="all"?"All":k[n]},n))}),p.length===0&&e.jsx("p",{className:"about-none",children:"Nothing matches."}),e.jsx("ol",{children:p.slice(0,a).map(n=>e.jsxs("li",{children:[e.jsxs("h3",{children:[n.version,n.version===g&&e.jsx("span",{children:"You have this one"}),e.jsx("time",{dateTime:n.to,children:n.from===n.to?u(n.to):`${u(n.from)} to ${u(n.to)}`})]}),e.jsx("ul",{children:n.changes.map(({kind:d,text:A},f)=>{var b;return e.jsxs("li",{"data-kind":d,children:[e.jsx("small",{children:d&&d!==((b=n.changes[f-1])==null?void 0:b.kind)&&k[d]}),e.jsx(O,{children:A})]},f)})})]},n.version))}),p.length>a&&e.jsxs("button",{type:"button",className:"about-more",onClick:()=>r(a+10),children:["Show older versions",e.jsxs("span",{children:[p.length-a," more"]})]})]})}function X({laravel:o}){const[t,i]=l.useState();l.useEffect(C,[]),l.useEffect(()=>{fetch("/build/release.txt").then(h=>h.ok?h.text():"").then(h=>{/^[0-9a-f]{40}$/.test(h.trim())&&i(h.trim())}).catch(()=>{})},[]);const s=w.find(h=>h.version===g)??w[0],a=B(),r=l.useSyncExternalStore(W,P,()=>""),c=Intl.DateTimeFormat().resolvedOptions().timeZone,p=async()=>{try{await navigator.clipboard.writeText([`Wallet App ${g}${t?` (${t.slice(0,8)})`:""}`,a,`Window ${r}`,c].join(`
`)),v.success("App info copied")}catch{v.error("It could not be copied","Your browser does not allow it.")}};return e.jsxs(E,{breadcrumbs:F,children:[e.jsx(T,{title:"About"}),e.jsxs("div",{className:"about",children:[e.jsxs("header",{className:"about-card about-top",children:[e.jsx("i",{"aria-hidden":"true",children:e.jsx(j,{})}),e.jsxs("div",{children:[e.jsx("h1",{children:"Wallet App"}),e.jsxs("p",{children:["Version ",g,", ",u(s.to)]})]}),e.jsx("button",{type:"button",onClick:()=>window.dispatchEvent(new CustomEvent("wallet-open-help")),children:"Get help"})]}),e.jsx(_,{}),e.jsxs("div",{className:"about-side",children:[e.jsxs("section",{className:"about-card",children:[e.jsx("h2",{children:"About this app"}),e.jsx("p",{children:"Wallet App shows where your money is and where it goes. You write it down or import it from a file. It is not connected to your bank and cannot move money."}),e.jsx("ul",{className:"about-parts",children:N.map(({name:h,href:n,text:d})=>e.jsxs("li",{children:[e.jsx(y,{href:n,children:h})," ",d]},h))})]}),e.jsxs("section",{className:"about-card",children:[e.jsxs("h2",{children:["App info",e.jsxs("button",{type:"button",onClick:p,children:[e.jsx(R,{"aria-hidden":"true"}),"Copy"]})]}),e.jsxs("dl",{children:[e.jsxs("div",{children:[e.jsx("dt",{children:"Version"}),e.jsx("dd",{children:g})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Updated"}),e.jsx("dd",{children:u(s.to)})]}),t&&e.jsxs("div",{children:[e.jsx("dt",{children:"Build"}),e.jsx("dd",{children:e.jsx("a",{href:`${x}/commit/${t}`,target:"_blank",rel:"noreferrer",children:t.slice(0,8)})})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Started"}),e.jsx("dd",{children:u(w[w.length-1].from)})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Browser"}),e.jsx("dd",{children:a})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Window"}),e.jsx("dd",{children:r})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Time zone"}),e.jsx("dd",{children:c})]})]}),e.jsx("p",{children:"Copy this into your message when something goes wrong."})]}),e.jsxs("section",{className:"about-card",children:[e.jsx("h2",{children:"Your data"}),e.jsx("p",{children:"Other users cannot see your records. Only an event in Split can be seen by others, when you make a link for it."}),e.jsx("p",{children:e.jsx(y,{href:"/settings/profile",children:"Download or delete your data"})})]}),e.jsxs("section",{className:"about-card",children:[e.jsx("h2",{children:"Made with"}),e.jsxs("dl",{children:[e.jsxs("div",{children:[e.jsx("dt",{children:"Server"}),e.jsxs("dd",{children:["Laravel ",o]})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Pages"}),e.jsxs("dd",{children:["React ",l.version]})]}),e.jsxs("div",{children:[e.jsx("dt",{children:"Code"}),e.jsx("dd",{children:e.jsxs("a",{href:x,target:"_blank",rel:"noreferrer",children:["GitHub",e.jsx(D,{"aria-hidden":"true"})]})})]})]})]})]})]})]})}export{X as default};
