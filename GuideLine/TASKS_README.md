# Task Lists ও Tasks Guide

Version 0.92.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Pages: `/tasklists` আর `/tasks`। প্রতিটা task একটা list-এর ভেতরে থাকে, তাই আগে list লাগে।

## কোন কাজের জন্য কোন file

Frontend folder: `resources/js/pages/Task & List/`

| কী বদলাতে চান | File |
|---|---|
| দুই page-এর common অংশ: বাম পাশের panel, checkbox, star, due date, delete-এর প্রশ্ন | `tasks.tsx` |
| Task Lists page | `Lists/Index.tsx` |
| List-এর card, details, form | `Lists/ListCard.tsx`, `ListDetails.tsx`, `ListForm.tsx` |
| Tasks page, search, filter, page বদলানো | `Tasks/Index.tsx` |
| Task-এর table, form | `Tasks/TaskTable.tsx`, `TaskForm.tsx` |
| Style | `resources/css/tasks.css` (সাথে `collection.css`) |
| Task-এর ক্রম আর overdue-র নিয়ম | `app/Models/Task.php`, `scopeInOrder()` ও `scopeOverdue()` |
| Save-এর নিয়ম | `TaskController.php`, `TaskListController.php`, `rules()` |

## মনে রাখবেন

- **ক্রম**: বাকি task আগে, তারপর star, priority (High, Medium, Low), তারপর যার due date আগে।
- Table-এর header-এ click করলে সেই অনুযায়ী সাজে (`?sort=due`, উল্টো হলে `?sort=-due`)। একই মানের task-গুলো উপরের ক্রমেই থাকে (`TaskController::sortBy()`)।
- **Overdue**: due date আজকের আগে আর task শেষ হয়নি। আজকের task overdue না।
- Due date server থেকে `YYYY-MM-DD` হিসেবে যায় (`TaskResource`)। পুরো সময়সহ পাঠালে UTC-র কারণে এক দিন আগের তারিখ দেখায়।
- Checkbox আর star `PATCH /tasks/{id}` ব্যবহার করে। এটা শুধু এই দুইটাই বদলায়। Form ব্যবহার করে `PUT`।
- List-এর icon আর রং database-এ নেই। নামের শব্দ দেখে ঠিক হয় (`tasks.tsx`, `STARTERS` ও `listLook()`)। শব্দ না মিললে সাধারণ icon আর id অনুযায়ী রং।
- চারটার কম list থাকলে নিচে "More ideas" দেখায় (`Lists/Index.tsx`, `FEW`)।
- List delete করলে তার সব task-ও delete হয়।
- Tasks page-এ একবারে ১০টা task (`TaskController::PER_PAGE`)। Filter address-এ থাকে, যেমন `/tasks?list=3&filter=overdue`।
- Database-এর `reminder_at` আর `task_tags` এখনো কোথাও ব্যবহার হয় না।
