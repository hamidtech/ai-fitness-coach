# بررسی مرجع تغذیه و مدل تاریخی

> نسخهٔ عمومی برای مقایسهٔ محصول. بخش‌های حاوی ارجاع خصوصی و دادهٔ شخصی برای انتشار حذف یا خلاصه شده‌اند. شواهد مربوط به زمان ممیزی هستند.


**تاریخ ممیزی:** ۸ دی ۱۴۰۵ / ۲۹ دسامبر ۲۰۲۶  
**نوع سند:** توصیف وضع موجود و منطق تاریخی برای حفظ در مهاجرت  

## ۱. مبنای شواهد

گردش‌های رابط، محاسبات و ۱۳ برگهٔ داده با دسترسی مجاز در ممیزی قبلی بررسی شدند.

سطوح شواهد در این سند: «زنده» یعنی مشاهده رابط واقعی، «کد» یعنی وجود پیاده‌سازی در سورس، «شیت» یعنی مشاهده ساختار یا فرمول، «فرایند» یعنی دستورالعمل کاربر یا Handoff. سلامت عملکرد هر مسیر در تمام شرایط تضمین نشده است. هیچ ورود غذا/ویرایش/آزمایش تخریبی انجام نشد.

## ۲. محصول واقعی چه بود؟

محصول دو لایه داشت. ChatGPT اپراتور ثبت، اصلاح و غنی‌سازی اطلاعات غذایی و فعالیت بود. Google Sheets پایگاه ساختاریافته و موتور محاسبات بود. وب‌سایت کنسول بررسی نتایج و مرجع‌ها بود. علت رضایت کاربر صرفاً رنگ و ظاهر نیست؛ یک مدل دقیق داده با روز، وعده، مرجع، هدف، کیفیت و تاریخچه در یک رابط خوانا منعکس شده بود.

```mermaid
flowchart TD
  A["متن، عکس، گزارش غذا یا ترازو"] --> B["ChatGPT؛ تحلیل، تطبیق و تأیید"]
  B --> C["Sheets؛ مرجع‌ها و تراکنش‌ها"]
  C --> D["Meal/Daily Summary و Dashboard"]
  D --> E["API فقط‌خواندنی"]
  E --> F["Overview و Details"]
```


## ۳. معماری اطلاعات و نقشه صفحات

| شناسه | مقصد | محتوای اصلی | رفتار و تعامل | شاهد |
|---|---|---|---|---|
| N01 | Overview | وضعیت روز، وزن/هدف، دو حلقه کالری و فعالیت، خلاصه قابل فهم | Today / This week؛ انتخاب روز؛ Refresh؛ رفتن به ثبت غذا | app/page.tsx, daily-gauges.tsx؛ زنده |
| N02 | Details → Nutrition | اهداف همان روز، اختلاف کالری، پروتئین، بشقاب و حرکت روز، برنامه فعال، ماکروها، وعده‌ها، آب و کیفیت داده | رسیدن از خلاصه به جزئیات بدون تغییر تاریخ؛ Food details؛ انتخاب وعده؛ بررسی روند | page.tsx؛ زنده |
| N03 | Details → Body | وزن Zepp، BMI، چربی و وزن هدف، نمودار اندازه‌گیری/میانگین/مسیر، Goal status، مدل 3D و شاخص‌های ترکیب بدن | بازه ۷/۱۴/۳۰/همه؛ انتخاب روز؛ آخرین اندازه‌گیری حداکثر تا روز انتخابی؛ چرخش و زوم | page.tsx, body-model.tsx؛ زنده و کد |
| N04 | Details → Activity | قدم، جلسه، مدت، انرژی، کالری و فعالیت، برنامه راه‌رفتن تاریخی، نمودار فعالیت | Combined / Duration / Energy؛ بازه و tooltip؛ نام و شدت فعالیت | activity-chart.tsx؛ زنده و کد |
| N05 | Food master | مرجع قابل جست‌وجو، کارت هر غذا شامل انرژی، ماکرو، ریزمغذی و منبع | نام فارسی/انگلیسی/alias/ID؛ نوع؛ مرتب‌سازی؛ فقط ریزمغذی؛ بارگذاری ۳۰ مورد دیگر | FoodMasterView؛ زنده |
| N06 | Activity master | مرجع فعالیت و برآورد انرژی | انتخاب وزن/مدت، فیلتر دسته، جست‌وجو، مرتب‌سازی MET، نشان قابلیت ثبت | ActivityMasterView؛ زنده |
| N07 | Meal Plate dialog | نمای تمام روز یا جزئیات وعده‌ها | تفکیک نوع و Meal ID، اقلام، مقدار، واحد و کالری؛ Escape و بازگرداندن focus | MealPlate؛ کد |
| N08 | Date picker | تقویم میلادی و شمسی، روزهای دارای داده و طیف نسبت کالری به هدف | روز قبل/بعد، ماه، نوع تقویم، بازگشت به امروز | date-picker.tsx؛ کد |
| N09 | Activity chart lab | مسیر تست مستقل نمودار، نه منوی کاربر | empty / single / sparse / 14-day؛ حالت نمودار در query URL | app/activity-chart-lab/page.tsx؛ کد |
| N10 | Loading / sync | ابزار بارگذاری اولیه، وضعیت اتصال، عمر snapshot | fallback، refresh، نمایش آخرین تغییر منبع در برابر آخرین fetch | page.tsx؛ زنده |

ناوبری دسکتاپ در Details دارای rail مستقل سمت چپ (و در RTL سمت مقابل) با گروه Daily views و Masters است. موبایل همان پنج مقصد را در dock پایین با کنترل‌های جداگانه، آیکون و برچسب مقصد فعال عرضه می‌کند. Overview برای کار سریع عمداً خلوت است. نسخه خواندن روزانه و نسخه بررسی جزئیات دو سطح یک محصول هستند. مرجع غذا و مرجع فعالیت داخل یک مدال یا فهرست رکوردهای روز گم نمی‌شوند.

## ۴. UX و زبان طراحی

