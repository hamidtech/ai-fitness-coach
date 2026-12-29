# ۳. ممیزی تطبیقی FitAtlas — محصول فعلی در برابر دو محصول قبلی

> نسخهٔ عمومی برای مقایسهٔ محصول. بخش‌های حاوی ارجاع خصوصی و دادهٔ شخصی برای انتشار حذف یا خلاصه شده‌اند. شواهد مربوط به زمان ممیزی هستند.


**تاریخ:** ۸ دی ۱۴۰۵ / ۲۹ دسامبر ۲۰۲۶  
**دامنه:** ارزیابی وضع موجود، نه طرح پیاده‌سازی. هیچ فایل پروژه، رکورد، تنظیمات، ریپو یا deployment تغییر نکرده است.  
**اسناد مکمل:** 01-Nutrition-Legacy-Audit.md و 02-Android-Legacy-Audit.md.

## ۱. نتیجه اصلی

FitAtlas فعلی بخشی از زیرساخت انتقال به وب و چند صفحه مرور داده را پیاده کرده است؛ اما در سطح محصول هنوز جایگزین هیچ‌یک از دو سیستم قبلی نیست. مسیرهای اصلی کاربر، یعنی مدیریت غذا در سطح وعده و مرجع و انجام و ثبت تمرین در سطح حرکت و ست، به یک ویرایشگر عمومی با فیلدهای متنی تقلیل یافته‌اند. این ایراد به معماری اطلاعات، مدل دامنه، workflow و کیفیت UX مربوط است. بازطراحی صرف رنگ، سایه، پوسته و radius آن را حل نمی‌کند.

**چهار طرح تأییدشده** 04 Track Club (Training)، 06 Motion Lab (Body Atlas)، 07 Weekly Ledger (Week log) و 10 Daily Orbit (Overview) جهت بصری آن چهار صفحه بودند. در قرارداد خود ریپو، قرار بود هم‌زمان مسیرهای مستقل Nutrition/Hydration، Body metrics، Recovery/Health records، Analytics، Library، Review Inbox و Settings وجود داشته باشند. چهار مرجع طراحی نباید سقف تعداد صفحات محصول تلقی می‌شدند. سند `docs/product.md` این موضوع را صریحاً بیان می‌کند. `ROADMAP.md` حتی حفظ شناسه حرکت، داده مرجع، منطق تاریخچه، کنترل تکمیل و مهاجرت را جزو فازهای بعدی قرار داده است. بنابراین شکاف میان قرارداد و تحویل قابل ردیابی است.

## ۲. شواهد، حدود بررسی و خواندن وضعیت

| منبع | شواهد بررسی‌شده |
|---|---|
| بررسی | نسخهٔ مهمان وب، سورس مخزن، آرشیو اندروید و منطق تغذیهٔ قبلی |
| قرارداد محصول | `docs/product.md`، `ROADMAP.md`، `docs/migration.md`، `docs/live.md`، `docs/sharing.md`، `docs/analytics.md`. |


## ۳. معماری اطلاعات و مسیرهای کاربر

| حوزه | Nutrition قبلی | Android قبلی | FitAtlas فعلی |
|---|---|---|---|
| روز / Dashboard | Overview با جزئیات همان روز، وضعیت داده و تاریخ | Home با تمرین بعدی، اخیر و مسیر plan | Overview با حلقه‌ها، خلاصه‌ها و ثبت |
| مدیریت غذا | Nutrition، جزئیات وعده، تقویم، Food Master | خارج از دامنه اصلی | خلاصه در Overview / Week و فرم meal |
| آب | جزئیات مصرف و هدف و sheet log | خارج از دامنه اصلی | نمایش مجموع و فرم ml |
| ثبت تمرین | ChatGPT و جداول | Exercises → Setup → Workout → Rest → Summary | Training viewer و فرم workout |
| برنامه تمرین | Activity Master و برنامه فعالیت تاریخی | Plan، Plan Edit، Quick Workout، rotation | Training فاقد routine builder کامل |
| تاریخچه و تحلیل | بازه‌های روند و تاریخچه وزن/فعالیت/تغذیه | History/Progress و جزئیات ست و AI | Week log، رکوردهای روز و نمودار هفتگی |
| مدل بدن | وزن/ترکیب بدن، مسیر هدف، Body model | pose analyzer و بازخورد تمرین | Body Atlas با گروه عضلانی و Three.js |
| سلامت | Body و Activity و جداول مرتبط | Health، تنظیمات Health Connect و sync | profile/body/activity در فرم‌ها، تب مستقل ندارد |
| منابع | Food Master / Activity Master | کتابخانه حرکت، metadata، asset registry | پیشنهاد از history، مرجع نسخه‌دار مستقل ندارد |
| تنظیمات | Config و اتصال منبع | Settings و صفحات تخصصی متعدد | دکمه Settings و dialogهای فرعی |
| Inbox / Review | تأیید در مکالمه | Summary / تأیید جلسه | Inbox حساب اصلی و revision review (جدید) |
| کنترل دسترسی / share | سیستم شخصی و لینک داشبورد | محلی تک‌کاربر | Cloudflare Access، guest، share و admin (جدید) |

