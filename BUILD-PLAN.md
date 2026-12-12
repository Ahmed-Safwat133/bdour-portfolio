# BUILD-PLAN — Redesign بورتفوليو بدور محمد

> الحالة: **خطة بس، مستنية موافقة.** محدش لمس أي ملف في الموقع.
> النطاق: نطوّر الموقع الحالي بنفس صفحاته الـ 14 ونفس الـ routes، **مش** نعمل موقع جديد.
> الهدف في الآخر: repo على GitHub يتعمله deploy على Vercel كموقع static.

---

## 1. Existing Project Audit

- Static site: HTML5 + CSS3 + Vanilla JS، من غير framework ولا build step ولا `package.json` ولا Git.
- عربي RTL (`lang="ar" dir="rtl"`)، وفيه theme فاتح وغامق بيتحفظ في `localStorage` (`bdour-theme`).
- ملف CSS واحد (`style.css` حوالي 21 KB) وملف JS واحد (`script.js` حوالي 9 KB)، الاتنين مشتركين بين كل الصفحات.
- External: Google Fonts (Cairo + Poppins)، و Font Awesome 6.5.2 من cdnjs.
- كل الروابط الداخلية سليمة (اتفحصت بـ script).

**Bugs موجودة دلوقتي (هتتصلح في Phase 5):**
1. العداد بيعرض `8M+` بدل `8.4M+` بسبب `Math.round`.
2. `.hero-word` عليها حاجتين بيحركوا الـ `transform` في نفس الوقت (`data-depth` + mousemove تاني)، فبيتخانقوا.
3. الـ canvas بتاع النجوم وloop الـ parallax شغالين 60fps على طول حتى والماوس واقف.
4. الـ contrast ضعيف في الـ light theme: أبيض على `#ce8491` نسبته حوالي 2.6:1.
5. مفيش `loading="lazy"`، ومفيش OG tags ولا favicon، و10 صفحات samples مفيهاش meta description.
6. inline styles (`style="padding-top:9rem"`) متكررة في كل صفحة.

**ملاحظات على المحتوى (هتفضل زي ما هي، مش هغيّرها من غير إذنك):**
- `rafeeq.html` كاتبة "ارتفع إجمالي المشاهدات بنسبة **175%**"، و `rafeeq-sample-3.html` كاتبة "**179%**".
- كارت Brand اسمه "HVAC ❄️" بس الصورة لوجو "Elshazly Group – general constructions".
- كارت "Student Services" بس الصورة لوجو "Horus Family Agriculture".
- `rafeeq/cover.jpg` و `rafeeq-sample1/cover.jpg` و `rafeeq-sample1/1.jpg` نفس الصورة.
- `rafeeq-sample1/cover2.jpg` مش مستخدمة.

## 2. Current Website Architecture

```
index.html ─┬─ #hero #about #skills #projects #brands #services #contact
            ├─ maknoon.html ─────── maknoon-sample-1/2/3.html      (#samples-section)
            ├─ rafeeq.html ──────── rafeeq-sample-1/2/3.html       (#samples2-section)
            └─ quran-gates.html ─── quran-gates-sample-1/2/3/4.html (#samples3-section)
```
- الـ nav الرئيسي في index عبارة عن anchors. وفي الصفحات الداخلية، الـ header فيه link رجوع واحد بس.
- Pill nav تحت (في index بس)، و زرار WhatsApp عائم في كل الصفحات، و footer بسيط.
- External links: mailto، و wa.me (رقم واحد)، و Instagram، و Facebook.

## 3. Page Inventory