| سطح | قرارداد قبلی | اهمیت |
|---|---|---|
| سلسله مراتب | نام محصول و وضعیت منبع در topbar؛ عنوان روز، کنترل تاریخ و عملیات در یک ناحیه؛ سپس metric و نمودار | کاربر قبل از داده می‌داند به کدام روز و کدام سطح نگاه می‌کند |
| طراحی | سطوح خنثی روشن و تیره، رنگ آبی برای عملیات و انتخاب، رنگ سلامت برای وضعیت | کارت‌ها وظیفه مشخص دارند و همه عناصر یک شدت بصری ندارند |
| تایپوگرافی | Geist و Vazirmatn self-hosted با مجوز OFL؛ اعداد tabular؛ مستند اندازه و وزن متن | خوانایی فارسی، عدد و رابط انگلیسی |
| تاریخ | روز انتخابی مشترک، تاریخ دو تقویم، امروز، تاریخ‌های دارای داده، رنگ وضعیت کالری | ناوبری تاریخی سریع |
| ترجمه | en/fa، تعیین lang/dir روی root، نگهداری ترجیح، ترجمه واحدها و نام اقلام | زبان داده با زبان پوسته قابل تفکیک است |
| موبایل | dock با safe area، کنترل روز فشرده، حذف توضیحات تکراری، محافظت در برابر overflow | استفاده در گوشی به‌عنوان ابزار روزمره |
| دسترسی‌پذیری | skip link، aria-label/pressed/current، خلاصه نمودار، کنترل صفحه‌کلید، focus و Escape مدال | اطلاعات فقط وابسته به رنگ یا ماوس نیست |
| حرکت | احترام به reduced-motion؛ نمودار در تغییر مکرر بازه دوباره انیمیشن تزئینی نگیرد؛ مدل روی تعامل/resize رندر شود | کاهش اصطکاک و GPU |
| حالت‌ها | Loading، fresh، stale، error، no data؛ cache و fallback | عدم مخفی‌کردن کیفیت داده |
| الگوی افشا | نمودار/خلاصه ابتدا، ریز وعده یا جزئیات هنگام درخواست | مدیریت تراکم اطلاعات |


## ۵. Nutrition و ثبت غذا — جزئیات عملکردی

### ۵.۱ مدل مرجع و تراکنش
Food_Master: یک ID پایدار، نسخه و فعال‌بودن، نام در دو زبان، aliasها، نوع، برند، مدل، بارکد، مقدار/واحد پایه، serving و وزن آن، مواد مغذی، منبع، اعتبار، confidence، user verification و زمان تغییر. تغییر ارزش مرجع نسخه قبلی را از تاریخچه حذف نمی‌کند. Intake_Log: هر قلم یک ردیف، Meal ID مشترک برای اقلام یک وعده، امکان چند وعده هم‌نوع در ساعت متفاوت، نسخه غذا و snapshot مواد مغذی در زمان مصرف. مقدار واردشده و وزن تخمینی، روش تبدیل، برآورد/اطمینان، منبع، متن اصلی، ورودی، اصلاح و زمان ثبت جدا هستند.

### ۵.۲ گردش واقعی ثبت (فرایند ChatGPT/Sheet)
۱. تعیین تاریخ و ساعت و نوع وعده؛ ۲. شکستن متن به اقلام؛ ۳. تطبیق با نام و alias و مرجع؛ ۴. تعیین مقدار و واحد واقعی و تبدیل وابسته به خود غذا به گرم/میلی‌لیتر؛ ۵. اگر مورد جدید است، ساخت مرجع معتبر با نام اصلی و ثبت شواهد/درجه اطمینان؛ ۶. محاسبه مقادیر مصرفی به نسبت مقدار مرجع و ثبت snapshot؛ ۷. گروه‌بندی اقلام با Meal ID؛ ۸. اصلاح همان رکورد و ثبت Change Log در صورت تغییر؛ ۹. تکمیل روز با اعلام صریح کاربر. مرحله پردازش ورودی متنی و تصویری در گذشته خارج از وب بود؛ قابلیت محاسبه خودکار در UI ادعا نمی‌شود.

انواع وعده: Breakfast, Morning Snack, Lunch, Afternoon Snack, Dinner, Late Night. واحد: گرم، لیتر، میلی‌لیتر، عدد، برش، لیوان، کف دست، بسته، ملاقه، قاشق غذا/چای، کفگیر و واحدهای اختصاصی خوراک. یک قاشق روغن، برنج یا خورش وزن یکسان ندارد. داده تخمینی با قطعی و داده غایب با صفر یکسان نیست.

### ۵.۳ نمایش روز و جزئیات
- انتخاب روز باعث بازیابی daily point و غذا/فعالیت همان تاریخ می‌شود. روز فاقد داده وضعیت و علامت مخصوص دارد.
- متریک روز شامل هدف معتبر، مقدار ثبت شده/باقی‌مانده/اختلاف، پروتئین، کربوهیدرات، چربی، آب و وضعیت روز است. در Overview فقط متریک‌های خلاصه ظاهر می‌شوند.
- Meal Plate: نمایش توزیع وعده‌ها، درصد از هدف، تفکیک چند وعده، نام و مقدار و kcal هر قلم؛ در صورت نبود خلاصه بومی، fallback از raw meal items. نمایش نام و واحد به زبان انتخابی و حفظ نام فارسی اصلی.
- Macro: برای مواد با هدف، مقدار و marker هدف؛ برای مواد بدون هدف، بدون اختراع هدف.
- صفحه master از `app/master-data.ts` تغذیه می‌شود و refresh داشبورد به معنی refresh این snapshot نیست. فیلتر فقط دارای micronutrients، نمایش اعتماد و منبع و مبنای واحد از ویژگی‌های موجود است.

## ۶. موتور محاسبات شیت (واقعاً خوانده شده)