در کد فعلی `routes = ['overview','training','atlas','week','inbox']` است. در Guest چهار تب اول دیده می‌شود؛ Inbox برای حساب اصلی است. در سطح تجربه روزمره، پس از باز شدن یک صفحه، چند کار متفاوت در همان صفحه/دیالوگ اجرا می‌شوند. Counting tabs به تنهایی معیار محصول نیست؛ نبود مقصد برای nutrition و exercise catalog و History و Settings مستقل، مسئله ریشه‌ای است.

### جریان‌های اصلی در محصولات قبلی

| جریان | قبل | فعلی | پیامد |
|---|---|---|---|
| پیدا کردن یک غذای شناخته‌شده | مرجع، aliases، منبع، نسخه، مقدار پایه | datalist نام غذاهای قبلاً ثبت‌شده | اشتباه تطبیق، محاسبه دوباره دستی |
| ثبت شام با چند قلم | یک Meal ID با چند Intake ID، وقت و نوع وعده | هر meal یک رکورد نام/مقدار/ماکرو | کار تکراری؛ از دست رفتن مفهوم یک وعده |
| بررسی مصرف در ماه قبل | تقویم روزها و نمودار/جدول مرتبط | انتخاب تاریخ و پنجره ۷ روزه | تحلیل تاریخی محدود |
| برنامه پا | Plan، انتخاب حرکت از catalog، تنظیم ست‌ها | وارد کردن نام جلسه و حرکت و فیلدها | اپ نقش فرم دارد، نه دستیار تمرین |
| ثبت ست واقعی در باشگاه | حالت فعال، target/actual، set/rest، انحراف فرم و summary | sets/reps/load به صورت گروه فیلدی | اختلاف تکرار تک‌ست‌ها و پیشرفت جلسه محو است |
| تأیید داده ChatGPT | پرسش ابهام، تصویر تمرین، تأیید کاربر | draft/review/approve و فایل اختیاری | کنترل revision خوب است، تأیید هویت حرکت با تصویر ضروری نشده |
| اصلاح تنظیمات | دسته‌ها و صفحات تخصصی | Settings → dialog یا dialog فرعی | موقعیت کاربر/بازگشت/تمرکز ضعیف‌تر |

## ۴. UI/UX — از دست رفتن منطق تعامل

مشاهده زنده در مهمان نشان داد صفحه‌ها به مجموعه کارت‌های تقریباً هم‌قالب و رنگ‌بندی تیره تقسیم شده‌اند. در نمای دسکتاپ، اندازه و radius مشابه کارت‌ها، ringها، نوارها و فیلدهای هندسی زیاد، تقدم کارها را ایجاد نمی‌کند. Drawer/route اختصاصی برای بخش‌های بزرگ وجود ندارد. کد `main.js` عمدتاً یک تابع `render()` با template string و یک `editor(r)` عمومی است. CSS `live.css` و themeها از رنگ‌های متفاوت و radius 28 برای چهار مسیر استفاده می‌کنند. تغییر tone مطابق بخشی از درخواست قبلی است؛ کافی نیست تا هر قسمت workflow تخصصی داشته باشد.

| مسئله | شواهد موجود | الگوی قبلی که ارزش داشت | اثر |
|---|---|---|---|
| سطح کارکرد هر صفحه | Overview محل داده‌های غذا، آب، وزن، تمرین | Nutrition details با drill-down و مدل داده مشخص | مجبور به hunting میان کارت‌ها |
| نتیجه و عمل | حلقه‌ها و cards گزارش می‌دهند؛ فرم برای عمل | Android Home به تمرین بعدی و setup وصل بود | مسیر شروع عمل مبهم |
| Navigation | hash routeهای محدود | ۲۲ route در Android؛ Details nav در nutrition | دامنه وسیع فشرده در چند screen |
| Settings | `settings()` مستقیماً `dialog('Settings',...)` و دکمه‌های nested | صفحه گروه‌بندی‌شده و مقصدهای مستقل | modal بیش از ظرفیت کارکرد؛ دشواری بازگشت و deep link |
| ثبت غذا | selector نوع رکورد + grid مشترک + فیلدهای nutrition | meal grouping، lookup و واحدهای واقعی | هزینه ورود داده بالا |
| ثبت تمرین | همان grid، repeated fieldset و +Exercise / Duplicate set group | catalog picker، setup، session state، set row | انتخاب حرکت و تغییرات تک‌ست سخت |
| مدل بدن | 3D controls محدود و muscle list | نمای ترکیب بدن و نقشه انتخاب هدف | نمودار بدن واقعی غایب |
| خطای 3D | در مرورگر ممیزی پیام “3D unavailable. Check WebGL or reload.” | قرارداد طراحی fallback دوبعدی | بدون تصویر جلویی/پشتی کاربرد نقشه افت می‌کند. این خطا در همان مرورگر مشاهده شد، نه در همه دستگاه‌ها |
| روز و بازه | native date input، تاریخ روز و ۷ روز انتهایی | تقویم شمسی/میلادی با نشان داده، بازه ۷/۱۴/۳۰/همه | تشخیص روزهای دارای داده و حرکت زمانی دشوارتر |
| واژگان و زبان | English UI، کاربر با bdi / dir=auto، فونت CSS عمومی Arial | دو زبان در Android و تقویم/نام‌های فارسی در nutrition | حفظ متن فارسی مثبت؛ جست‌وجو و localization کامل رخ نداده |
| Mobile | layout responsive و PWA نصب‌پذیر هدف طراحی | Android back و nav و controls مختص گوشی | نیاز به walkthrough واقعی روی گوشی برای touch/keyboard/back |
| فرم بلند | تعداد فیلد عالی برای ذخیره اطلاعات خام، بدون task-level hierarchy | onboarding/plan/setup جداگانه | هزینه شناختی و خطر ثبت ناقص |
| Feedback | review و receipt با حالت خطا؛ guest gate | loading، source status، history، تمرین/استراحت | اقدام در طول تمرین و جستجوی مرجع همچنان بی‌راهنما |
| وضعیت empty | پیام‌های “No measurements” و — برای مقادیر نامعلوم | روز کامل/ناقص/بدون داده و coverage | بخشی خوب محفوظ؛ منطق وضعیت‌ها هنوز متداخل |
| یکنواختی طراحی | common styling دارد، رنگ تب‌ها متمایز | nutrition docs/interface-system.md و Android DESIGN.md | یکپارچگی بصری بدون یکپارچگی workflow |

