# Appearance Guide

Version 0.83.0 · 2026-12-23 · সব পরিবর্তনের তালিকা: [CHANGELOG.md](../CHANGELOG.md)

Theme, রং, layout ও লেখার আকারের setting। উপরের bar-এর slider icon থেকে drawer খোলে, আর Settings > Appearance page-এও একই option আছে।

## কোন কাজের জন্য কোন file

| কী বদলাতে চান | File |
|---|---|
| Option যোগ বা বাদ, তার চেহারা | `resources/js/components/AppearanceOptions.tsx` |
| Setting save ও কাজে লাগানো, রঙের তালিকা, default | `resources/js/hooks/use-appearance.tsx` |
| Drawer | `resources/js/components/ThemeCustomizerDrawer.tsx` |
| Settings page | `resources/js/pages/settings/appearance.tsx` |
| Style | `resources/css/appearance.css` |

Drawer আর Settings page দুটোই `AppearanceOptions` ব্যবহার করে, তাই এক জায়গায় বদলালেই হয়।

Drawer শুধু X বা Done চাপলে বন্ধ হয়। খোলা থাকলে পিছনের page হালকা অন্ধকার হয় ও click কাজ করে না। Drawer-এর header-এর উচ্চতা app-এর header-এর সমান (`appearance.css`-এর `.look-drawer-header`), একটা বদলালে অন্যটাও বদলাবেন।

## Option গুলো কী করে

| Option | কী বদলায় |
|---|---|
| Theme | `<html>`-এ `dark` class |
| Accent color | `--primary` ও `--primary-foreground` (হালকা রঙে লেখা কালো হয়) |
| Navigation | Sidebar বা top bar layout |
| Keep the top bar visible | `data-sticky-header` |
| Text size | `<html>`-এর font size: 15, 16 বা 18px |
| Spacing | `data-density`। Compact-এ `--spacing` ও dashboard-এর ফাঁক কমে |
| Page width | `data-page-width`। Centered-এ page সর্বোচ্চ 1320px। 1600px বা বড় screen-এ option টা দেখায় |
| Corners | `--radius` ও `data-radius` |
| Animation | `anim-smooth`, `anim-fast` বা `reduce-motion` class |

সব setting browser-এর localStorage-এ থাকে, account-এ নয়। তাই অন্য device-এ আবার বাছতে হবে।

## নতুন option যোগ করার নিয়ম

1. `use-appearance.tsx`-এ `AppearanceSettings`, `DEFAULTS` ও `STORAGE_KEYS`-এ নাম দিন।
2. `apply()`-এ লিখুন option টা page-এ কী বদলাবে।
3. `AppearanceOptions.tsx`-এ `<Choices />` দিয়ে দেখান।
4. কাজ করে কি না browser-এ দেখুন। **যে option কিছু বদলায় না, সেটা রাখবেন না।**

## রং ব্যবহারের নিয়ম

- Main button: `bg-primary text-primary-foreground`। সরাসরি `bg-emerald-600` লিখবেন না, তাহলে accent color কাজ করবে না।
- Income, active, completed: সবুজ (`emerald`) থাকবে, কারণ এই রঙের আলাদা মানে আছে।
- মাপ `rem`-এ দিন, `px`-এ নয়। নইলে Text size কাজ করবে না।

## Panel-এর চেহারার নিয়ম

- Drawer-এ প্রতি section-এর মাঝে এক প্রান্ত থেকে অন্য প্রান্ত পর্যন্ত একটা line থাকে। নতুন section `.look`-এর ভিতরে দিলে line নিজে থেকেই আসে।
- প্রতিটা option-এর ছবি `.look-preview` frame-এ: একই উচ্চতা (`--look-height`), একই border আর `--radius`। নাম থাকে frame-এর নিচে।
- ছবি ছাড়া option হলে `Segmented` ব্যবহার করুন, যেমন Animation।
- Gradient ব্যবহার করবেন না। শুধু রং বাছার picker আর skeleton-এর আলোয় আছে।

## Home page

`resources/js/pages/welcome.tsx` login page-এর মতো সবসময় light, আর একই রং ব্যবহার করে: সবুজ `#08744e`, hover `#065d40`, লেখা `#17251f`, icon-এর পেছনে `#e5f4ed`। Font app-এর নিজের, আলাদা font যোগ করবেন না। Card-এ border নেই, শুধু হালকা shadow।

## Card-এর border-এর নিয়ম

- Card বা list-এর চারপাশে border দেবেন না। লিখুন `border: 1px solid transparent; box-shadow: var(--card-shadow);`।
- `--card-shadow` থাকে `app.css`-এ: light mode-এ হালকা ছায়া, dark mode-এ কিছু না।
- ভিতরের ভাগ করার line (`border-top`, `border-left`) থাকবে।
- Input, button, বাছার option, menu ও popup-এর border থাকবে।

## জানা সমস্যা

- কিছু link, ছোট icon, transaction form ও calendar-এ সবুজ এখনো সরাসরি লেখা আছে, তাই সেগুলো accent color মানে না।