| محاسبه | رفتار مشاهده‌شده در فرمول |
|---|---|
| تقویم | SEQUENCE از Start_Date تا بیشینه امروز+۳۶۵، پایان هدف و آخرین تراکنش‌ها؛ تبدیل شمسی |
| تکمیل | بدون Intake → خالی؛ هر Incomplete غالب است؛ سپس Unconfirmed؛ فقط همه Complete → Complete |
| مواد مغذی | SUMIF هر فیلد Intake_Log به تفکیک تاریخ؛ اگر هیچ سلول غیرخالی نیست مقدار خالی |
| هدف تاریخی | LOOKUP تاریخ در Target_History → آخرین هدف مؤثر؛ fallback به Config |
| اختلاف/باقی‌مانده | مصرف منهای هدف و هدف منهای مصرف؛ در فقدان kcal خالی؛ نسبت مصرف/هدف |
| وعده | UNIQUE Meal ID؛ اطلاعات نوع/ساعت/تاریخ از اولین سطر؛ TEXTJOIN اقلام؛ تعداد و SUMIF kcal/پروتئین/کرب/چربی/فیبر؛ درصد انرژی وعده با هدف همان تاریخ |
| شمار وعده | COUNTUNIQUEIFS با Meal ID غیرخالی؛ تکرار Lunch مشکلی ایجاد نمی‌کند |
| کالری ۷روزه | فقط Complete و kcal غیرخالی در روزهای d-6..d؛ روزهای ناقص در میانگین وارد نمی‌شوند |
| وزن روز | آخرین وزن غیرخالی همان تاریخ؛ میانگین ۷ روز روی اندازه‌گیری‌های واقعی |
| مسیر هدف | تابع خطی تکه‌ای با تاریخ/وزن شروع پروژه یا فاز و هدف تاریخی؛ بعد از تاریخ هدف خالی؛ پیش‌بینی بالینی نیست |
| pace موردنیاز | اختلاف وزن روز تا target تقسیم بر روزهای باقیمانده × ۷؛ کف صفر؛ بعد از هدف/بدون وزن خالی |
| pace مشاهده‌شده | منفی شیب SLOPE در پنجره ۲۱ روزه ×۷؛ حداقل ۵ مورد وزن معتبر |
| TDEE تاریخی | حداقل ۱۰ روز Complete با کالری در پنجره ۱۴ روزه و حداقل ۵ وزن در ۲۱ روز و pace موجود؛ سپس میانگین کالری روزهای کامل + pace × Config.Energy_per_kg_Approx / ۷ |
| آب | SUMIF Volume_ml و تبدیل به لیتر؛ مستقل از روز کامل؛ No Data/Logged |
| فعالیت | شمار Session_ID یکتا، مجموع مدت، مسافت، قدم، انرژی canonical، دسته Walking/Cycling/Gym/Strength/Cardio، شدت Moderate/Vigorous؛ None هنوز در فرمول مستقل پیاده‌سازی نشده |
| کیفیت | وضعیت Intake + وضعیت آب و فعالیت؛ روز ناقص/تأییدنشده از calibration خارج |
| Freshness | بیشینه timestamp تغییر/ویرایش Intake، Water، Activity، Body، Target و Masterها؛ جدا از زمان fetch |

**نکته مهم:** این قوانین، به‌ویژه تنظیمات تاریخی اهداف، به عنوان قواعد موجود مستندسازی شده‌اند. توصیه سلامت جدید نیستند و انتقال نباید خودکار هدف تازه‌ای فعال کند. آستانه‌های تنظیمات باید از مقادیر نسخه‌دار خوانده شوند.

ناهمخوانی‌های واقعی: در Meal_Summary جمع SUMIF می‌تواند وقتی همه اقلام یک ماده خالی‌اند صفر بازگرداند. در Daily_Summary برای یک روز دارای Intake، وعده غایب به صفر می‌رسد؛ تفکیک نبود وعده/عدم ثبت باید حفظ و دقیق‌تر شود. در Activity_Data_Status فرمول فقط Logged/No Data دارد؛ عدم ورزش صریح هنوز جدا نیست. پروتئین از Config فعلی خوانده می‌شود، برخلاف کالری که تاریخچه هدف دارد. این‌ها ریسک مهاجرت هستند و اصل null و تاریخ‌مندی را باید تقویت کرد.

## ۷. فعالیت، نمودار و برنامه


EnergyBalancePanel محاسبه delta و بودجه و نمایش کالری/فعالیت؛ دو حلقه در یک gauge، هدف فعالیت optional، هفته شنبه تا جمعه، مجموع هدف فقط روزهای دارای ثبت کالری، شمار روزهای دارای داده. کد قدیمی در متن مازاد کالری را با انرژی فعالیت مقایسه و در صورت نیاز زمان یک فعالیت از سه گزینه مرجع کم‌شدت را تخمین می‌زند. **این رفتار تاریخی باید از نظر ایمنی و دوباره‌شماری انرژی بازنگری شود و به‌عنوان توصیه جبرانی یا الزام ورزش منتقل نشود.**

TrendChart مسیر kcal، weight و water، خط واقعی، میانگین و مسیر هدف؛ تفکیک نقاط null به segment، tooltip با pointer/focus/arrow keys. ActivityChart حالت combined/duration/energy، نمایش دقیقه و انرژی از مقیاس‌های مستقل، tooltip، پیوند shareable به حالت، آزمون شکل داده کم/خالی. برنامه فعال historical شامل phase، review date، بودجه هفته، رنج روز عادی/اجتماعی، رنج پروتئین/فیبر، تعداد وزن‌کشی، قاعده رستوران و فعالیت بود. در سند حاضر مقادیر نسخه‌ شخصی برنامه دوباره به‌عنوان هدف جدید چاپ نشده‌اند.

## ۸. Body / Zepp Life