در ممیزی کیفیت رابط از معیارهای طراحی و تعامل mobile، کیفیت حرکت و سلسله‌مراتب استفاده شد؛ متن کد فعلی و خروجی زنده اثبات نمی‌کنند که همه skillهای اعلام‌شده در تولید قبلی اجرا یا کنترل نهایی شده‌اند. در داشبورد قدیمی مستند جداگانه `docs/emil-ui-review.md` و `docs/interface-system.md` وجود دارد. Android نیز `DESIGN.md` و مستندات QA و screenshot capture دارد. برای FitAtlas قرارداد و brand موجودند، ولی بین آنها و workflowهای اجراشده شکاف وجود دارد. وجود فایل طراحی/لوگو به‌خودی‌خود شاهد کیفیت UI یا انجام ممیزی Unslop/UI Skills نیست.

## ۵. ماتریس تطبیقی تغذیه — مدل کسب‌وکار، داده و عمل

| قابلیت قبلی / نیاز | FitAtlas موجود | وضعیت | شاهد یا ریسک |
|---|---|---|---|
| Food Master با Food ID و version | foodId/version در فرم آزاد و اختیاری | غایب به عنوان مرجع | `live.sql` فاقد جدول canonical food و version؛ نام از log |
| نگهداری نسخه‌های غیرفعال | revision خود لاگ | ناقص | revision تراکنش معادل food version نیست |
| aliases، FA/EN/زبان اصلی دیگر | نام قابل ثبت و history search | ناقص | عدم وجود alias table و lookup مستقل؛ نسخه مرجع و چند زبان تعریف نشده |
| نوع/برند/محصول/بارکد | brand و name در meal | ناقص | بقیه در مدل تخصصی نیست |
| منبع، اعتبار، تاریخ بررسی، confidence | notes/raw و estimated | ناقص | Source_Registry و ارتباط مرجع ندارند |
| جست‌وجوی Food Master، filter و sort | datalist و MCP search_food_history | ناقص | جست‌وجو فقط در اقلام قبلاً ثبت‌شده، نه catalog |
| ریزمغذی‌ها | kcal/protein/carbs/fat/fiber/sugar/sodium | ناقص | added sugar، sat/trans fat، cholesterol، potassium، calcium، iron از فرم تخصصی حذف |
| مقادیر پایه و واحدهای غذایی | portion متن/grams | ناقص | استاندارد conversion per-food و روش تخمین غایب |
| محاسبه nutrient snapshot از مرجع و وزن | کاربر ارزش غذایی portion را وارد می‌کند | غایب | history reuse مقدار آخر را کپی می‌کند؛ موتور scaling ندارد |
| گروه‌بندی اقلام با Meal ID | mealType + زمان/نام هر رکورد | غایب | شناسه مستقل parent meal و اقلام child در schema وجود ندارد |
| چند وعده از یک نوع | چند رکورد ممکن است | ناقص | چند وعده مستقل با ID و اقلام تضمین نمی‌شود |
| جزئیات meal plate و drill-down | خلاصه و نمایش رکورد | ناقص | تعامل اختصاصی Meal Plate از دست رفته |
| زمان و تاریخ اصلی، Jalali، timezone | date,time,timezone | ناقص | Asia/Tehran پیش‌فرض، تقویم شمسی و native day coverage ندارد |
| Intake_Log با raw input | payload raw/notes | حفظ جزئی | source و revision موجود؛ داده estimation کامل نیست |
| Water Log هر مصرف، واحد/تبدیل و source | ml، date/time، notes/raw | ناقص | ثبت مقدار استاندارد ممکن، واحد اولیه و تبدیل ساختاریافته ندارد |
| Day Completion صریح | kind day و status | ناقص | state کلی Complete/Partial/No activity |
| Activity unknown/none/logged مستقل | status همان day، activity logs | ناقص و پرخطر | No activity هم‌نوع وضعیت کامل بودن nutrition است |
| هدف تاریخی، با reason / effective date | kind goals و انتخاب آخرین p.date <= date | ناقص | record goals ناقص می‌تواند هدف‌های دیگر را محو کند؛ target version per field مشخص نیست |
| میانگین دوره فقط از روز Complete | avg از مقدار متناهی هفته | **رگرسیون محاسباتی** | روز ناقص با kcal موجود وارد میانگین می‌شود |
| روز بدون ثبت ≠ صفر | sum() برمی‌گرداند null اگر value ندارد | حفظ | یک تصمیم درست؛ این به تنهایی کفایت coverage نمی‌کند |
| محاسبه اختلاف هدف و ماکرو | حلقه‌ها/مجموع و هدف اخیر | ناقص | تابع day() جمع kcal و آب، نه لایه summary مواد مغذی کامل |
| روند طولانی، نمودار ۷/۱۴/۳۰/همه | week/chart ساده | ناقص | rolling averages، تاریخی، اندازه‌گیری‌های واقعی و compare periods محدود |
| منابع و Change Log | fa_log revisions/source؛ event log | ناقص/جدید | audit revision خوب، source registry و تاریخچه تعیین اهداف legacy نیست |
| ورود مستقیم از اپ جدید | فرم/Review/Approve | جدید | داشبورد تغذیه قبلی read-only بود؛ workflow قدیمی از ChatGPT می‌آمد |
| import ۱۳ شیت و کنترل اختلاف | restore JSON و health formats | نیاز به اثبات / غایب | mapping معتبر و rehearsal ۱۳ شیت و reconcile گزارش نشده |

