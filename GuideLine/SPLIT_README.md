# Split Guide

Version 1.0.0 · 2027-01-02 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallet/split`। বন্ধুদের সাথে মিলে খরচ (tour, খাওয়া, birthday) ভাগ করার হিসাব: কে কত দিয়েছে, কে কাকে কত দেবে।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Split/`

| কী বদলাতে চান | File |
|---|---|
| List page, search, তিনটা যোগফল, event-এর card | `Index.tsx` |
| Details page | `Show.tsx` |
| খরচের list, দিন ধরে ভাগ করা। ক্লিক করলে কী কী কেনা হয়েছে আর কার ভাগে কত | `Expenses.tsx` |
| Settle up: কে পাবে, কে কে দেবে, কত দেওয়া হয়েছে | `SettleUp.tsx` |
| মানুষদের avatar, আর তার tooltip-এ কার কত | `People.tsx` |
| Event-এর form | `EventForm.tsx` |
| বন্ধুদের নাম লেখার box, আগের event-এর বন্ধুদের suggestion | `FriendsInput.tsx` |
| খরচের form, ভাগ করার তিন নিয়ম | `ExpenseForm.tsx` |
| "Next"-এর পরের item list: Item, Qty, Unit, Rate, Amount, আর Other costs | `ItemList.tsx` |
| "Paid" করার form | `PayForm.tsx` |
| Loans-এ পাঠানোর form (একজন বা সবাই) | `LoanForm.tsx` |
| Records-এ নিজের ভাগ যোগ করার form | `RecordForm.tsx` |
| Guest page (login ছাড়া) | `Guest.tsx`, `SplitGuestController.php`, address `/s/{token}` |
| Share-এর ভেতরে link চালু, বন্ধ, খরচ পাঠানোর অনুমতি | `GuestLink.tsx` |
| Guest-এর পাঠানো খরচ approve, বদলে approve, reject | `Suggestions.tsx` |
| Share করার লেখা | `ShareDialog.tsx`, লেখাটা বানায় `split.tsx`-এর `eventSections()` আর `eventText()`। মাফ করা টাকা এতে লেখা থাকে না |
| একজনের পুরো হিসাব, পাশে খোলে (Full details) | `Details.tsx` |
| Friends page, আর একজন বন্ধুর profile ও history | `Friends.tsx`, `Friend.tsx` |
| বন্ধুর form, আর তার ছবি বেছে নেওয়া | `FriendForm.tsx`, `PictureField.tsx`, `PictureForm.tsx`, ছবি আঁকে `pictures.ts` |
| বন্ধুদের হিসাব আর save-এর নিয়ম | `SplitFriendService.php`, `SplitFriendController.php` |
| Style | `resources/css/split.css` (সাথে `goals.css`, `budgets.css`, `account.css`) |
| সব হিসাব | `app/Services/SplitService.php` |
| Save-এর নিয়ম | `app/Http/Controllers/Wallet/SplitController.php` |
| Test | `tests/Feature/SplitTest.php`, `tests/Feature/SplitFriendTest.php` |
| Table | `split_events`, `split_members`, `split_expenses`, `split_shares`, `split_items`, `split_payments`, `split_suggestions`, `split_friends` |

## হিসাব

- **Balance = দিয়েছে − নিজের ভাগ + শোধ করেছে − শোধ পেয়েছে।** শূন্যের বেশি হলে সে পাবে, কম হলে দেবে।
- **Settle up**: যে সবচেয়ে বেশি দেবে, সে আগে দেয় যে সবচেয়ে বেশি পাবে তাকে। তাই payment সবসময় মানুষের সংখ্যার চেয়ে কম।
- সব হিসাব পয়সায় হয়। সমান ভাগে পয়সা না মিললে বাকিটা প্রথম জনদের কাছে যায়। এই হিসাব দুই জায়গায় আছে: `SplitService::divideEqually()` আর `split.tsx`-এর `divideEqually()`। একটা বদলালে অন্যটাও বদলাবেন।
- Percent-এর ভাগ Goals-এর হিসাবই ব্যবহার করে (`GoalService::divide()`)।
- বাকির চেয়ে বেশি শোধ করা যায় না। কম দিলে বাকিটা open থাকে, অথবা **Forgive the other** দিয়ে মাফ করা যায় (৪৮৫-এর জায়গায় ৪৫০ দিলে ৩৫ মাফ)। Amount 0 দিলে পুরোটাই মাফ হয়।
- মাফ করা টাকা একই payment-এর `split_payments.waived`-এ থাকে, তাই payment মুছলে দুটোই ফিরে আসে।

## Item list

- List দেওয়া বাধ্যতামূলক না। শুধু Amount লিখেও খরচ যোগ করা যায়।
- Amount খালি রাখলে মোট টাকা list থেকে আসে। Amount লেখা থাকলে list-এর যোগফল তার সমান হতে হবে, না হলে save হয় না (server-ও দেখে)।
- Qty আর Rate দিলে Amount হয়, Qty আর Amount দিলে Rate হয়। হিসাবে সবসময় **Amount**-টাই ধরা হয়, কারণ Rate দুই ঘর পর্যন্ত round হয়।
- Travel, tips-এর মতো খরচও `split_items`-এ থাকে, `is_cost` = 1 দিয়ে। এদের Qty, Unit, Rate নেই।
- Save করলে আগের list মুছে নতুনটা বসে। এক খরচে সর্বোচ্চ ২০০ লাইন।
- সব item সবার মধ্যে একই নিয়মে ভাগ হয়। Travel-এর টাকা অন্য কেউ দিলে সেটা আলাদা খরচ হিসেবে যোগ করবেন।

