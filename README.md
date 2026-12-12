# بورتفوليو بدور محمد

موقع static (HTML + CSS + Vanilla JS) من غير build step. 14 صفحة بنفس أسماء الملفات القديمة.

## التشغيل محليًا
افتح `index.html` مباشرة، أو شغّل سيرفر بسيط:
```bash
npx serve .
```

## الملفات
- `style.css` — كل التصميم (الألوان الأصلية في أول الملف).
- `fonts.css` + `assets/fonts/` — الخطوط local (Alexandria, Cairo, Poppins — SIL OFL).
- `script.js` — الوظائف الأساسية (الثيم، المنيو، الـ lightbox، الفورم، النجوم…) وبتشتغل من غير GSAP.
- `motion.js` — الحركة (GSAP + ScrollTrigger + Lenis من `assets/vendor/`).
- `assets/brand/` — لوجو باء للدارك، favicon، صورة المشاركة (OG).
- كل صورة JPG ليها نسخة `.webp` جنبها، والأصل متلمسش.

## النشر على Vercel
1. ارفع الفولدر ده على GitHub repo.
2. في Vercel: Add New → Project → اختار الـ repo.
3. Framework Preset: **Other**، من غير Build Command، و Output Directory: `.` (الـ root).
4. بعد ما تاخد الدومين، حط اللينك الكامل في `og:image` لو حابب الصورة تظهر في كل التطبيقات.