### دو نمونه قابل بازتولید بر اساس منطق کد

- Nutrition قبلی در Daily_Summary، moving average کالری برای روزهای `Complete` و دارای مقدار محاسبه می‌شود. FitAtlas `avg(week.map(d => d.kcal))` را بر finite values محاسبه می‌کند. برای روز کامل فرضی ۲۰۰۰ و روز ناقص فرضی ۵۰۰، نتیجه قبلی میانگین روزهای کامل ۲۰۰۰ است؛ نتیجه فعلی ۱۲۵۰. این اعداد صرفاً برای نمایش تفاوت فرمول‌اند، هدف غذایی یا توصیه نیستند.
- غذا با چند قلم و اندازه‌های محلی: در مدل prior هر قلم FoodID/Version/LogID و MealID مشترک دارد، مقدار/واحد و وزن و snapshot جدا. در مدل فعلی هر بار meal و nutrients دستی ثبت می‌شود. حتی اگر ۴ قلم با زمان مشابه وارد شود، grouping قطعی/ویرایش یک وعده از روی مدل داده تضمین نمی‌شود.

## ۶. ماتریس تطبیقی تمرین و تجربه روز باشگاه

| قابلیت Android / نیاز تمرین | FitAtlas فعلی | وضعیت |
|---|---|---|
| catalog حرکات با شناسه و metadata | نام آزاد و پیشنهاد نام‌های گذشته | غایب |
| نام فارسی/انگلیسی، عضله، نوع، equipment، instructions | نام، primary/support رشته؛ notes | ناقص |
| جست‌وجو و فیلتر نوع/تجهیزات/عضله | تاریخچه و datalist | غایب |
| صفحه جزئیات حرکت و setup | fieldset و نام حرکت | غایب |
| instruction step-by-step و media preloaded | فایل اختیاری برای رکورد | غایب |
| catalog pack، refresh، validation، last-good | ندارد در production route | غایب |
| Quick Workout picker | Log workout | ناقص |
| Plan / Plan Edit / rotation و routine | viewer Training | غایب |
| warm-up / cool-down | می‌توان در نام/notes نوشت | ناقص؛ نوع و فاز ساختاریافته ندارد |
| session state machine | ورود اطلاعات بعد/قبل در فرم و review | غایب؛ session فعال وجود ندارد |
| شمارش تکرار دستی، target/completed | reps در گروه | ناقص |
| وزن/تکرار متفاوت هر ست | Duplicate set group | ناقص؛ set مستقل با stable ID، شماره، target/actual و rest نیست |
| load semantics | loadType (machine/assistance/per hand/per side و موارد دیگر) | جدید و مفید؛ نیاز به validation دامنه |
| per-side / alternating | side | جدید اما جزئی؛ نمی‌توان هر سمت را با رکورد واقعی مستقل تضمین کرد |
| rest timer، hold، live progress | minutes در حرکت/جلسه | غایب |
| superset، circuit، sequence | ترتیب آرایه و notes | ناقص؛ رابطه A+B یا rounds تعریف نشده |
| RPE/RIR، tempo، exercise variants | notes | ناقص؛ جزو gaps در Android نیز بودند |
| ثبت دستگاه بدون وزنه و machine resistance | loadType/notes می‌تواند حمل کند | ناقص؛ equipment ID و basis دقیق الزامی نیست |
| Training Summary با completed sets و deviations | summary روز، cards، عدد ست | ناقص |
| تاریخچه با جزئیات تمرین و روند حرکت | day records و Week log | ناقص؛ exercise-specific PR/history ندارد |
| قیاس دو جلسه معادل | نام و گروه‌های آزاد | غایب؛ شناخت comparable movement نیست |
| CameraX + MediaPipe Pose | وجود ندارد | تفاوت پلتفرم؛ غایب در PWA |
| rep analyzer و فرم و cue / severity | ندارد | تفاوت پلتفرم؛ غایب |
| AI coaching provider / local model manager | chat MCP برای draft/review | ناقص؛ AI model یا coaching جایگزین نیست |
| Android notifications/widget | notifications inbox | تفاوت پلتفرم؛ مشابه هم نیستند |
| offline تمرین با Room | SW fallback | ناقص؛ ثبت offline و sync conflicts تأیید نشده |
| Health Connect sync | import/export فایل | تفاوت پلتفرم؛ direct native sync غایب |
| Zone durations، cardio load و دستگاه | workout فیلدهای device/avgHR/maxHR/zones | جدید/حفظ نیاز خاص |
| Google Health/Samsung file | تبدیل پشتیبانی‌شده health.js | جدید؛ coverage هر فرمت و roundtrip واقعی نیاز به اثبات |
| تفکیک session time و wearable observation | minutes/end/device fields | ناقص؛ observation مستقل و reconciliation کامل ندارد |
| تفکیک energy device و strength estimate | kcal در workout/activity | ناقص؛ جمع ممکن است دوبل شود |
| تأیید قبل ذخیره | draft، revision و approval | جدید و قوی‌تر در ثبت چت |
| تصویر توافق حرکت قبل تأیید | attachment اختیاری؛ review متنی | ناقص؛ الزام کاربر در workflow مدل نشده |

