# Records Guide

Version 0.126.0 · 2027-01-02 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Page: `/wallet/records` (সব income, expense ও transfer)।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/wallets/Records/`

| কী বদলাতে চান | File |
|---|---|
| পুরো page-এর গঠন, delete, mobile filter drawer | `Index.tsx` |
| Title, তারিখ, Export ও Add button | `components/UI/PageHeader.tsx` |
| Export menu, column বাছাই, export history | `components/UI/ExportMenu.tsx` |
| Completed / All statuses যোগফল | `components/Stats/RecordTotals.tsx` |
| বাম পাশের filter | `components/Filters/SearchAndFilters.tsx` |
| "My filter" (Analytics-এর সাথে একই) | `components/Filters/SavedFilters.tsx` |
| মুছে ফেলা transaction: ফেরত আনা, একেবারে মোছা | `Deleted.tsx`, `app/Http/Controllers/Wallet/DeletedRecordController.php` |
| প্রতি মাসে ফিরে আসা transaction | [RECURRING_README.md](RECURRING_README.md) |
| Import page, category rules | [IMPORT_README.md](IMPORT_README.md) |
| Filter-এর menu (Budget form-ও এটা ব্যবহার করে) | `components/UI/multi-select.tsx` |
| দিন অনুযায়ী ভাগ | `components/Records/RecordsList.tsx` |
| একটা transaction-এর row | `components/Records/RecordCard.tsx` |
| List-এর উপরের select bar: status, category, export, delete | `components/Bulk/BulkActionToolbar.tsx` |
| List density menu | `components/UI/DensityMenu.tsx` |
| Transaction-এর details | `components/Modals/ShowModal.tsx` |
| Add ও edit form-এর field, নিয়ম, balance preview | `components/Form/RecordForm.tsx` |
| Amount box-এর calculator | `components/Form/Calculator.tsx`, হিসাব `components/Form/calculate.ts` |
| Form-এর popup, template বাছাই | `components/Modals/TransactionDialog.tsx`, `CreateModal.tsx`, `EditModal.tsx` |
| Form-এর menu (অন্য wallet form-ও ব্যবহার করে) | `components/Form/TransactionSelect.tsx`। Menu browser-এর popover, তাই dialog-এর ভেতরে কাটা পড়ে না; জায়গা ও মাপ ঠিক করে `place()` |
| Form-এর style | `components/Modals/transaction-modal.css` |
| Filter ও URL-এর যোগাযোগ | `resources/js/hooks/useFilters.ts` |
| Select করা ও একসাথে save | `resources/js/hooks/useRecords.ts` |
| Page নম্বর | `resources/js/components/ui/pagination.tsx` |
| Style | `resources/css/records.css` (রং ও panel: `dashboard.css`) |
| Page-এর data, bulk কাজ, export | `app/Http/Controllers/Wallet/RecordsController.php` |
| Filter-এর নিয়ম, যোগফল, account balance | `app/Services/RecordService.php` |
| CSV ও PDF বানানো | `app/Services/RecordExportService.php` |

## হিসাব কীভাবে হয়

- **যোগফল**: filter-এর সাথে মেলা সব record ধরে, সব page মিলিয়ে। শুধু সামনের page-এর না।
- **Completed**: এগুলোই account balance-এ ধরা হয়। **All statuses**-এ pending ও cancelled-ও থাকে। উপরে ডানে **Net**, নিচের এক bar-এ সবুজ income আর লাল expense, কোনটা কত বড় তা দেখা যায়।
- **দিনের যোগফল**: পুরো দিনের completed record, দিনটা দুই page-এ ভাগ হলেও। দিনের checkbox কিন্তু শুধু এই page-এর গুলো select করে।
- Transfer income বা expense কোনোটাতেই ধরা হয় না।
- **Form-এর balance preview**: `RecordForm.tsx`-এর `effects()` হিসাব করে, `RecordService::updateAccountBalances()`-এর একই নিয়মে। একটা বদলালে অন্যটাও বদলান।

## মনে রাখবেন

- **Note থেকে category**: নতুন transaction-এ note বা type বদলালে `RecordForm.tsx` category rule খোঁজে। নিজে category বাছলে, template থেকে এলে বা edit করলে rule আর কিছু বদলায় না।
- List, যোগফল আর export একই `RecordService::filteredQuery()` থেকে আসে। নতুন filter দিলে সেখানে, `RecordService::FILTERS`-এ আর `useFilters.ts`-এ দিন। তাহলে তিন জায়গাতেই কাজ করবে।
- Filter সবসময় URL থেকে আসে। শেষবারের filter `records_filters` নামে browser-এ থাকে, আর sidebar-এর Records link সেটা ব্যবহার করে।
- Filter বদলালে শুধু `RECORD_PROPS`-এর data আসে। Filter-এর উপর নির্ভর করে এমন নতুন data হলে তার নাম সেখানে দিন।
- Category আর subcategory একসাথে বাছলে যেকোনো একটার সাথে মিললেই দেখায়।
- Calculator খোলা থাকলে keyboard-এর সব key calculator-এ যায়, focus যেখানেই থাকুক। Enter = Insert, Esc শুধু calculator বন্ধ করে।
- Density `records_density` নামে browser-এ থাকে। Row-এর মাপ `records.css`-এ `--row-pad`, `--row-gap`, `--row-icon` দিয়ে ঠিক হয়।
- শুধু select করা record export করতে `record_ids` যায়, অন্য filter যায় না।
- Export-এর file server-এ রাখা হয় না। History-র "Export again" একই filter দিয়ে নতুন করে বানায়।
- Export-এর column-এর নাম `ExportMenu.tsx` আর `RecordExportService.php` দুই জায়গায় এক হতে হবে।
- Completed record delete করলে বা pending করলে account balance আগের মতো হয়ে যায়।
- Delete-এর পরের message-এ **Undo** আছে (`useRecords.ts`, `reportResult()`)। এটা `POST /wallet/records/deleted/restore`-এ `record_ids` পাঠায়।
- Delete করা transaction "Recently deleted"-এ থাকে। Restore করলে tag আর balance দুটোই ফেরে (`RecordService::restoreRecord()`)। নিজে থেকে কখনো মোছে না।
- Amount ও fee সর্বোচ্চ 9,999,999,999, আর তারিখ ১৯৭০ থেকে ২১০০-এর মধ্যে হতে হবে।

## Bill-এর ছবি

- প্রতিটা record আর Split-এর প্রতিটা খরচে একটা করে ছবি রাখা যায় (`receipt_path` column)। Form-এ `resources/js/components/Receipt.tsx`, server-এ `app/Services/ReceiptService.php`।
- পাঠানোর আগে browser ছবিটা ছোট করে নেয় (`resources/js/lib/shrink-image.ts`), এতে ছবি তোলার জায়গার তথ্যও বাদ যায়। JPG, PNG বা WebP, সর্বোচ্চ ৪ MB।
- ছবি থাকে `storage/app/private/receipts/{user id}`-এ। সরাসরি link-এ খোলে না, controller আগে দেখে নেয় কার ছবি।
- Record মুছলে ছবি থাকে, যাতে restore করা যায়। Recently deleted থেকেও মুছলে ছবি চলে যায়। "Add again" বা "Add a copy"-তে ছবি যায় না।
- Database cascade দিয়ে কিছু মুছলে model event চলে না। এমন নতুন কিছু বানালে আগে `receipt_path`গুলো নিয়ে `ReceiptService::delete()` ডাকতে হবে।
- ছবিসহ form সবসময় POST-এ যায় (`_method: put`), কারণ PHP PUT-এ file পড়ে না।