- Body_Composition یک رویداد اندازه‌گیری مستقل با شناسه، تاریخ و ساعت، Device و شرایط اندازه‌گیری است؛ ۱۴ شاخص شامل وزن، BMI، fat pct، muscle mass، water، protein، visceral rating، BMR، bone mass، physical age، ideal weight، type، score و فیلدهای ورودی.
- UI مدل تعاملی مرد از BodyApps Viz (LGPL-3.0) و legacy geometry/morph targets را لود می‌کند. drag/zoom، callout چربی تنه، عضله بالاتنه، چربی احشایی شکم و استخوان؛ شاخص‌های کل بدن کنار شکل، نه نسبت داده‌شده به عضو خاص. مدل یک نقشه آناتومیک است؛ شکل واقعی فرد از ترازو استنباط نمی‌شود.
- انتخاب آخرین reading در تاریخ انتخابی یا قبل از آن؛ تاریخ واقعی reading کنار نمودار. بخش هدف، pace، 7d weight average، goal path و TDEE baseline/observed و معیار داده لازم.
- منطق API در bodyHistory خواندن readings، ادغام snapshot و داده زنده، timestamp. خطر: mergeBodyReading از fallback در تاریخ متفاوت می‌تواند فیلدهای قدیمی را به یک reading تازه منتسب کند. نباید به‌عنوان داده اندازه‌گیری جدید پذیرفته شود.
- مدل 3D روی دستگاه واقعی و انطباق جداگانه تمام calloutها در این ممیزی آزمایش نشده؛ وجود کد و مشاهده متن/UI تأیید شده است.

## ۹. مسیر فنی و صلاحیت داده

| لایه | فایل/قرارداد |
|---|---|
| Presentation | Next/Vinext، React و TypeScript؛ CSS semantic tokens؛ app/page.tsx |
| قرارداد | app/data-snapshot.ts شامل DailyPoint, MealItem, MealSummary, ActivityItem, BodyCompositionPoint, NutritionSnapshot |
| Localization | app/localize.tsx, meal-display.ts؛ نگهداری theme/language، تبدیل اسکریپت و unit؛ date-picker |
| مدل | app/body-model.tsx؛ asset هش‌دار، مجوز LGPL |
| QA | tests/bodyapps-asset.test.mjs, chart-contract, gauge-contract, gauge-render, rendered-html و backend/tests/test_transformers.py؛ مسیر lab. نتایج تست‌های قدیمی ادعاهای مستند پروژه‌اند، در این ممیزی اجرا نشده‌اند |

### حریم خصوصی
داده‌های سلامت، تصاویر و نسخه‌های محلی باید به صاحب حساب محدود بمانند.

## ۱۰. موجودی تاریخی و ردیابی

شمارش و محتوای واقعی دفتر شخصی در نسخهٔ عمومی درج نشده است.

## ۱۱. قرارداد نگهداری در مهاجرت

تمام IDs سابق، نسخه‌ها، منابع، فرمول‌ها، داده خام و اسناد، تأیید/عدم قطعیت، واحد و تخمین، تاریخ شمسی/میلادی/ساعت، هدف مؤثر و Change Log باید در snapshot قابل ردیابی حفظ شوند. خروجی جدید باید معادل داده‌های Summary را با reconciliation بازسازی کند. داده آینده با روز بدون ثبت تفاوت دارد. شیت catch-up نباید خودکار حذف یا تأیید شود. داده‌های سلامت و محاسبه واقعی از نمونه مهمان جدا باشند.

## پیوست A — سرستون‌های دقیق مشاهده‌شده

### Food_Master (44 فیلد)

`Food_ID`، `Food_Version`، `Is_Active`، `Food_Name_FA`، `Food_Name_EN`، `Aliases_FA`، `Aliases_EN`، `Food_Type`، `Brand`، `Product_Variant`، `Barcode`، `Base_Amount`، `Base_Unit`، `Serving_Name_FA`، `Serving_Amount`، `Serving_Unit`، `Serving_Weight_g`، `Calories`، `Protein_g`، `Carbs_g`، `Fat_g`، `Fiber_g`، `Sugar_g`، `Added_Sugar_g`، `Saturated_Fat_g`، `Trans_Fat_g`، `Sodium_mg`، `Cholesterol_mg`، `Potassium_mg`، `Calcium_mg`، `Iron_mg`، `Source_ID`، `Source_Tier`، `Source_Name`، `Source_URL`، `Source_Language`، `Evidence_Type`، `Source_Checked_At`، `Source_Published_Or_Updated_At`، `Confidence`، `User_Verified`، `Notes`، `Created_At`، `Updated_At`

### Activity_Master (27 فیلد)

`Activity_ID`، `Activity_Version`، `Is_Active`، `Activity_Name_FA`، `Activity_Name_EN`، `Aliases_FA`، `Aliases_EN`، `Activity_Category`، `Activity_Subcategory`، `Default_Intensity`، `MET_Value`، `MET_Type`، `Compendium_Code`، `Requires_Duration`، `Distance_Applicable`، `Steps_Applicable`، `Heart_Rate_Applicable`، `Strength_Details_Applicable`، `Energy_Estimation_Method`، `Source_ID`، `Source_Name`، `Source_Tier`، `Source_Checked_At`، `Confidence`، `Notes`، `Created_At`، `Updated_At`

### Intake_Log (32 فیلد)

`Log_ID`، `Date`، `Persian_Date`، `Meal_ID`، `Meal_Type`، `Meal_Time`، `Day_Status`، `Food_ID`، `Food_Version`، `Food_Name_FA_Snapshot`، `Brand_Snapshot`، `Quantity`، `Unit`، `Estimated_Weight_g`، `Portion_Method`، `Is_Estimated`، `Confidence`، `Calories`، `Protein_g`، `Carbs_g`، `Fat_g`، `Fiber_g`، `Sugar_g`، `Added_Sugar_g`، `Saturated_Fat_g`، `Sodium_mg`، `Source_ID`، `Raw_Input`، `Input_Type`، `Notes`، `Logged_At`، `Edited_At`

### Meal_Summary (13 فیلد)

`Date`، `Persian_Date`، `Meal_ID`، `Meal_Type`، `Meal_Time`، `Food_List_FA`، `Item_Count`، `Calories`، `Protein_g`، `Carbs_g`، `Fat_g`، `Fiber_g`، `Percent_of_Daily_Calorie_Target`

### Daily_Summary (49 فیلد)

