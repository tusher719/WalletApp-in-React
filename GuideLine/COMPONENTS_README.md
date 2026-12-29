# Common components Guide

সব page-এ একই রকম দেখানোর জন্য এগুলো ব্যবহার করুন, নতুন করে বানাবেন না। Style: `resources/css/components.css`।

| কাজ | Component | উদাহরণ |
|---|---|---|
| কতটা হয়েছে বা খরচ হয়েছে | `components/ui/progress.tsx` | `<ProgressBar value={75} label="Food budget used" tone="warn" />` |
| কতক্ষণ লাগবে জানা নেই | একই, `value` ছাড়া | `<ProgressBar label="Reading the rows" />` |
| ২ থেকে ৪টা choice-এর একটা | `components/ui/segmented.tsx` (Mantine) | `<Segmented label="Compare by" value={…} onChange={…} options={…} />` |
| ছোট label, যেমন +6% বা Pending | `components/ui/chip.tsx` | `<Chip tone="good">+6%</Chip>` |
| Load হওয়ার সময়ের আকৃতি | `components/ui/skeleton.tsx` | `<RowsSkeleton rows={5} />` |
| টাকার ঘর, লেখার সময় comma বসে | `components/AmountInput.tsx` (react-number-format) | `<AmountInput value={data.amount} onChange={(value) => setData('amount', value)} />` |
| Message | `utils/toast.tsx` (Mantine) | `notify.success('Saved')`, `notify.undo('Deleted', restore)` |
| Table | class `ui-table`, header-এ `ui-sort` | `Tasks/TaskTable.tsx` |

## মনে রাখবেন

- **Button ও field-এর উচ্চতা** দুটোই: form ও page-এর উপরে `var(--control)` (40px), card, table ও icon button-এ `var(--control-small)` (36px)। নিজে px লিখবেন না। Login ও registration page-এর field ইচ্ছা করেই বড়।
- **Skeleton** ২৫০ms পরে আসে (`hooks/use-slow.ts`), যাতে দ্রুত load হলে ঝলক না দেয়। নতুন card-এর page হলে address-টা `components/page-body.tsx`-এর `CARDS`-এ দিন।
- **AmountInput** form-এ comma ছাড়া সংখ্যা দেয় (`12500`), তাই server-এ কিছু বদলাতে হয় না। Minus লাগলে `negative` দিন।
- **Undo** শুধু তখনই দিন যখন সত্যিই ফেরানো যায়।
- **রঙের মানে**: good সবুজ, warn হলুদ, bad লাল।
- Appearance-এ animation "reduced" হলে বা device-এ motion বন্ধ থাকলে animation চলে না। নতুন animation দিলে এটাও দেখুন।
