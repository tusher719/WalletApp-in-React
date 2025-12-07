# 🤖 AI Update Guide - Quick Reference

## 📋 যখন AI কে update করতে বলবেন, তখন কোন files দিতে হবে

---

## 🎯 Budget Module Updates

### যদি **Filter/Sorting** change করতে হয়:
```
✅ দিতে হবে:
- BudgetService.php
- BudgetController.php (যদি controller logic change লাগে)

❌ লাগবে না:
- BudgetRepository.php
- BudgetBreakdownService.php
- Form Requests
- Policy
```

### যদি **Database Query** change করতে হয়:
```
✅ দিতে হবে:
- BudgetRepository.php
- Budget.php (Model - যদি relationship change লাগে)

❌ লাগবে না:
- BudgetService.php
- Controller
```

### যদি **Validation Rules** change করতে হয়:
```
✅ দিতে হবে:
- StoreBudgetRequest.php অথবা UpdateBudgetRequest.php

❌ লাগবে না:
- Controller
- Service
- Repository
```

### যদি **Breakdown Calculation** change করতে হয়:
```
✅ দিতে হবে:
- BudgetBreakdownService.php

❌ লাগবে না:
- BudgetService.php
- Controller
```

### যদি **Authorization Rules** change করতে হয়:
```
✅ দিতে হবে:
- BudgetPolicy.php

❌ লাগবে না:
- Controller
- Service
```

### যদি **নতুন Feature** add করতে হয়:
```
✅ দিতে হবে (depending on feature):
- BudgetController.php (যদি new endpoint লাগে)
- BudgetService.php (যদি new business logic লাগে)
- BudgetRepository.php (যদি new query লাগে)
- StoreBudgetRequest.php/UpdateBudgetRequest.php (যদি validation লাগে)

এবং বলুন: "Budget module এ XYZ feature add করতে চাই"
```

---

## 💰 Record Module Updates

### যদি **Filter/Sorting** change করতে হয়:
```
✅ দিতে হবে:
- RecordService.php

❌ লাগবে না:
- RecordRepository.php
- RecordExportService.php
- Controller
```

### যদি **Export Format** change করতে হয়:
```
✅ দিতে হবে:
- RecordExportService.php

❌ লাগবে না:
- RecordService.php
- RecordRepository.php
```

### যদি **Database Query** change করতে হয়:
```
✅ দিতে হবে:
- RecordRepository.php
- Record.php (Model - যদি relationship change লাগে)

❌ লাগবে না:
- RecordService.php
- RecordExportService.php
```

### যদি **Balance Calculation** change করতে হয়:
```
✅ দিতে হবে:
- RecordService.php (updateAccountBalances/revertAccountBalances methods)

❌ লাগবে না:
- RecordRepository.php
- Controller
```

### যদি **Validation Rules** change করতে হয়:
```
✅ দিতে হবে:
- StoreRecordRequest.php অথবা UpdateRecordRequest.php

❌ লাগবে না:
- Controller
- Service
```

### যদি **Authorization Rules** change করতে হয়:
```
✅ দিতে হবে:
- RecordPolicy.php

❌ লাগবে না:
- Controller
- Service
```

---

## 🎨 Frontend (React/TSX) Updates

### যদি **Component UI** change করতে হয়:
```
✅ দিতে হবে:
- Specific component file (e.g., BudgetHeader.tsx)

❌ পুরো Show.tsx লাগবে না যদি শুধু একটা component change করতে হয়
```

### যদি **New Component** বানাতে হয়:
```
✅ দিতে হবে:
- types.ts (interfaces দেখার জন্য)
- utils.ts (helper functions দেখার জন্য)

এবং বলুন: "Budget module এ XYZ component বানাতে চাই"
```

---

## 🔥 Common Update Scenarios

### Scenario 1: "নতুন filter add করতে চাই"
```
📤 দিতে হবে:
- RecordService.php (applyFilters method)
- RecordsController.php (index method - filter কে frontend এ pass করার জন্য)

💬 বলুন:
"Record module এ 'payment_status' filter add করতে চাই যেটা 'paid', 'unpaid', 'partial' হবে"
```

### Scenario 2: "Export format এ নতুন column add করতে চাই"
```
📤 দিতে হবে:
- RecordExportService.php

💬 বলুন:
"CSV/Excel/PDF export এ 'created_by' column add করতে চাই"
```

### Scenario 3: "Tooltip design change করতে চাই"
```
📤 দিতে হবে:
- EnhancedTooltip.tsx

💬 বলুন:
"Tooltip এর color scheme change করতে চাই - green থেকে blue"
```

### Scenario 4: "Validation rule add করতে চাই"
```
📤 দিতে হবে:
- StoreRecordRequest.php অথবা UpdateRecordRequest.php

💬 বলুন:
"Amount maximum 1000000 set করতে চাই"
```

### Scenario 5: "Database query optimize করতে চাই"
```
📤 দিতে হবে:
- RecordRepository.php (specific method)

💬 বলুন:
"getAllForUser method টা slow হচ্ছে, optimize করতে চাই"
```

---

## ⚡ Pro Tips for AI

### ✅ GOOD Examples:
```
❌ ভুল: "পুরো Budget module দিয়ে দাও"
✅ সঠিক: "BudgetService.php এর applyFilters method এ 'status' filter add করো"

❌ ভুল: "সব file update করে দাও"
✅ সঠিক: "RecordExportService.php এ exportPdf method এ summary section add করো"

❌ ভুল: "কিছু একটা ঠিক নাই"
✅ সঠিক: "EnhancedTooltip.tsx এ percentage calculation ভুল হচ্ছে, line 45-50 ঠিক করো"
```

### 📝 AI কে কী বলবেন:
```
1. Specific file name + method name
2. কী change করতে চান (clear description)
3. যদি example থাকে, সেটা দিন

Example:
"RecordService.php এর applyFilters method এ 'transaction_type' filter add করতে চাই।
এটা 'card', 'cash', 'online' এই তিনটা option থাকবে।"
```

---

## 📊 File Responsibility Matrix

| যদি এটা change করতে হয় | তাহলে এই file দিন |
|--------------------------|------------------|
| Filter logic | Service.php |
| Database query | Repository.php |
| Validation | Request.php |
| Authorization | Policy.php |
| Export format | ExportService.php |
| UI component | Component.tsx |
| Business logic | Service.php |
| Calculation | Service.php বা BreakdownService.php |

---

## 🎯 Quick Checklist

আপডেট করার আগে নিজেকে জিজ্ঞেস করুন:

- [ ] কোন module? (Budget/Record)
- [ ] কোন layer? (Controller/Service/Repository/Request/Policy/Component)
- [ ] কোন specific method/feature?
- [ ] শুধু এক file এ change? নাকি multiple files?

**Most cases এ 1-2 files হলেই হবে!** 🎉

---

## 📞 Emergency Contact

যদি কনফিউজ হন:
1. সব files একসাথে না দিয়ে শুধু বলুন কী করতে চান
2. AI নিজেই বলে দিবে কোন files লাগবে
3. তারপর সেই files দিন

**Remember: Less is more! শুধু যেটা লাগবে সেটা দিন।** 🚀