`Date`، `Persian_Date`، `Day_Status`، `Total_Calories`، `Target_Calories`، `Calorie_Difference`، `Calories_Remaining`، `Calorie_Target_Percent`، `Protein_g`، `Protein_Target_g`، `Carbs_g`، `Fat_g`، `Fiber_g`، `Sugar_g`، `Added_Sugar_g`، `Saturated_Fat_g`، `Sodium_mg`، `Breakfast_Calories`، `Morning_Snack_Calories`، `Lunch_Calories`، `Afternoon_Snack_Calories`، `Dinner_Calories`، `Late_Night_Calories`، `Meal_Count`، `Weight_kg`، `Weight_7d_Avg`، `Calories_7d_Avg`، `Goal_Path_Weight`، `Actual_vs_Goal_Path_kg`، `Current_Required_Pace_kg_week`، `Observed_Pace_kg_week`، `Estimated_TDEE`، `Data_Quality_Flag`، `Water_Logged_ml`، `Water_Logged_L`، `Water_Data_Status`، `Activity_Data_Status`، `Activity_Session_Count`، `Activity_Duration_Min`، `Walking_Duration_Min`، `Cycling_Duration_Min`، `Gym_Duration_Min`، `Strength_Duration_Min`، `Cardio_Duration_Min`، `Moderate_Activity_Min`، `Vigorous_Activity_Min`، `Activity_Energy_Estimated_kcal`، `Steps_Logged`، `Distance_Logged_km`

### Body_Composition (21 فیلد)

`Measurement_ID`، `Date`، `Time`، `Device`، `Weight_kg`، `BMI`، `Body_Fat_pct`، `Muscle_Mass_kg`، `Water_pct`، `Protein_pct`، `Visceral_Fat_Rating`، `BMR_kcal`، `Bone_Mass_kg`، `Physical_Age`، `Ideal_Weight_kg`، `Body_Type`، `Health_Score`، `Measurement_Condition`، `Input_Type`، `Notes`، `Logged_At`

### Water_Log (14 فیلد)

`Water_Log_ID`، `Date`، `Persian_Date`، `Time`، `Quantity`، `Unit`، `Volume_ml`، `Is_Estimated`، `Confidence`، `Raw_Input`، `Input_Type`، `Notes`، `Logged_At`، `Edited_At`

### Activity_Log (33 فیلد)

`Activity_Log_ID`، `Date`، `Persian_Date`، `Session_ID`، `Start_Time`، `End_Time`، `Activity_ID`، `Activity_Version`، `Activity_Name_FA_Snapshot`، `Activity_Category`، `Duration_Min`، `Distance_km`، `Steps`، `Average_Heart_Rate_bpm`، `Max_Heart_Rate_bpm`، `Intensity`، `RPE`، `Sets`، `Reps`، `Weight_Load_kg`، `Machine_Resistance`، `Elevation_or_Incline`، `Device_Energy_kcal`، `Estimated_Energy_kcal`، `Canonical_Activity_Energy_kcal`، `Energy_Method`، `Is_Estimated`، `Confidence`، `Raw_Input`، `Input_Type`، `Notes`، `Logged_At`، `Edited_At`

### Target_History (12 فیلد)

`Effective_Date`، `Previous_Target_kcal`، `New_Target_kcal`، `Weight_Trend_kg`، `Observed_Pace_kg_week`، `Required_Pace_kg_week`، `Estimated_TDEE`، `Method`، `Reason`، `Confidence`، `Data_Days_Used`، `Changed_At`

### Source_Registry (8 فیلد)

`Source_ID`، `Source_Name`، `Source_Type`، `Language`، `URL`، `Authority_Level`، `Last_Checked`، `Notes`

### Change_Log (9 فیلد)

`Changed_At`، `Entity_Type`، `Entity_ID`، `Field`، `Old_Value`، `New_Value`، `Reason`، `Source`، `Changed_By`


### Dashboard

Projection فرمولی از Daily_Summary، Intake_Log، Meal_Summary، تاریخچه Body و آخرین تغییر منبع. تزریق مقادیر روی فایل جدید باید به‌صورت snapshot و قرارداد محاسبه باشد.

## پیوست B — فرمول‌های قابل بازسازی (ردیف تعریف آرایه)

### Daily_Summary

#### Date

```text
=SEQUENCE(MAX(TODAY()+365,Config!$B$9,MAX(Intake_Log!$B$2:$B),MAX(Water_Log!$B$2:$B),MAX(Activity_Log!$B$2:$B),MAX(Body_Composition!$B$2:$B))-Config!$B$6+1,1,Config!$B$6,1)
```

#### Persian_Date

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,LET(gyzero,YEAR(d),gm,MONTH(d),gd,DAY(d),basejy,IF(gyzero>1600,979,0),gy,gyzero-IF(gyzero>1600,1600,621),gyadj,gy+IF(gm>2,1,0),dayszero,365*gy+INT((gyadj+3)/4)-INT((gyadj+99)/100)+INT((gyadj+399)/400)-80+gd+INDEX({0;31;59;90;120;151;181;212;243;273;304;334},gm),jya,basejy+33*INT(dayszero/12053),daysa,MOD(dayszero,12053),jyb,jya+4*INT(daysa/1461),daysb,MOD(daysa,1461),jyear,jyb+IF(daysb>365,INT((daysb-1)/365),0),daysfinal,IF(daysb>365,MOD(daysb-1,365),daysb),jmonth,IF(daysfinal<186,1+INT(daysfinal/31),7+INT((daysfinal-186)/30)),jday,IF(daysfinal<186,1+MOD(daysfinal,31),1+MOD(daysfinal-186,30)),TEXT(jyear,"0000")&"-"&TEXT(jmonth,"00")&"-"&TEXT(jday,"00"))))
```

#### Day_Status

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",IFS(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$G$2:$G,"Incomplete")>0,"Incomplete",COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$G$2:$G,"Unconfirmed")>0,"Unconfirmed",COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$G$2:$G,"Complete")=COUNTIF(Intake_Log!$B$2:$B,d),"Complete",TRUE,"Unconfirmed"))))
```

