# OpenGym — Product, UX & Engineering Audit for FitAtlas
**As of 2026-12-29 · Read-only research · Persian report / English technical identifiers**

این مجموعه مبنای شناخت محصول است، نه طرح بازسازی یا مجوز کپی. هیچ‌یک از برنامه تولید، API، D1، R2، دیتای سلامت یا اپ Android تغییر نمی‌کند. FitAtlas محصول مستقلی با هویت خودش باقی می‌ماند.

| سند | پوشش |
|---|---|
| [01 — Product UX & user journeys](01-Product-UX-Journeys.md) | Landing، دمو، مسیرها، صفحات، ثبت واقعی، تنظیمات و حالت‌ها |
| [02 — Design system & asset audit](02-Design-System-and-Assets.md) | رنگ/تایپ/متریال/آیکون/gesture/transition/RTL/موبایل، تصاویر و مجوز |
| [03 — Architecture, data and API](03-Architecture-Data-API.md) | لایه‌ها، روابط، storage، sync، قراردادها |
| [04 — Domain and training calculations](04-Training-Logic-Analytics.md) | ست واقعی، تجهیزات، progression، session lifecycle، HR، muscle/effort |
| [05 — Platform, security and integrations](05-Platform-Integrations-Security.md) | وب و Native، Health، MCP، Coach، sharing، auth، import/export، deployment |
| [06 — FitAtlas comparison and decisions](06-FitAtlas-Comparison-Reuse.md) | مقایسه چهارطرفه و یکپارچگی Nutrition/Android، Reuse/Adapt/Rebuild/Skip |
| [07 — Source and function inventory](07-Source-and-Functions-Index.md) | نمایه فایل‌ها، نوع دارایی، locators و سمبل‌ها |
| [08 — Independent coverage register](08-Independent-Coverage.md) | ممیزی مستقل، route/settings/icon/MCP/asset inventory، آزمون‌های بازمانده |
| [09 — OpenAPI operations inventory](09-API-Inventory.md) | جدول تمام عملیات مستند API، توصیف و schema references |
| [10 — Evidence and acceptance](10-Evidence-and-Acceptance.md) | منابع، نمایه اسکرین‌شات و پوشش مشاهده/کد/نامعلوم، gate بازطراحی |
| [11 — Symbol locator inventory](11-Symbol-Locator-Inventory.tsv) | نمایه قابل جست‌وجوی declarationهای source (نه اجرای آن‌ها) |

## نتیجه اصلی
- ضعف FitAtlas تعداد کم «تب» نیست؛ فقدان سلسله‌مراتب دامنه، هویت حرکت/غذا، session واقعی، گردش داده و تاریخچه تکرارپذیر است. OpenGym پنج مقصد اصلی دارد ولی ده‌ها زیرصفحه مستقل؛ Nutrition قدیمی نیز مواد غذایی→وعده→روز و مرجع نسخه‌دار دارد.
- OpenGym نمونه آموزنده برای ثبت تمرین، plan، history، عضله 2D، تنظیمات، تایمر، تعامل موبایل، آفلاین و اتصال دستگاه است. اپ کامل تغذیه یا مدل سه‌بعدی بدن ندارد؛ تغذیه sister app جداست.
- FitAtlas مزیت‌های زیرساختی و workflow تأیید دارد: D1/R2، MCP، تأیید قبل ثبت، پوشیدنی و چندزبانگی غذاها. OpenGym از Node HTTP، فایل JSON، caching و sync revision استفاده می‌کند؛ انتقال backend آن به Worker کار پورت معماری است، نه deploy مستقیم.
- محاسبات عضله و خستگی برآورد مدل‌اند، نه اندازه‌گیری پزشکی یا EMG.
- مجوز کد AGPL، برخی داده/geometry MIT و رسانه حرکات تحت شرایط مستقل Gym Visual است. استفاده مستقل از رسانه یا برای AI بدون مجوز مجاز نیست.

## معنای شواهد
**LIVE** = مشاهده مستقیم دمو وب عمومی (دیتای نمونه) یا سایت معرفی. **CODE** = خواندن سورس نسخه ثابت و قراردادها. **DOC** = ادعای مستند رسمی، لزوماً تست‌نشده. **GAP/PROPOSAL** = نتیجه مقایسه یا پیشنهاد، نه قابلیت موجود. **UNTESTED** = native/واقعی، دستگاه، چند کاربر، امنیت نفوذ و صحت کل دیتاست تأیید نشده.