| # | Page | الغرض | المحتوى الأساسي |
|---|---|---|---|
| 1 | `index.html` | الرئيسية | Hero + rotator، و ticker، و credentials (5+ سنين، 8.4M+)، و About، و Skills (4 كروت)، و Projects (3)، و Brands (8)، و My Approach (5 خطوات)، و Contact form |
| 2 | `maknoon.html` | Case study | تحدي، وتفكير، وقرار data-driven، ونتائج (8.4M+، +75%، 35k+، 40K+)، و3 samples، و gallery قبل/بعد |
| 3 | `rafeeq.html` | Case study | تحدي، وتجربة، وقرارات، و Impact (108%، 175%، 92%)، و3 samples |
| 4 | `quran-gates.html` | Case study | تحدي، واستراتيجية، ومساهمة، و Impact (132K+، 74K، 6.1K، 8.5K)، و4 samples |
| 5–7 | `maknoon-sample-1/2/3` | تفاصيل نموذج | 1: تصميم وصل لـ +مليون مشاهدة. 2: **فيديو** reel + screenshot نتيجة. 3: Content OS |
| 8–10 | `rafeeq-sample-1/2/3` | تفاصيل نموذج | 1: هوية. 2: إطلاق. 3: نمو (screenshots قبل وبعد) |
| 11–14 | `quran-gates-sample-1..4` | تفاصيل نموذج | حضور رقمي، وتبسيط العلم، وهوية بصرية، وجمهور دولي |

## 4. Existing Functionality (لازم تفضل شغالة كلها)

Theme toggle، و mobile menu، و reading progress، و pill nav مع active section، و reveal on scroll، و counters، و hero rotator، و ticker بزرار إيقاف، و star cursor trail، و mouse parallax، و 3D tilt، و gallery (أسهم وthumbnails و swipe و fullscreen)، و lightbox (Esc وclick)، و contact form بيبعت على WhatsApp، و زرار WhatsApp عائم، و `prefers-reduced-motion`.

## 5. Reference Website Analysis

### mawardy.space (+ الـ screenshots)
- **Composition**: hero فيه اسم عربي ضخم جدًا ورا صورة شخصية، وخلفيته wall من شغله نفسه باهت، وأرقام ضخمة على الجنب.
- **Typography**: Alexandria للعناوين العربي (800)، و Anton للأرقام، و IBM Plex Sans Arabic للنصوص.
- **Color**: نبيتي غامق جدًا + بيج خوخي. الـ sections بتبدّل بين خلفية غامقة وفاتحة (شوف screenshot "الجرافيك والهوية البصرية").
- **Section headers**: "02 / القسم الثاني" صغيرة، وتحتها عنوان ضخم، وتحته وصف سطرين.
- **Project presentation**: "Collection cards" فيها stack من الصور مايل + رقم بعدد القطع + سهم "COLLECTION"، والكارت بيفتح modal.
- **Motion**: GSAP + ScrollTrigger، و loader بعداد، و sparkles في الـ hero + trail ورا الماوس (الـ canvas بيقف لما يفضى)، و laser-engrave للوجو، و TVs بتشتغل زي التلفزيون القديم، وتقسيم العناوين **بالكلمة** عشان العربي يفضل متشبك.
- **Nav**: pill nav ثابت تحت فيه active state ممتلي وزرار EN.
- **Contact**: عنوان ضخم + CTA واحد (WhatsApp) + لينكات text.

### gohary.online/ar
- Vanilla JS من غير أي library (`motion.js` حوالي 9 KB). ده دليل إن الحركة الحلوة مش محتاجة مكتبات تقيلة.
- Fonts: Alexandria + Space.
- **Motion**: word-mask reveal للعناوين، و magnetic buttons، و hero بيعمل drift وfade مع الـ scroll (CSS variables)، و tilt بـ CSS vars، و scan-grid ونقط بتدور (orbit)، و glitch خفيف.
- **Structure**: أعمال متقسمة حسب النوع (هويات، موشن، سوشيال، ريلز...)، و آراء عملاء، و "انا مين"، و خدمات، و تواصل.
- `prefers-reduced-motion` بيقفل كل حاجة، وتأثيرات الماوس بس على `hover:hover`.

### الخلاصة: هناخد المبادئ مش الشكل
| المبدأ | هنطبقه إزاي عندنا |
|---|---|
| Typography ضخمة + section numbering | "01 / من أنا" + عنوان Alexandria ضخم |
| تبديل sections فاتح/غامق | Cream ↔ Berry بألوان باء |
| Collection cards | كروت المشاريع الـ 3 تبقى stack من الـ samples الحقيقية + عدد النماذج |
| Sparkles | نجوم باء الصفرا v2 (أصلًا موجودة) + idle-stop |
| Word reveal | لكل العناوين، بالكلمة |
| Magnetic + scroll drift | من الجوهري |
| **مش هناخد** | الـ TVs، والـ laser، وصور ولوجوهات حد تاني، ونفس الـ layout بالحرف |