#### Total_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$R$2:$R,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$R$2:$R))))
```

#### Target_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IFERROR(LOOKUP(d,Target_History!$A$2:$A,Target_History!$C$2:$C),Config!$B$12)))
```

#### Calorie_Difference

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),D2:INDEX(D:D,COUNT(A2:A)+1),E2:INDEX(E:E,COUNT(A2:A)+1),LAMBDA(d,a,t,IF(a="","",a-t)))
```

#### Calories_Remaining

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),D2:INDEX(D:D,COUNT(A2:A)+1),E2:INDEX(E:E,COUNT(A2:A)+1),LAMBDA(d,a,t,IF(a="","",t-a)))
```

#### Calorie_Target_Percent

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),D2:INDEX(D:D,COUNT(A2:A)+1),E2:INDEX(E:E,COUNT(A2:A)+1),LAMBDA(d,a,t,IF(a="","",a/t)))
```

#### Protein_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$S$2:$S,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$S$2:$S))))
```

#### Protein_Target_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,Config!$B$15))
```

#### Carbs_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$T$2:$T,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$T$2:$T))))
```

#### Fat_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$U$2:$U,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$U$2:$U))))
```

#### Fiber_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$V$2:$V,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$V$2:$V))))
```

#### Sugar_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$W$2:$W,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$W$2:$W))))
```

#### Added_Sugar_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$X$2:$X,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$X$2:$X))))
```

#### Saturated_Fat_g

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$Y$2:$Y,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$Y$2:$Y))))
```

#### Sodium_mg

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Intake_Log!$B$2:$B,d,Intake_Log!$Z$2:$Z,"<>")=0,"",SUMIF(Intake_Log!$B$2:$B,d,Intake_Log!$Z$2:$Z))))
```

#### Breakfast_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",SUMIFS(Intake_Log!$R$2:$R,Intake_Log!$B$2:$B,d,Intake_Log!$E$2:$E,"Breakfast"))))
```

#### Morning_Snack_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",SUMIFS(Intake_Log!$R$2:$R,Intake_Log!$B$2:$B,d,Intake_Log!$E$2:$E,"Morning Snack"))))
```

#### Lunch_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",SUMIFS(Intake_Log!$R$2:$R,Intake_Log!$B$2:$B,d,Intake_Log!$E$2:$E,"Lunch"))))
```

#### Afternoon_Snack_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",SUMIFS(Intake_Log!$R$2:$R,Intake_Log!$B$2:$B,d,Intake_Log!$E$2:$E,"Afternoon Snack"))))
```

#### Dinner_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",SUMIFS(Intake_Log!$R$2:$R,Intake_Log!$B$2:$B,d,Intake_Log!$E$2:$E,"Dinner"))))
```

#### Late_Night_Calories

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",SUMIFS(Intake_Log!$R$2:$R,Intake_Log!$B$2:$B,d,Intake_Log!$E$2:$E,"Late Night"))))
```

#### Meal_Count

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Intake_Log!$B$2:$B,d)=0,"",IFERROR(COUNTUNIQUEIFS(Intake_Log!$D$2:$D,Intake_Log!$B$2:$B,d,Intake_Log!$D$2:$D,"<>"),0))))
```

#### Weight_kg

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IFERROR(LOOKUP(2,1/((Body_Composition!$B$2:$B=d)*(Body_Composition!$E$2:$E<>"")),Body_Composition!$E$2:$E),"")))
```

#### Weight_7d_Avg

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Body_Composition!$B$2:$B,">="&d-6,Body_Composition!$B$2:$B,"<="&d,Body_Composition!$E$2:$E,"<>")=0,"",AVERAGEIFS(Body_Composition!$E$2:$E,Body_Composition!$B$2:$B,">="&d-6,Body_Composition!$B$2:$B,"<="&d))))
```

#### Calories_7d_Avg

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS($A$2:$A,">="&d-6,$A$2:$A,"<="&d,$C$2:$C,"Complete",$D$2:$D,"<>")=0,"",AVERAGEIFS($D$2:$D,$A$2:$A,">="&d-6,$A$2:$A,"<="&d,$C$2:$C,"Complete"))))
```

#### Goal_Path_Weight

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,LET(sd,XLOOKUP("Current_Phase_Start_Date",Config!$A:$A,Config!$B:$B,Config!$B$6),sw,XLOOKUP("Current_Goal_Start_Weight_kg",Config!$A:$A,Config!$B:$B,Config!$B$7),ltw,XLOOKUP("Long_Term_Goal_Weight_kg",Config!$A:$A,Config!$B:$B,90),gw,Config!$B$8,gd,Config!$B$9,IF(d>gd,"",IF(d<sd,Config!$B$7-(Config!$B$7-ltw)*(d-Config!$B$6)/(gd-Config!$B$6),sw-(sw-gw)*(d-sd)/(gd-sd))))))
```

#### Actual_vs_Goal_Path_kg

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),Z2:INDEX(Z:Z,COUNT(A2:A)+1),AB2:INDEX(AB:AB,COUNT(A2:A)+1),LAMBDA(d,w,g,IF(OR(w="",g=""),"",w-g)))
```

#### Current_Required_Pace_kg_week

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),Z2:INDEX(Z:Z,COUNT(A2:A)+1),LAMBDA(d,w,IF(OR(w="",d>=Config!$B$9),"",MAX(0,(w-Config!$B$8)/(Config!$B$9-d)*7))))
```

#### Observed_Pace_kg_week

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,LET(n,COUNTIFS(Body_Composition!$B$2:$B,">="&d-20,Body_Composition!$B$2:$B,"<="&d,Body_Composition!$E$2:$E,"<>"),IF(n<5,"",IFERROR(-SLOPE(FILTER(Body_Composition!$E$2:$E,(Body_Composition!$B$2:$B>=d-20)*(Body_Composition!$B$2:$B<=d)*(Body_Composition!$E$2:$E<>"")),FILTER(Body_Composition!$B$2:$B,(Body_Composition!$B$2:$B>=d-20)*(Body_Composition!$B$2:$B<=d)*(Body_Composition!$E$2:$E<>"")))*7,"")))))
```