### مسئله ثبت ست واقعی

در Android، entity `ExerciseSetEntity` شامل exercise ID، session ID، شماره ست، target و completed reps، rest/hold و metadata وزنه و band است. FitAtlas در `movement()` و `editor()` یک group شامل name, sets, reps, load, loadType, side, minutes, km, primary, support, notes می‌سازد. نمونهٔ فرضی ۹،۷،۴ تکرار با ۳۵ کیلو کمک باید به چند group شکسته شود تا قابل نمایش باشد؛ همچنان شناسه و نتیجه تک‌ست، زمان استراحت و هدف/actual ندارد. مدل per-side و assistance را باید از FitAtlas حفظ کرد، نه اینکه همه وزنه‌ها به یک weight بی‌معنی تبدیل شوند.

### مسئله شمارش انرژی

اگر یک فعالیت از دو منبع وارد شد، فقط پس از تطبیق و انتخاب مقدار مرجع انرژی را جمع کنیم.

## ۷. بدن، سلامت و muscle atlas

| نیاز یا قابلیت قبلی | وضع فعلی | اختلاف |
|---|---|---|
| Body صفحه مستقل با شاخص‌های Zepp و روند | body record و کارت/نمودار وزن | body metrics به عنوان مقصد مستقل ندارد |
| وزن واقعی، EMA/میانگین، مسیر هدف | وزن روز، avg ۷ روزه و نمودار ساده | trajectory و داده کافی/coverage مثل قبل نیست |
| BMI، fat، muscle، visceral، BMR، bone، آب و protein درصد | فیلدهای body تا حد زیادی حاضرند | display/measurement history کامل نشده؛ بعضی metadata/conditions حذف |
| پروتکل و دستگاه اندازه‌گیری | device و notes | measurement conditions مدل مستقل ندارد |
| مدل بدن current/target و تغییرات ترکیب بدن | muscle atlas | دو مفهوم مستقل‌اند، اطلس عضله جای تحلیل composition نیست |
| تعیین عضله از مرجع حرکت | primary/support با متن آزاد region names | mapping canonical به movement catalog غایب؛ رنگ به معنی اندازه‌گیری فعالیت عضله نیست |
| نمایش front/back | Three.js و controls | در مرورگر مشاهده‌شده WebGL شکست خورد؛ تصویر کامل fallback ارائه نشد |
| مرد/زن و head غیرترسناک | asset جداگانه و پوشش neutral در طرح | قابلیت asset در کد؛ کیفیت/appearance روی دستگاه‌های کاربر باید عینی بررسی شود |
| جنسیت، اندازه، avatar شخصی آینده | profile و preset | avatar از عکس/تغییر واقعی بدن هنوز roadmap است |
| مفصل و region selection | atlas.js، joints، click/zoom | جدید؛ دقت split upper-arm و landmark نیاز به بررسی دارد |
| عضلات دقیق، biceps/triceps | mesh ادغام‌شده بازو | محدودیت مستند در product/roadmap؛ ادعای انتخاب مستقل صحیح نیست |
| عضلات جلسه/هفته/ماه | مجموعه روی انتخاب زمانی محدود | تاریخچه/فیلتر دوره و پوشش داده مثل قرارداد کامل نشده |
| سلامت/Recovery | profile با condition و activity observation | sleep/labs/recovery/health history مسیر مستقل غایب؛ نباید تشخیص یا سنجش بالینی ادعا شود |