## 6. Uploaded Image Analysis (36 صورة + فيديو)

| التصنيف | الملفات | الاستخدام المقترح |
|---|---|---|
| **Profile / Brand mark** | `baa-logo.jpg` (لوجو "باء" أبيض على وردي) | مفيش صورة شخصية لبدور. اللوجو هيبقى الـ "avatar" بتاع الهوية جوه story ring، ومصدر الـ favicon والـ OG |
| **Brand identity (عملاء)** | `brands/*` (8 لوجوهات)، و `maknoon/cover`، و `rafeeq/cover`، و `quran-gates-sample1/cover` | Logo wall، وأغلفة المشاريع |
| **Social media posts** | `maknoon-sample1/cover` (نقاب بـ annotations)، و `quran-gates-sample2/3/4/cover`، و `rafeeq-sample2/cover` (نوت بوك) | كروت post في الـ hero، و stacks |
| **Reels / Video** | `maknoon-sample2/cover` + `1.jpg` (9:16)، و `videos/maknoon-sample2.mp4` (480×848، 53 ثانية) | Reel preview في phone frame |
| **Analytics (أرقام حقيقية)** | `maknoon/1.jpg` (الموسم القديم)، و `maknoon/2.jpg` (الموسم الحديث)، و `rafeeq-sample3/1` (قبل) و`2` (بعد)، و `maknoon-sample1/1`، و `maknoon-sample2/2`، و `quran-gates-sample1/1`، و `rafeeq-sample2/1` | Before/After slider، و "proof" screenshots |
| **Strategy docs** | `maknoon-sample3/cover` + `1.jpg` (Content OS / Content Plan) | قسم "النظام ورا المحتوى" |
| **Reference images** | screenshots المواردي | مرجع بس، **مش هتتحط في الموقع** |

ملاحظة: `quran-gates-sample3/cover` فيه "What our students say"، ودي آراء طلاب عن الأكاديمية مش عن بدور. **مش هتتعرض كـ testimonials لبدور.**

## 7. Creative Direction

**الفكرة: "The Feed" / بدور بتكتب الـ feed بتاعها.**
الموقع نفسه يتعامل كأنه content: الـ hero عبارة عن story، والمشاريع collections، والأرقام insights، والنماذج posts. ومفيش أيقونات منصات طايرة بشكل مبالغ فيه. الإشارة للسوشيال بتيجي من **الـ formats** نفسها: story progress، و reel 9:16، و post grid، و notification، و insights graph.

الإحساس: editorial، وواثق، وأنثوي من غير ما يبقى "cute"، و data-driven.

## 8. Brand Identity

- **باء** هو اللوجو والـ mark. هنحافظ على الوردي والأصفر لأنهم الشخصية.
- الشعار اللفظي (Tagline) زي ما هو: "أحوّل البيانات والأفكار إلى محتوى يحقق نتائج."
- 3 أعمدة متكررة في كل الموقع: **محتوى / استراتيجية / تحليل** (أصلًا مكتوبة في الـ hero-bottom).

## 9. Visual Design System

- **Grid**: 12 أعمدة، و max-width 1320px، و gutter بتاع `clamp(16px, 3vw, 40px)`.
- **Spacing scale**: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 72 / 112 / 160.
- **Radius**: هنقلل الكروت المدورة. الصور هتبقى بـ radius صغير (6px) أو حاد، والـ phone frames (28px) والـ pills بس اللي مدورين.
- **Borders**: خطوط رفيعة 1px بدل الـ shadows التقيلة.
- **Buttons**: نوعين بس، primary (مليان أصفر) و ghost (outline)، وكلهم magnetic.
- **Section header pattern**: `0X / اسم القسم` (صغير) ← عنوان ضخم ← وصف قصير.

## 10. Typography

| الدور | الخط | ملاحظة |
|---|---|---|
| Display عربي | **Alexandria** 700/800 | عناوين ضخمة `clamp(3rem, 9vw, 9rem)` |
| Body عربي | **Cairo** 400/600 (موجود) | نحافظ عليه، line-height 1.9 |
| Latin / labels | **Poppins** 500/600 (موجود) | الـ labels بـ uppercase و letter-spacing |
| الأرقام | Alexandria 800 مع `tabular-nums` | من غير خط رابع |