#### Estimated_TDEE

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,LET(cd,COUNTIFS($A$2:$A,">="&d-13,$A$2:$A,"<="&d,$C$2:$C,"Complete",$D$2:$D,"<>"),wc,COUNTIFS(Body_Composition!$B$2:$B,">="&d-20,Body_Composition!$B$2:$B,"<="&d,Body_Composition!$E$2:$E,"<>"),pace,IFERROR(INDEX($AE$2:$AE,MATCH(d,$A$2:$A,0)),""),IF(OR(cd<10,wc<5,pace=""),"",IFERROR(AVERAGE(FILTER($D$2:$D,($A$2:$A>=d-13)*($A$2:$A<=d)*($C$2:$C="Complete")*($D$2:$D<>"")))+pace*Config!$B$24/7,"")))))
```

#### Data_Quality_Flag

```text
=MAP(C2:INDEX(C:C,COUNT(A2:A)+1),AJ2:INDEX(AJ:AJ,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(s,ws,as,SWITCH(s,"","No Data","Incomplete","Incomplete — excluded from calibration","Unconfirmed","Unconfirmed — excluded from calibration",IF(AND(ws="No Data",as="No Data"),"Complete intake; water/activity No Data",IF(ws="No Data","Complete intake; water No Data",IF(as="No Data","Complete intake; activity No Data","Complete"))))))
```

#### Water_Logged_ml

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Water_Log!$B$2:$B,d,Water_Log!$G$2:$G,"<>")=0,"",SUMIF(Water_Log!$B$2:$B,d,Water_Log!$G$2:$G))))
```

#### Water_Logged_L

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AH2:INDEX(AH:AH,COUNT(A2:A)+1),LAMBDA(d,w,IF(w="","",w/1000)))
```

#### Water_Data_Status

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AH2:INDEX(AH:AH,COUNT(A2:A)+1),LAMBDA(d,w,IF(w="","No Data","Logged")))
```

#### Activity_Data_Status

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIF(Activity_Log!$B$2:$B,d)=0,"No Data","Logged")))
```

#### Activity_Session_Count

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",IFERROR(COUNTUNIQUEIFS(Activity_Log!$D$2:$D,Activity_Log!$B$2:$B,d,Activity_Log!$D$2:$D,"<>"),0))))
```

#### Activity_Duration_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Activity_Log!$B$2:$B,d,Activity_Log!$K$2:$K,"<>")=0,"",SUMIF(Activity_Log!$B$2:$B,d,Activity_Log!$K$2:$K))))
```

#### Walking_Duration_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",SUMIFS(Activity_Log!$K$2:$K,Activity_Log!$B$2:$B,d,Activity_Log!$J$2:$J,"Walking"))))
```

#### Cycling_Duration_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",SUMIFS(Activity_Log!$K$2:$K,Activity_Log!$B$2:$B,d,Activity_Log!$J$2:$J,"Cycling"))))
```

#### Gym_Duration_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",SUMIFS(Activity_Log!$K$2:$K,Activity_Log!$B$2:$B,d,Activity_Log!$J$2:$J,"Gym"))))
```

#### Strength_Duration_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",SUMIFS(Activity_Log!$K$2:$K,Activity_Log!$B$2:$B,d,Activity_Log!$J$2:$J,"Strength"))))
```

#### Cardio_Duration_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",SUMIFS(Activity_Log!$K$2:$K,Activity_Log!$B$2:$B,d,Activity_Log!$J$2:$J,"Cardio"))))
```

#### Moderate_Activity_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",SUMIFS(Activity_Log!$K$2:$K,Activity_Log!$B$2:$B,d,Activity_Log!$P$2:$P,"Moderate"))))
```

#### Vigorous_Activity_Min

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),AK2:INDEX(AK:AK,COUNT(A2:A)+1),LAMBDA(d,s,IF(s="No Data","",SUMIFS(Activity_Log!$K$2:$K,Activity_Log!$B$2:$B,d,Activity_Log!$P$2:$P,"Vigorous"))))
```

#### Activity_Energy_Estimated_kcal

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Activity_Log!$B$2:$B,d,Activity_Log!$Y$2:$Y,"<>")=0,"",SUMIF(Activity_Log!$B$2:$B,d,Activity_Log!$Y$2:$Y))))
```

#### Steps_Logged

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Activity_Log!$B$2:$B,d,Activity_Log!$M$2:$M,"<>")=0,"",SUMIF(Activity_Log!$B$2:$B,d,Activity_Log!$M$2:$M))))
```

#### Distance_Logged_km

```text
=MAP(A2:INDEX(A:A,COUNT(A2:A)+1),LAMBDA(d,IF(COUNTIFS(Activity_Log!$B$2:$B,d,Activity_Log!$L$2:$L,"<>")=0,"",SUMIF(Activity_Log!$B$2:$B,d,Activity_Log!$L$2:$L))))
```

### Meal_Summary

#### Date

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",IFERROR(INDEX(Intake_Log!$B$2:$B,MATCH(m,Intake_Log!$D$2:$D,0)),""))))
```

#### Persian_Date

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",IFERROR(INDEX(Intake_Log!$C$2:$C,MATCH(m,Intake_Log!$D$2:$D,0)),""))))
```

#### Meal_ID

```text
=IFERROR(UNIQUE(FILTER(Intake_Log!$D$2:$D,Intake_Log!$D$2:$D<>"")),"")
```

#### Meal_Type

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",IFERROR(INDEX(Intake_Log!$E$2:$E,MATCH(m,Intake_Log!$D$2:$D,0)),""))))
```

#### Meal_Time

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",IFERROR(INDEX(Intake_Log!$F$2:$F,MATCH(m,Intake_Log!$D$2:$D,0)),""))))
```