## ۸. قابلیت‌های جدید درست و چیزهایی که نباید از دست بروند

این بخش وجود کد و schema و قرارداد را گزارش می‌کند، نه تأیید عملی از حساب اصلی.

| قابلیت | پیاده‌سازی مشاهده‌شده | حد و شرط |
|---|---|---|
| landing و guest | معرفی عمومی و sample read-only، مسیر login | Guest باید فیک و از حساب اصلی جدا بماند؛ تصویرها و جریان کار محصول هنوز محدود |
| identity | Cloudflare Access و حساب جدا username/password؛ onboarding | audit زنده register/login و دو کاربر انجام نشده |
| D1 | fa_log با owner/id/rev/state/payload/source/updated، identity, sessions | log مشترک JSON ≠ مدل دامنه نرمالایز |
| draft/review | approve صرفاً revision تأییدشده، discard و history | bind payload/revision و خطای stale در قرارداد و کد؛ پذیرش نهایی باید توسط مالک باشد |
| R2 | owner-scoped metadata/digest و private files | هزینه و quota واقعی، restore فایل‌ها و اسکن امنیتی بررسی جداگانه می‌خواهد |
| file compression | `files.js` WebP و PDF flattened، حداکثر 8 MiB در editor | flatten می‌تواند متن قابل جست‌وجو/نسخه اصلی PDF را از بین ببرد؛ retention و کیفیت برای AI نیاز به تست |
| import/export | JSON backup/restore؛ Google/Samsung health formats | فایل‌های R2 داخل JSON نیستند؛ restore test و roundtrip لازم است |
| MCP | OAuth و endpoint با ۹ ابزار (بخش ۹) | write در draft و approval در وب؛ broad CRUD domain هنوز موجود نیست |
| share | fa_members/fa_grants، invitation، read-only scoped | اشتراک خصوصی/پس گرفتن دسترسی؛ تست دو کاربر نیاز به اثبات |
| notifications | fa_events و triggerهای دعوت، ثبت، draft، update | inbox/notification درون اپ؛ معادل push/wearable نیست |
| admin | فعال‌سازی، گزارش حساب‌ها/traffic/events و search setup | UI در dialogهای تنظیمات، dashboard مستقل ادمین کامل نیست |
| telemetry | daily aggregate hits by device/OS/country/page/referral | hit ≠ unique user؛ no visitor ID، DNT/GPC و bot filter تقریبی؛ documented |
| research | consent جدا AI/catalog default off، aggregate min 10 accounts، محدودیت contribution و rounding | raw health data نباید با ادعای anonymized منتشر شود؛ re-identification risk؛ هیچ train خودکار فعلی |
| Search Console | verification tag، sitemap، CSV/service account config | اتصال واقعی property و داده GSC بررسی نشده؛ Search Console ثبت‌نام/تأیید می‌خواهد |
| تنظیمات | theme، profile، goals، backup، sharing، MCP، source/license | وجود controls با صفحه مستقل Settings متفاوت است |
| PWA | manifest، SW public navigation fallback | offline CRUD/sync، logout و device install آزموده نشده |
| attribution | attribution/license در repo و UI | coverage تمام assetها و مجوز تجاری نیاز به ممیزی حقوق تک‌تک دارد |

## ۹. فانکشن‌ها، API و داده فعلی

### قرارداد داده فعلی

`server/live.sql` به جای جداول تخصصی تغذیه/تمرین، یک جدول versioned `fa_log` با payload JSON و جدول‌های identity, sessions, files, admin, members, grants, events, traffic, research/research_audit, search/search_setup دارد. این معماری به سرعت انواع مختلف رکورد را پشتیبانی کرده، ولی جداسازی reference/transaction، foreign keyهای Meal/Item و Exercise/Set و relations به source، provenance، version و targets را مدل نکرده است.

| kind | ساختار نماینده | کمبود کلیدی نسبت به قبل |
|---|---|---|
| meal | date,time,name,mealType,portion,grams,kcal,protein,carbs,fat,fiber,sugar,sodium,brand,estimated,foodId,version,notes,raw | Meal ID مستقل، food version مرجع، واحد و تبدیل، micronutrients، source/confidence |
| water | date/time,ml,notes,raw | original unit/volume، source/confidence |
| workout | name/minutes/end/kcal/HR/device/cardioLoad/zoneMinutes/zones، exercises[] | Workout/Movement/Set entities، routine، time/energy provenance |
| activity | name/minutes/steps/km/kcal/device/HR | Activity ID/version و MET، link به مشاهده دستگاه |
| profile | مشخصات و health profile | تاریخچه structured health، consent و migration فیلدها |
| body | heightCm,kg,bmi,fatPercent,muscleKg,waterPercent,visceral,bmr,boneKg,proteinPercent,age,score,device | conditions، body type، ideal weight، نمودار مستقل |
| goals | sets/kcal/ml/protein/fiber/kg | تاریخچه هدف جزئی، effective date/reason |
| day | status | وضعیت independent برای nutrition/water/activity |