- upstream [main@1160bc003c7f568482331a089dcba18e6a472036](https://github.com/DuarteSantos8/openGym/tree/1160bc003c7f568482331a089dcba18e6a472036) (2026-12-13) tree 73beab6c0586359b52afbf4f33f17222351d0998.
- **۲۳٬۶۳۷** مسیر، ۲۳٬۱۰۹ blob + ۵۲۸ tree؛ independent inventory تمام زیرشاخه‌ها. **۱٬۱۶۰** فایل متنی دریافت و محاسبه git blob SHA: همه ۱٬۱۶۰ مطابقت. دریافت تمام متن‌ها به معنی خواندن دستی تک‌تک خطوط نیست: پوشش ساختاری، خوانش هدفمند و نمایه symbol جداست؛ تست runtime جامع انجام نشده.
- [Live landing](https://opengym.ch/) و [demo](https://opengym.ch/demo/#/home) نسخه نمایشی 1.4.7. صرفاً یک set در دمو local تیک خورد تا رفتار rest را ببینیم؛ جلسه finish/save نشد. هیچ حساب/داده شخصی استفاده نشد.
- baseline FitAtlas main [4cb7172](https://github.com/hamidtech/ai-fitness-coach/tree/4cb7172c325c57aeffc2fd7e9be6202408cd1165)، Android [archive/android-2026-12-28](https://github.com/hamidtech/ai-fitness-coach/tree/archive/android-2026-12-28) commit 8dd8c25ac3d4cad64b0204c9ba39186e8d40dddf، [Nutrition dashboard سابق](https://hamid-nutrition-dashboard.hamidjamali.chatgpt.site/) version 43، از ممیزی پیشین؛ اینجا دوباره تک‌تک مسیرهای محصولات قبلی اجرا نشده‌اند.
- عکس‌ها و manifest کامل در بسته خصوصی شواهد؛ شاخه عمومی فقط تحلیل، مراجع و metadata/source locators، نه داده سلامت شخصی، کپی سورس و رسانه تمرین. [10](10-Evidence-and-Acceptance.md) مشخص می‌کند هر تصویر چه چیزی را اثبات می‌کند.


## Phase 2 — ادامه ممیزی (هنوز پایان تحقیق نیست)

| سند جدید | پوشش |
|---|---|
| [12 — Settings interaction register](12-Settings-Interaction-Register.md) | 31 صفحه، 13 ماژول، 585 occurrence کنترل در 28 فایل؛ بررسی مستقل |
| [13 — Data lifecycle](13-Data-Lifecycle-and-Field-Register.md) | [309 candidate keys](13a-Profile-Fields.tsv) شامل 81 DEF و 228 candidate؛ [620 interface field locators](13b-Type-Fields.tsv)؛ sync و backup |
| [14 — Executed logic probes](14-Executed-Logic-Probes.md) | 31 functional assertions + 10 security assertions؛ [شواهد و runner](phase2-evidence/README.md)؛ A06 مشاهده رفتار پرریسک، نه گواهی امنیت |
| [15 — API/security deep dive](15-API-Security-Integration-Deep-Dive.md) | token/grant/scope/revocation، [206 route string locators](15a-Route-Handler-Locators.tsv)، محدودیت و اتصال‌ها |
| [16 — UX interaction deep dive](16-UX-Design-Deep-Dive.md) | معماری تعامل، محاسبه contrast، حالات و ماتریس شکست رابط |
| [17 — Remaining research gate](17-Remaining-Research-Gate.md) | موارد باز دقیق: اجرای کامل وب و native، API/MCP، import، مقایسه نهایی |

**اصلاح نتیجه کاتالوگ:** عدد 5,632 حرکت canonical + 922 alias = 6,554 شناسه رسانه، در سورس نسخه ثابت با probe و تطبیق manifest تأیید شد؛ 6554 حرکت مستقل فرض نشود.

پایان Phase 2 به معنی پایان ممیزی نیست. تست‌های محلی با داده ساختگی اجرا شده‌اند و گزارش 17 تعیین می‌کند چه مواردی همچنان باز هستند. هیچ پیاده‌سازی، تغییر محصول، داده حساب یا deploy انجام نشده است.