`font-display: swap` + preconnect، وهنحمّل الـ weights المستخدمة بس (هنقلل Cairo من 6 weights لـ 3).

## 11. Color Palette

نحافظ على ألوان باء ونظبط الـ contrast:

| Token | Light | Dark | الاستخدام |
|---|---|---|---|
| `--rose` | `#ce8491` | `#ce8491` | لون البراند والـ sections المميزة |
| `--berry` | `#3b0f1e` | `#160a10` | sections غامقة ونص على الوردي |
| `--cream` | `#fbefe8` | `#211018` | sections فاتحة |
| `--ink` | `#2b080c` | `#f7ead9` | النص الأساسي |
| `--sun` | `#ffde59` | `#e8c476` | Accent بس (CTA، والنجوم، والأرقام) |
| `--line` | `rgba(43,8,12,.14)` | `rgba(247,234,217,.16)` | الخطوط |

القاعدة: النص على الوردي يبقى `--berry` مش أبيض (contrast أعلى من 4.5:1). والـ dark theme يفضل موجود ونفس الـ toggle.

## 12. Homepage Redesign

| Section | الحالي | الجديد |
|---|---|---|
| **Intro** | — | Story-loader: شرايط progress زي Instagram Stories فوق، تتملى في ≤1.2s، ويظهر مرة واحدة بس في الـ session (`sessionStorage`) |
| **Hero** | لوجو + chips + rotator | "بدور محمد" ضخم بـ Alexandria، والكلمات بتطلع واحدة واحدة. اللوجو جوه **story ring** بيلف مرة. **Feed stack**: 3 كروت حقيقية (reel مكنون، و post قرآن، و نوت بوك رفيق) طايرة بعمق، و parallax مع الماوس. الـ chips الحالية (+75%، و 8.4M+، وقرارات مبنية على البيانات) تتحول لـ **notifications** بتنزل واحدة ورا التانية. والـ rotator والـ CTAs زي ما هم |
| **Ticker** | marquee | نفس المحتوى + زرار الإيقاف، والاتجاه بيتغير مع اتجاه الـ scroll |
| **Credentials** | 3 خانات | **Insights band**: أرقام ضخمة (5+ و 8.4M+) + sparkline SVG بيترسم مع الـ scroll (شكل بس، من غير أرقام مزيفة) |
| **About** | صورة + نص | Editorial: "01 / من أنا"، والفقرة الأخيرة quote ضخم بتظهر كلمة كلمة مع الـ scroll |
| **Skills** | 4 كروت | 4 أعمدة "tabs" بخطوط بدل كروت، والـ items بتظهر staggered، وعند الـ hover الـ item بيتعلّم ✓ |
| **Projects** | 3 كروت | **Collection cards** ضخمة: غلاف + stack من الـ samples بتاعته بتتفتح زي المروحة عند الـ hover + "3 نماذج" + headline رقم حقيقي من الـ case study (8.4M+ / 175% / 132K+) |
| **Brands** | grid 8 كروت | Logo wall على خلفية cream: grayscale ← ألوان عند الـ hover، ومن غير إيموجي جوه الـ titles (الإيموجي يفضل في الـ alt/caption) |
| **My Approach** | 5 كروت | **Content calendar / timeline**: الخطوات الـ 5 على خط واحد بيترسم مع الـ scroll، وكل خطوة "posted" ✓ |
| **Contact** | form + info | عنوان ضخم "لنعمل معًا" + الـ form زي ما هو (WhatsApp) + زرار email مباشر، وعلى الموبايل CTA واحد واضح |
| **Footer** | سطر | لوجو + روابط الصفحات + سوشيال + سنة أوتوماتيك |

## 13. Individual Page Redesign Strategy

كل نوع صفحة ليه rhythm مختلف:

**Case studies (`maknoon` / `rafeeq` / `quran-gates`)**: إيقاع "مقال".
1. Cover hero: الغلاف full-width بـ clip-path reveal + اسم المشروع ضخم + الـ subtitle كسؤال.
2. القصة: عمود نص ضيق للقراءة، و sticky label على الجنب (التحدي ← التفكير ← القرار ← النتيجة) بيتلوّن مع الـ scroll.
3. **Results band** full-width بخلفية berry: الأرقام الحقيقية بس بـ counters.
4. **Before/After slider** (لو في screenshots): مكنون `1.jpg` ↔ `2.jpg`. والـ gallery الحالية تفضل كـ fallback.
5. Samples كـ post grid (أحجام مختلفة على حسب نسبة الصورة: 9:16 / 1:1 / 16:9).
6. "المشروع اللي بعده" في الآخر (رابط لصفحة موجودة، من غير ما نغير أي route).

**Sample pages (10 صفحات)**: إيقاع "post anatomy".
- Desktop: الصورة أو الفيديو في phone/post frame على جنب و sticky، والـ breakdown على الجنب التاني والنقط بتتعلّم ✓ واحدة واحدة.
- `maknoon-sample-2`: الـ reel في phone frame + زرار play مخصص + `preload="none"`.
- صور "قبل وبعد" (`rafeeq-sample-3`) تبقى slider.
- تحت: "النموذج السابق / التالي" + الرجوع للمشروع (نفس الـ anchors الحالية).
- إصلاح ترتيب عنوان "النتيجة" في `rafeeq-sample-3` (حاليًا متحط بعد القوائم).

## 14. Project Gallery Strategy

- Collection cards (في الرئيسية) ← case study ← sample. نفس الـ hierarchy الحالية.
- Lightbox محسّن: next/prev، و keyboard، و focus trap، و swipe.
- الصور بالنسب الحقيقية بتاعتها (`aspect-ratio` بالأبعاد الحقيقية)، من غير crop يبوّظ الـ annotations في الـ posts.

## 15. Social Media Motion Concepts

| Concept | فين | إحساسه |
|---|---|---|
| **Story progress** | Loader + page transitions | Instagram Stories |
| **Story ring** | لوجو باء في الـ hero | Profile story |
| **Feed stack / floating posts** | Hero | Feed بيتعمله scroll |
| **Notification drop** | Hero chips + form success | Push notification |
| **Double-tap heart** | Double-click أو tap على صورة sample ← قلب صغير (easter egg خفيف) | Like |
| **Reel frame** | Video + الصور الطويلة | TikTok/Reels |
| **Insights line draw** | Credentials + Results | Meta Insights |
| **Posted ✓** | My Approach + checklists | Scheduling |
| **Sparkles ⭐** | Cursor (موجود، v2) | توقيع باء |
| **Platform hover** | لينكات السوشيال: الأيقونة بتاخد لون المنصة + bounce بسيط | — |

مفيش أيقونات منصات طايرة في الخلفية.

## 16. Campaign Storytelling

كل case study بتتحكي بنفس الهيكل الموجود في المحتوى أصلًا: **سؤال ← تحدي ← تفكير ← قرار ← نتيجة ← نماذج**. والـ motion بيخدم القصة: النص بيظهر وإنت بتقرا، والنتيجة بتيجي كـ "reveal" بأرقام ضخمة، والـ proof screenshots بتيجي بعدها.

## 17. Navigation Design

- **Header** موحد في الـ 14 صفحة: لوجو، وروابط (الرئيسية، والمشاريع، والـ 3 مشاريع، وتواصل)، و theme toggle. وبيختفي مع الـ scroll لتحت ويرجع مع الـ scroll لفوق.
- **Pill nav** تحت (أسلوب المواردي) في الرئيسية، وفي الصفحات الداخلية بيبقى: الرئيسية، ومكنون، ورفيق، وقرآن، وتواصل.
- Active state: الـ pill بيتحرك بـ indicator ناعم بين الـ links.
- **Mobile menu**: overlay full-screen، والـ links بتظهر staggered، و Esc وفوكس سليم.
- Breadcrumb صغير في صفحات الـ samples: المشاريع / مكنون / نموذج 2.

## 18. Page Transitions