#### Food_List_FA

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",TEXTJOIN(" | ",TRUE,FILTER(Intake_Log!$J$2:$J&" × "&Intake_Log!$L$2:$L&" "&Intake_Log!$M$2:$M,Intake_Log!$D$2:$D=m)))))
```

#### Item_Count

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",COUNTIF(Intake_Log!$D$2:$D,m))))
```

#### Calories

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",SUMIF(Intake_Log!$D$2:$D,m,Intake_Log!$R$2:$R))))
```

#### Protein_g

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",SUMIF(Intake_Log!$D$2:$D,m,Intake_Log!$S$2:$S))))
```

#### Carbs_g

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",SUMIF(Intake_Log!$D$2:$D,m,Intake_Log!$T$2:$T))))
```

#### Fat_g

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",SUMIF(Intake_Log!$D$2:$D,m,Intake_Log!$U$2:$U))))
```

#### Fiber_g

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,IF(m="","",SUMIF(Intake_Log!$D$2:$D,m,Intake_Log!$V$2:$V))))
```

#### Percent_of_Daily_Calorie_Target

```text
=MAP(C2:INDEX(C:C,MAX(2,COUNTA(C2:C)+1)),A2:INDEX(A:A,MAX(2,COUNTA(C2:C)+1)),H2:INDEX(H:H,MAX(2,COUNTA(C2:C)+1)),LAMBDA(m,d,c,IF(m="","",IFERROR(c/LOOKUP(IF(ISNUMBER(d),d,DATEVALUE(d)),Daily_Summary!$A$2:$A,Daily_Summary!$E$2:$E),""))))
```



## پیوست C — نمایه توابع سورس داشبورد و ETL

نمایه استخراج‌شده از declarationهای نام‌دار در سورس بررسی‌شده. عدد پس از هر نام، شماره خط در snapshot است. این نمایه برای ردیابی و بررسی بعدی است و فراخوانی‌ها، lambdaهای بی‌نام و تمام callbackهای inline را شامل نمی‌شود.

تعداد declaration بازیابی‌شده با این الگو: 136 در 18 فایل.

- `app/activity-chart-lab/page.tsx` (1): `ActivityChartLab:37`
- `app/activity-chart.tsx` (6): `formatDay:15`, `ActivityChart:21`, `tr:30`, `chooseMode:43`, `tooltipText:73`, `moveByKey:79`
- `app/api/dashboard/route.ts` (3): `normalizeDashboardDate:13`, `mergeBodyReading:25`, `GET:36`
- `app/body-model.tsx` (11): `readTriangles:21`, `BodyModel:43`, `label:48`, `value:49`, `cleanup:59`, `start:60`, `resize:159`, `render:175`, `invalidate:182`, `updateMotion:185`, `onVisibility:186`
- `app/chatgpt-auth.ts` (7): `getChatGPTUser:19`, `requireChatGPTUser:38`, `chatGPTSignInPath:47`, `chatGPTSignOutPath:52`, `safeRelativeReturnPath:57`, `isReservedAuthPath:72`, `safeDecodeURIComponent:80`
- `app/daily-gauges.tsx` (18): `format:30`, `compareToTarget:34`, `toneFor:42`, `niceMax:50`, `gaugeMax:58`, `dateAtUtcNoon:65`, `isoDate:66`, `buildGaugeWeek:68`, `summarizeGaugeWeek:90`, `DualRingDial:103`, `metricNote:130`, `tr:131`, `OverviewTodayGauge:141`, `tr:142`, `WeeklyGauges:167`, `tr:168`, `DailyGauges:188`, `tr:190`
- `app/date-picker.tsx` (11): `fromIso:17`, `toIso:18`, `shift:19`, `persianParts:20`, `value:22`, `gregorianCells:26`, `persianCells:36`, `DatePicker:48`, `fullDate:61`, `onKey:73`, `moveMonth:86`
- `app/layout.tsx` (1): `RootLayout:23`
- `app/localize.tsx` (3): `translateText:37`, `translateNode:48`, `Localize:59`
- `app/meal-display.ts` (5): `itemNames:77`, `foodDisplayName:85`, `persianFoodName:91`, `unitDisplayName:95`, `localizeMealType:106`
- `app/page.tsx` (33): `tr:44`, `n:55`, `toPersianDigits:56`, `faDate:57`, `faTime:58`, `systemDateIso:59`, `persianDateFor:60`, `hasDayData:62`, `Status:72`, `Empty:73`, `LoadingScreen:74`, `Metric:84`, `MealPlate:85`, `StatusText:138`, `RangeTabs:140`, `Macro:141`, `hasMicros:147`, `MasterHeader:149`, `FoodMasterView:153`, `ActivityMasterView:191`, `burn:203`, `activityDisplayName:223`, `EnergyBalancePanel:236`, `Home:283`, `toggleLanguage:379`, `toggleTheme:384`, `shiftSelectedDate:392`, `openPlate:397`, `focusable:408`, `onKeyDown:410`, `add:473`, `selectNavigation:507`, `selectDisplayMode:512`
- `app/trend-chart.tsx` (10): `formatDay:28`, `segments:34`, `linePath:50`, `TrendChart:54`, `tr:58`, `x:76`, `y:77`, `formatValue:88`, `setFromPointer:89`, `moveByKey:95`
- `backend/app/main.py` (2): `health:23`, `dashboard:28`
- `backend/app/providers.py` (8): `fetch:13`, `_valid_payload:16`, `__init__:26`, `fetch:29`, `__init__:47`, `_fetch_sync:51`, `fetch:77`, `create_provider:81`
- `backend/app/settings.py` (1): `validate:15`
- `backend/app/transformers.py` (9): `_cell:9`, `_text:13`, `_nullable_text:17`, `_number:21`, `_date:33`, `_time:49`, `_metric_map:59`, `_metric_number:67`, `build_payload:72`
- `google-apps-script/Code.gs` (6): `doGet:9`, `normalize:208`, `normalizeTime:215`, `nullableNumber:226`, `nullableText:232`, `textOrEmpty:236`
- `lib/utils.ts` (1): `cn:1`
