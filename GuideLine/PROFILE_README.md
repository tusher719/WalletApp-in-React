# Profile & Settings Guide

Version 0.95.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Settings-এর তিনটা page (Profile, Security, Appearance) আর উপরের profile header। Appearance-এর option গুলোর কাজ: [APPEARANCE_README.md](APPEARANCE_README.md)

## কোন কাজের জন্য কোন file

| কী বদলাতে চান | File |
|---|---|
| Page, নাম ও email-এর form | `resources/js/pages/settings/profile.tsx` |
| Cover, photo, নাম ও সংখ্যাগুলো | `resources/js/layouts/settings/ProfileHero.tsx` |
| আঁকা cover গুলো (`COVERS`) | `resources/js/layouts/settings/Cover.tsx` |
| Cover বাছার dialog | `resources/js/layouts/settings/CoverDialog.tsx` |
| Header-এর সংখ্যা (`accountStats`) | `app/Http/Middleware/HandleInertiaRequests.php` |
| Photo card (drag করে ছাড়া যায়) | `resources/js/pages/settings/ProfilePhoto.tsx` |
| ছবি কাটা, ছোট করা, save ও remove | `resources/js/hooks/use-image-upload.tsx`, `components/ImageCropDialog.tsx` |
| Your year chart | `resources/js/pages/settings/ActivityChart.tsx`, হিসাব `app/Services/ProfileActivity.php` |
| Preferences card | `resources/js/pages/settings/PreferencesCard.tsx` |
| তারিখ ও সপ্তাহের নিয়ম | `resources/js/lib/preferences.ts` |
| Preference-এর default ও অনুমোদিত মান | `app/Models/User.php` |
| Data download | `app/Http/Controllers/Settings/DataDownloadController.php` |
| Signed-in devices | `resources/js/pages/settings/DevicesCard.tsx`, `app/Http/Controllers/Settings/DeviceController.php` |
| Security page, strength-এর নিয়ম (`checks`) | `resources/js/pages/settings/password.tsx` |
| Delete account | `resources/js/components/delete-user.tsx` |
| Settings-এর tab | `resources/js/layouts/settings/layout.tsx` |
| Style | `resources/css/settings.css` |
| Photo ও cover save, দেখানো, মোছা | `app/Http/Controllers/Settings/ProfileImageController.php` |
| সব page-এ photo-র link পাঠানো (`auth.user.avatar`) | `app/Http/Middleware/HandleInertiaRequests.php` |
| Sidebar ও top bar-এর ছবি | `resources/js/components/user-info.tsx` |

## Design

- Cover-এর রং `--primary` থেকে আসে, তাই accent color বদলালে সেটাও বদলায়। Line গুলো `Cover.tsx`-এ হিসাব করে আঁকা, কোনো ছবি নয়। নতুন cover যোগ করলে `COVERS`-এ আর `User::COVERS`-এ একই নাম দিন।
- Appearance-এর option গুলো drawer-এর সাথে একই component। এই page-এ card বানানো হয় শুধু `settings.css`-এর `.settings-look` দিয়ে।
- Password-এ server শুধু ৮ character চায়। Checklist-এর বাকিগুলো পরামর্শ।

## Photo ও cover-এর নিয়ম

- ছবি বাছলে আগে crop dialog খোলে (`react-easy-crop`)। Browser বাছা অংশটুকু ছোট JPG বানিয়ে পাঠায়: photo 512×512, cover সর্বোচ্চ 1600×400।
- Server শুধু JPG, PNG ও WebP নেয়, সর্বোচ্চ 2 MB। SVG নেওয়া হয় না, কারণ তাতে script থাকতে পারে।
- File থাকে `storage/app/private/profile-photos` ও `profile-covers`-এ, নাম `users.photo_path` ও `cover_path`-এ। তাই `php artisan storage:link` লাগে না।
- `/settings/profile/image/{photo|cover}` শুধু login করা user-এর নিজের ছবি দেখায়।
- নতুন ছবি দিলে, remove করলে বা account delete করলে পুরোনো file মুছে যায়। আঁকা cover বাছলে নিজের ছবিটা থেকে যায়, পরে আবার বাছা যায়।

## Preferences

- থাকে `users.preferences` (JSON)-এ। কিছু না বাছলে `User::DEFAULT_PREFERENCES` চলে।
- **তারিখ দেখাতে সব সময় `formatDate()` বা `formatRange()` ব্যবহার করুন**, `dayjs().format('D MMM YYYY')` নয়। নইলে user-এর বাছা format মানা হবে না।
- Calendar-এ দিন `firstDayOfWeek={preferences().week_start}`। PHP-তে `User::weekStart()`।
- সপ্তাহের শুরু বদলালে weekly budget-এর চলতি সপ্তাহও সাথে সাথে বদলায়।
- Default account বন্ধ বা delete হলে form আগের মতো শেষ ব্যবহার করা account ধরে।

## Your year

- Record যেদিন যোগ করা হয়েছে (`created_at`) সেই দিন গোনা হয়, record-এর নিজের তারিখ নয়। Delete করা record বাদ।
- আজ এখনো কিছু না লিখলে streak ভাঙে না, গতকাল পর্যন্ত ধরা হয়।

## Data download

- CSV গুলো পড়ার জন্য, `backup.json`-এ সব column। Password, token আর delete করা record থাকে না। Record-এ লাগানো receipt-এর ছবিও ZIP-এ থাকে না।
- নতুন table যোগ করলে `backup()`-এ যোগ করুন, নইলে backup অসম্পূর্ণ থাকবে।
- `=` বা `+` দিয়ে শুরু লেখার আগে `'` বসে, যাতে Excel সেটা formula হিসেবে না চালায়।
- Backup থেকে ফেরত আনার (restore) ব্যবস্থা এখনো নেই।

## Signed-in devices

- `sessions` table থেকে আসে, তাই `SESSION_DRIVER=database` লাগে। অন্য driver-এ card দেখা যায় না।
- Session id browser-এ পাঠানো হয় না, তার বদলে একটা hash যায়।
- একটা device sign out করলেও সব device-এর "Remember me" বাতিল হয়, কারণ সবার token একটাই। বাকি device গুলো session শেষ না হওয়া পর্যন্ত login থাকে।