### ابزارهای MCP زنده

از مسیر واقعی server/live.mjs، نه نمونه قدیمی server/mcp.mjs که نمونه prototype بوده است.

| ابزار | کارکرد | مرز |
|---|---|---|
| read_profile | خواندن profile | تابع مجوز profile |
| read_goals | خواندن goals | هدف‌های لاگ‌شده |
| list_drafts | فهرست draftها | بدون approval |
| read_range | بازه رکوردها | scope حساب و محدودیت |
| search_food_history | lookup تاریخچه | نه Food Master |
| stage_measurement | draft اندازه‌گیری | بدون commit خودکار |
| save_draft | ساخت draft | نیاز به review |
| review_draft | خواندن draft و revision | کاربر هنوز باید تأیید کند |
| read_day | خلاصه/رکورد روز | مدل دامنه فعلی |

اسناد قدیمی‌تر prototype ممکن است API متفاوت داشته باشند. ابزارهایی مانند search canonical foods/exercises، plan/routine، meal grouping، per-set update، source lookup، granular dedup یا image-assisted workout confirmation در MCP زنده فعلی در فهرست ابزارها دیده نشدند. اصل تأیید اجباری برای ثبت تمرین باید حفظ شود. نمونه/guest نباید به حساب اصلی منتقل شود.

## ۱۰. وضعیت مهاجرت واقعی

تعداد واقعی رکوردهای شخصی از این نسخه کنار گذاشته شده است.

در `ROADMAP.md` normalized reference catalog، backup/restore و private migration rehearsal همچنان unchecked هستند. هیچ شاهد reconciliation کامل همه منابع، نمونه واقعی هر تاریخ، نسخه‌های غذایی و روابط legacy IDs در این ممیزی پیدا نشد. وجود D1 به‌تنهایی هیچ تضمینی برای migration نمی‌دهد. از روی Guest نمی‌توان نتیجه گرفت دیتای شخصی حذف شده یا وارد نشده؛ داده خصوصی بررسی نشده است.

حداقل معیار اثبات حفظ داده: snapshot بدون تغییر، شمارش per table/version، mapping شناسه‌ها و source، valid FK، replay بدون رکورد تکراری، تطبیق نمونه‌های جمع‌شده و day status، تبدیل زمان و تاریخ‌های گذشته، بررسی duplicate wearable/session، backup/restore با فایل‌ها، ثبت اختلاف‌های محاسباتی و تأیید صریح کاربر پیش از cutover. این‌ها معیار ممیزی آینده‌اند، نه کار اجرایی انجام‌شده.

## ۱۱. رجیستر شکاف‌ها برای تصمیم بعدی (نه دستور اجرا)

| اولویت | شکاف | معیار بسته شدن |
|---|---|---|
| P0 | FitAtlas به عنوان جایگزین دو سیستم، feature parity ندارد | هر جریان اصلی قدیمی معادل تست‌شده یا دلیل روشن حذف داشته باشد |
| P0 | مرجع‌ها و تراکنش‌ها هنوز مدل دامنه تخصصی ندارند | حفظ version/ID/source و رابطه meal-item/workout-set |
| P0 | میانگین، day completion و انرژی رفتار تاریخی را حفظ نکرده‌اند | تست کامل/ناقص/ناموجود، historical targets، dedup energy |
| P0 | داده واقعی مهاجرت‌شده اثبات نشده | reconciliation از تمام منابع و گزارش اختلاف |
| P0 | تنظیمات popup و نبود مسیر Nutrition/Plan/Library/History | مقصدهای مستقل و تست workflow روی موبایل |
| P0 | ابزار ثبت غذا و ورزش فرم یکسان | journey مستقل غذا با lookup و meal؛ تمرین با picker، ست، مرور و تأیید |
| P1 | Body Metrics و Health مستقل نیستند | نمودار ترکیب بدن، conditions، نمایش واقعیت در برابر تخمین |
| P1 | atlas visual fallback شکست خورد | نمایش front/back بدون WebGL، muscle map با مرجع حرکت |
| P1 | MCP محدود به logهای عمومی و history | ابزارهای domain-aware با review و receipt پایدار |
| P1 | عدم اثبات import/export دستگاه و تطبیق رکورد | roundtrip همراه با units، time و dedup |
| P1 | validation حریم خصوصی و admin | دو حساب، share scope، revoke، R2، logout، consent و aggregate verification |
| P1 | backup بدون فایل و recovery/offline | تست restore کامل و از بین نرفتن draft |
| P2 | camera/ML/coaching/native widgets | ارزیابی feasibility جداگانه برای PWA یا companion، بدون وعده parity غیرمستند |
| P2 | avatar شخصی و نمایش تغییرات | رضایت جداگانه، retention، کیفیت، نمایش عدم قطعیت |