- Overlay بلون rose بيغطي الشاشة (حوالي 350ms) لما تدوس على link داخلي `.html`، وفي الصفحة الجديدة بيتشال.
- **من غير SPA ولا routing**: navigation عادي جدًا، فالـ refresh، و direct URL، و back/forward، و Vercel كلهم شغالين.
- `pageshow` handler عشان الـ back من الـ bfcache ميفضلش فيه overlay.
- Ctrl/Cmd+click والـ external links مش بيتأثروا.
- مع `prefers-reduced-motion` مفيش transition خالص.

## 19. Scroll Animation Strategy

- **Lenis** للـ smooth scroll (desktop بس، وعلى الـ touch الـ scroll الطبيعي).
- **GSAP + ScrollTrigger** للـ reveals، والـ word split، والـ clip-path، والـ line draw، والـ counters، والـ parallax الخفيف.
- تقسيم النص **بالكلمة بس** (العربي ميتقطعش).
- Pinning: مكان واحد بس على الأكثر (Approach timeline على desktop)، ولو حسّيت إنه بيعطّل يتشال.
- مفيش scroll hijacking، وأي animation مدتها ≤ 0.9s، والمحتوى يبقى مقروء حتى لو الـ JS ماشتغلش.
- `prefers-reduced-motion`: كل حاجة تظهر فورًا، ومفيش Lenis ولا نجوم ولا parallax.

## 20. Image and Video Asset Strategy

- **الأصول الأصلية مش هتتلمس.** هنعمل نسخ WebP جنبها (`*.webp`) + مقاسات `-640` و `-1280`، ونستخدم `<picture>` مع fallback للـ JPG.
- `loading="lazy"` + `decoding="async"` لكل حاجة تحت الـ fold، و `width`/`height` حقيقيين عشان CLS = 0.
- الـ hero images بـ `fetchpriority="high"`.
- الفيديو: `preload="none"` + poster، ومش هنعمل autoplay بصوت.
- Favicon + `og-image.jpg` (1200×630) بيتعملوا من لوجو باء.
- `Student.jpg` (191px) هتتعرض بحجم صغير عشان متبانش مشوشة.

## 21. Responsive Design

| Breakpoint | الاستراتيجية |
|---|---|
| ≥1280 | Layout كامل، وكل تأثيرات الماوس |
| 1024–1279 | نفس الـ layout، والـ hero stack أصغر |
| 768–1023 (tablet) | عمودين، ومفيش pinning، والـ tilt مقفول |
| <768 (mobile) | عمود واحد، و hero بسيط (الاسم + كارت reel واحد)، و reveals أقصر، ومفيش Lenis ولا نجوم ولا parallax ولا magnetic. الـ collections بتبقى horizontal swipe بـ CSS scroll-snap |

Typography بـ `clamp()`، و touch targets ≥ 44px، و `overflow-x: clip` على الـ body، و `svh` للـ hero.

## 22. Technical Implementation

**Stack**: HTML5 + CSS3 + Vanilla JS + GSAP 3 + ScrollTrigger + Lenis. مفيش build step.

**الملفات** (من غير ما نغيّر اسم أي ملف موجود):
```
style.css            ← يفضل الملف الرئيسي (هيتعاد تنظيمه جوه بـ sections واضحة)
script.js            ← يفضل الملف الرئيسي (theme، و nav، و gallery، و lightbox، و form)
motion.js            ← جديد: كل GSAP / Lenis / الحركة
assets/vendor/       ← جديد: gsap.min.js، و ScrollTrigger.min.js، و lenis.min.js (local مش CDN)
assets/img/          ← جديد: favicon و og-image
assets/**/*.webp     ← جديد: نسخ optimized جنب الأصول
vercel.json          ← جديد: cache headers للـ assets
.vercelignore        ← جديد: عشان BUILD-PLAN.md وملفات الشغل متتنشرش
```
- المكتبات هتبقى local عشان الموقع ميعتمدش على CDN خارجي. والـ JS كله `defer`.
- `motion.js` بيتحمّل بس لو مفيش `prefers-reduced-motion`، ولو فشل الموقع يفضل شغال 100%.
- Header وfooter: HTML ثابت في كل صفحة (SEO ومن غير JS)، بس بنفس الـ markup بالظبط في الـ 14 صفحة.
- **Vercel**: Static من غير framework preset ومن غير build command، و output = root. والـ URLs تفضل `maknoon.html` زي ما هي (من غير `cleanUrls` عشان الروابط القديمة متتكسرش).