## Records-এর সাথে সম্পর্ক

- Split-এর কোনো খরচ বা payment account-এর balance বদলায় না।
- সবাই সমান হলে **Add to Records** আসে। শুধু নিজের ভাগটা একটা expense হয়, কারণ তখন পকেট থেকে ঠিক ওইটুকুই গেছে। আপনি কাউকে মাফ করলে সেটা যোগ হয়, কেউ আপনাকে মাফ করলে বাদ যায় (`my_cost`)।
- একবারই যোগ হয়। পরে ভাগ বদলালে **Update the record** ওই record-এর amount ঠিক করে।
- Record মুছলে আবার যোগ করা যায়। Event মুছলে record থেকে যায়।
- শুধু active BDT account আর expense category ব্যবহার করা যায়।

## Guest page

- **Share → Link → Make a link** দিলে event-এর একটা link তৈরি হয় (`split_events.guest_token`)। Link যার কাছে আছে, সে login ছাড়াই দেখতে পারে। তাই link-টা শুধু বন্ধুদের দিন।
- Guest কিছু বদলাতে পারে না। Event-এর note, Loans-এর নাম, Records আর মাফ করা টাকা তাকে পাঠানোই হয় না। নতুন কিছু দেখাতে চাইলে `SplitGuestController::show()`-এ যোগ করতে হবে।
- **Friends can send expenses** চালু করলে guest খরচ পাঠাতে পারে। সেটা `split_suggestions`-এ থাকে, approve না করা পর্যন্ত কোনো হিসাবে আসে না।
- Guest নিজের নাম নিজে বেছে নেয়, এটা যাচাই হয় না। তাই approve করার আগে মিলিয়ে নেবেন।
- খরচের সাথে bill-এর ছবিও পাঠানো যায়। Link যার কাছে আছে, সে ওই event-এর সব ছবি দেখতে পারে।
- একসাথে সর্বোচ্চ ৫০টা অপেক্ষায় থাকতে পারে, আর এক মিনিটে ১০টার বেশি পাঠানো যায় না।
- Link বন্ধ করলে পুরোনোটা আর কখনো কাজ করে না। আবার চালু করলে নতুন link হয়।

## Loans-এর সাথে সম্পর্ক

- যে পরে দেবে, তার বাকি **Move to Loans** দিয়ে Loans-এ পাঠানো যায়। শুধু "You"-এর সাথে যে বাকি, সেটা। দুই বন্ধুর নিজেদের বাকি যায় না।
- পাঠালে Split-এ `split_payments`-এর একটা row হয় (`loan_entry_id` সহ), আর Loans-এ একটা entry। তাই Split-এ শোধ, Loans-এ বাকি: টাকা দুবার গোনা হয় না।
- একই নামের মানুষ Loans-এ থাকলে সে আগে থেকেই select করা থাকে। না থাকলে নতুন মানুষ হয়। Inactive থাকলে Active হয়ে যায়।
- ফেরত দিলে সেটা Loans-এ লিখবেন, Split-এ না।
- Split থেকে ফেরানো, Loans-এর entry মোছা, বা মানুষটাকে মোছা: তিনটাতেই Split-এ আবার বাকি দেখায়। ফেরালে নতুন বানানো মানুষটা Loans-এ থেকে যায়।
- কিছু টাকা ফেরত এসে গেলে আর ফেরানো যায় না, আগে ওই entry মুছতে হয় (`SplitService::takeBack()`)। পুরো মানুষটাকে মুছলে এই বাধা নেই।
- Loans-এ এই entry-র amount আর type বদলানো যায় না। Event মুছলে entry থেকে যায়, তখন বদলানো যায়।
- Account-এর balance বদলায় না।

## মনে রাখবেন

- বন্ধুদের account লাগে না। একই নামের মানুষ সব event-এ একজনই বন্ধু (`split_friends`), তাই নাম বদলালে সব event-এ বদলায়।
- Guest শুধু আঁকা ছবি দেখে। Upload করা ছবি, phone, email আর note তাকে পাঠানো হয় না।
- এক event-এ একই নাম দুবার দেওয়া যায় না।
- "You" শুরুতেই থাকে, কিন্তু বাদ দেওয়া যায় (অন্যদের হিসাব শুধু রাখার জন্য)। Box-এ ক্লিক করলে dropdown থেকে আবার আনা যায়। You না থাকলে অন্তত দুজন লাগে।
- যে বন্ধু কোনো খরচ বা payment-এ আছে, তাকে বাদ দেওয়া যায় না।

## Bill-এর ছবি

প্রতিটা খরচে একটা ছবি রাখা যায়। Guest-এর পাঠানো ছবি approve করলে খরচের সাথে চলে যায়, reject করলে মুছে যায়। নিয়মগুলো `RECORDS_README.md`-এর "Bill-এর ছবি" অংশে।