## ۱۲. حکم نهایی ممیزی

- دو محصول قبلی در دامنه خود ابزارهای تخصصی بودند. محصول nutrition یک کنسول تعامل با داده غنی و جداول مرجع بود؛ Android یک workflow عملی انجام تمرین با state، catalog، personalization و history داشت.
- FitAtlas فعلی ویژگی‌های مهم زیرساختی جدید دارد، ولی تبدیل چهار screen منتخب به یک محصول روزمره با fidelity قبلی انجام نشده است. مسیرهای اصلی غذا و تمرین و مدیریت داده نباید از روی editor عمومی تعریف شوند.
- مشکل صرفاً شباهت بصری نیست. قرارداد داده و مدل رفتاری، صفحه‌ها، کنترل‌ روز/هدف/مرجع، و محاسبات به‌طور مشخص قابل ردیابی و ناقص هستند.
- بخشی از قابلیت‌های قبلی نیز محدودیت واقعی داشتند (داشبورد قدیمی read-only، snapshot ناقص، برخی fallbackهای داده بدن، Android وابسته به device برای camera/Health Connect و عدم پشتیبانی nutrition). این‌ها به عنوان قابلیت سالم یا الزام انتقال عین‌به‌عین ثبت نشده‌اند.
- در این مرحله هیچ پیاده‌سازی، redesign، deployment، migration یا اصلاح داده انجام نشده. اسناد ۱ و ۲ inventory مستقل از سلیقه ظاهری هستند؛ این سند فقط baseline اختلاف، شاهد و معیار مقایسه است.


## ۱۳. پیوست — نمایه توابع FitAtlas فعلی (production)

نمایه استخراج‌شده از declarationهای نام‌دار در سورس بررسی‌شده. عدد پس از هر نام، شماره خط در snapshot است. این نمایه برای ردیابی و بررسی بعدی است و فراخوانی‌ها، lambdaهای بی‌نام و تمام callbackهای inline را شامل نمی‌شود.

تعداد declaration بازیابی‌شده با این الگو: 138 در 6 فایل.

- `atlas.js` (9): `mount:6`, `$:7`, `paint:17`, `choices:40`, `load:54`, `cloth:124`, `start:166`, `draw:179`, `fail:237`
- `files.js` (2): `encode:1`, `convert:10`
- `health.js` (15): `num:6`, `stamp:12`, `convert:54`, `parseFile:174`, `parseHealth:193`, `process:198`, `iso:269`, `exercise:272`, `healthExport:285`, `all:288`, `write:290`, `start:339`, `instant:385`, `exercisePoints:398`, `offset:420`
- `main.js` (79): `$:2`, `esc:16`, `btn:23`, `notify:43`, `fail:48`, `api:52`, `shift:76`, `fmt:78`, `dateList:83`, `sample:84`, `refresh:139`, `sum:154`, `val:158`, `avg:159`, `day:163`, `chart:191`, `y:197`, `groups:262`, `moveLine:272`, `render:288`, `ring:319`, `stat:375`, `entry:384`, `dialog:694`, `getProfile:710`, `latestValue:711`, `landing:768`, `authPage:800`, `login:812`, `base64url:822`, `newSalt:827`, `proof:828`, `credentials:852`, `wizard:891`, `collectStep:939`, `start:944`, `settings:960`, `block:961`, `changePassword:1045`, `restore:1070`, `consent:1122`, `norm:1213`, `fields:1220`, `movement:1286`, `values:1296`, `editor:1310`, `preview:1421`, `fresh:1469`, `signalChange:1484`, `when:1505`, `groupLabel:1511`, `profileButton:1515`, `community:1521`, `line:1523`, `alerts:1562`, `launchDownload:1584`, `tabs:1593`, `ranges:1607`, `bars:1616`, `trendChart:1641`, `trafficPanel:1675`, `list:1679`, `searchReport:1727`, `total:1728`, `googleImport:1776`, `number:1786`, `groupsPanel:1817`, `dataPolicy:1853`, `adminPanel:1860`, `summary:1886`, `displayData:1900`, `viewShare:1916`, `renderShared:1930`, `exchange:1970`, `prepareImport:1982`, `showBatch:2010`, `importRows:2063`, `downloadHealth:2092`, `action:2108`
- `server/live.mjs` (24): `base:10`, `random:15`, `hash:16`, `json:23`, `check:25`, `idOK:28`, `shape:45`, `validate:78`, `values:88`, `callbacks:141`, `decode:148`, `route:247`, `q:256`, `read:259`, `save:269`, `lookup:281`, `cookie:443`, `allowed:587`, `latest:588`, `list:595`, `write:606`, `normalize:720`, `admin:818`, `unread:820`
- `server/metrics.mjs` (9): `dayAt:3`, `classify:12`, `dimensions:15`, `countView:75`, `traffic:85`, `permissions:116`, `research:124`, `storeSearch:144`, `syncSearch:180`