## 23. Performance Optimization

- الأهداف: LCP < 2.5s، و CLS < 0.05، و INP < 200ms على موبايل 4G.
- Font Awesome: هنبدله بـ SVG sprite صغير فيه حوالي 25 أيقونة بس (بيوفّر حوالي 100 KB+).
- Fonts: weights أقل + preload للخط الأساسي.
- Canvas: بيقف لما يفضى، وبيقف لما التاب يبقى hidden.
- Animation بـ `transform` و `opacity` بس، و `will-change` بحساب.
- JS: ScrollTriggers بتتعمل بـ `gsap.context` وبتتنضف صح.

## 24. Accessibility

- Contrast AA في الـ themes الاتنين.
- Keyboard: focus ring واضح، و skip link، والـ lightbox والـ menu فيهم focus trap و Esc.
- `aria-current` للـ nav، و `aria-label` للأزرار اللي فيها أيقونات بس، والنص المتقسم عليه `aria-label` بالجملة الكاملة.
- Alt text حقيقي لكل صورة (هتتحسن، زي "Dashboard أداء مكنون – الموسم الحديث").
- Ticker بزرار إيقاف (موجود)، والفيديو بـ controls.

## 25. SEO

- `title` و `meta description` مختلفين لكل صفحة من الـ 14.
- Open Graph + Twitter cards (صورة باء).
- `canonical` (بعد ما نعرف دومين Vercel).
- JSON-LD نوعه `Person` في الرئيسية (الاسم، والوظيفة، ولينكات السوشيال الموجودة بس).
- `sitemap.xml` + `robots.txt`.
- عناوين مترتبة صح (h1 واحد في كل صفحة).

## 26. Testing Strategy

- Script بيفحص كل الـ links والـ assets في الـ 14 صفحة (0 broken).
- Playwright screenshots لكل صفحة على 1440 و 1024 و 768 و 390، في light و dark.
- Console errors = 0 في كل صفحة.
- Lighthouse (Performance / Accessibility / SEO / Best Practices ≥ 90).
- Reduced-motion mode، و keyboard-only، و back/forward، و refresh، و direct URL لكل صفحة.
- Contact form بيفتح WhatsApp برسالة صح.

## 27. Implementation Roadmap

| المرحلة | الشغل |
|---|---|
| **5.0 Backup** | `git init` + commit للنسخة الأصلية زي ما هي + نسخة zip برة الموقع |
| **5.1 Foundation** | Design tokens، والخطوط، و vendor libs، و `motion.js` skeleton، و header/footer موحدين، وإصلاح الـ bugs |
| **5.2 Homepage** | كل الـ sections في الجدول (12) |
| **5.3 Case studies** | الـ 3 صفحات |
| **5.4 Sample pages** | الـ 10 صفحات |
| **5.5 Assets & SEO** | WebP، و favicon، و OG، و meta، و sitemap |
| **6 QA** | كل اللي في (26) + مراجعة كل صفحة لوحدها |
| **7 Deploy-ready** | `vercel.json` و `.vercelignore` وتعليمات GitHub ← Vercel |

## 28. Preservation Checklist

- [ ] الـ 14 صفحة موجودة بنفس أسماء الملفات.
- [ ] كل الـ anchors الحالية شغالة (`#projects`، و `#samples-section`، و `#samples2-section`، و `#samples3-section`، وباقي الـ sections).
- [ ] كل النصوص والأرقام زي ما هي حرفيًا (ومن غير ما نصلح 175%/179% أو أسماء البراندات إلا بإذنك).
- [ ] مفيش client أو رقم أو testimonial متألّف.
- [ ] كل الصور الأصلية في مكانها ومحدش كتب فوقها.
- [ ] الفيديو شغال.
- [ ] Theme toggle، و gallery، و lightbox، و form→WhatsApp، و ticker pause، و mobile menu، والنجوم، كلهم شغالين.
- [ ] نفس الإيميل، ورقم WhatsApp، ولينكات Instagram وFacebook.
- [ ] الموقع بيشتغل لو فتحت `index.html` مباشرة، وعلى Vercel.
