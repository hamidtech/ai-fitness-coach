# ۲. مستند بازیابی محصول قبلی — AI Fitness Coach Android

> نسخهٔ عمومی برای مقایسهٔ محصول. بخش‌های حاوی ارجاع خصوصی و دادهٔ شخصی برای انتشار حذف یا خلاصه شده‌اند. شواهد مربوط به زمان ممیزی هستند.


**نسخه بررسی‌شده:** [archive/android-2026-12-28](https://github.com/hamidtech/ai-fitness-coach/tree/archive/android-2026-12-28)  
**Commit:** [8dd8c25ac3d4cad64b0204c9ba39186e8d40dddf](https://github.com/hamidtech/ai-fitness-coach/commit/8dd8c25ac3d4cad64b0204c9ba39186e8d40dddf)  
**تاریخ ممیزی:** ۸ دی ۱۴۰۵ / ۲۹ دسامبر ۲۰۲۶

## ۱. دامنه و اعتبار

درخت کامل ۲۴۹ ورودی بدون truncation بازیابی شد. ۱۴۵ فایل متنی منتخب (سورس Kotlin و TS/React، XML، Gradle، مستندات، تست‌ها، CI و ابزارها) از همان commit دریافت شدند و خطای دریافت نداشتند. فایل‌های باینری، بسته‌های رسانه‌ای و مدل‌ها از روی نام، شیوه استفاده و مستندات بررسی شده‌اند و محتویاتشان اجرا یا دوباره دانلود نشده است. ممیزی شامل سورس واقعی و روابط route، state و storage و مستندات نسخه v1.0.0 است؛ اجرا روی گوشی، تست emulator و شمارش دقت دوربین در این مرحله انجام نشده است. ادعاهای قبلی تست در حد گزارش تاریخی هستند.

این سند بازگرداندن APK را پیشنهاد نمی‌کند. هدف استخراج تجربه محصول، قواعد، کامپوننت‌ها، metadata، قابلیت‌ها و محدودیت‌های واقعی‌ای است که باید هنگام انتقال به PWA در تصمیم‌گیری آگاهانه باقی بمانند.

## ۲. معماری محصول

اپ Native، offline-first و مخصوص تمرینِ قبل، حین و بعد جلسه است. Compose و Material 3 با MainActivity/AppContainer، ViewModel، StateFlow، DataStore Preferences و Room برای داده محلی؛ CameraX + MediaPipe برای pose؛ WorkManager برای دانلود، sync، widget و تحلیل زمان‌بندی؛ Android Keystore برای API key؛ Health Connect برای read/write permission-scoped. React companion در ریشه پروژه مستقل از APK است و Preview، Analyzer Lab و Android Code Explorer دارد.

```mermaid
flowchart TD
  A["Home / Exercises / Plan"] --> B["Exercise setup / Session builder"]
  B --> C["Workout state machine"]
  C --> D["Camera یا ثبت دستی"]
  D --> E["Set / Rest / Summary"]
  E --> F["Room، History و Progress"]
  F --> G["Health Connect / AI / Widget"]
```

DataStore اطلاعات تنظیمات و routineها را نگه می‌دارد، Room رکوردها و نتایج و Room asset registry را؛ کاربر می‌تواند از بخش تنظیمات به ابزارهای مستقل برود. این معماری علاوه بر CRUD، مفهوم تمرین فعال دارد.

## ۳. نقشه دقیق routeها

MainActivity.kt: MainDestination. ۲۲ مقصد زیر مستقیماً در کد تعریف شده‌اند. History بسته به interface preference نمای Progress با History را هم دربرمی‌گیرد؛ نام route همان history است.

| مقصد | Route | شرح و کارکرد |
|---|---|---|
| Onboarding | onboarding | ویزارد مرحله‌ای و پایدار |
| Home | home | greeting و خلاصه هفته و فعالیت، CTA تمرین و اخیراً استفاده‌شده |
| Exercises | exercises | کشف کتابخانه، فیلتر، رسانه و catalog refresh |
| Exercise Setup | exercise_setup/{exercise} | صفحه تخصصی هر حرکت و تنظیم برنامه ست |
| Quick Workout | quick_workout | picker برای جلسه سریع |
| Plan | plan | برنامه هفتگی/چرخشی، adaptive و check-in |
| Plan Edit | plan_edit/{day} | ویرایش routine روز/slot |
| History / Progress | history | تاریخچه و set detail، پیشرفت و روند |
| Health | health | نمای داده و وضعیت Health Connect |
| Health Settings | health_connect_settings | دسترسی‌ها و sync |
| Settings | settings | صفحه واقعی تنظیمات و گروه‌ها |
| Settings detail | settings/{section} | route مستقل هر گروه تنظیم |
| Personal Profile | personal_profile | هویت، body metrics، اهداف و تجربه |
| Theme Preferences | theme_preferences | preview و انتخاب theme/palette |
| Workout | workout | اجرای state machine و خلاصه جلسه |
| Camera guide | camera_guide/{exercise} | راهنمای زاویه و قاب‌بندی |
| Media Library | media_library | مدیریت رسانه و دانلود |
| Media per exercise | media_library?exercise={exercise} | فیلتر رسانه مخصوص حرکت |
| Local Models | local_models | دانلود و تست و انتخاب مدل |
| AI Providers | ai_providers | پیکربندی و تست سرویس AI |
| AI Insights | ai_insights | پرسش، تحلیل، history نتیجه |
| Scheduled Analysis | scheduled_analysis | زمان‌بندی تحلیل و وضعیت آخرین اجرا |

جدول و enum بالا ۲۲ route مستقل دارد (شامل routeهای پارامتری). در نوار اصلی بسته به قابلیت فعال‌شده Home، Exercises، Start مرکزی، History/Progress و AI Analysis وجود دارند. Settings و Plan از Home؛ Health و ابزارهای دیگر از Settings. مقصدها وابسته به feature mode هستند ولی هسته تمرین و تاریخچه حذف نمی‌شوند. Back باید به launcher، لیست یا همان exercise setup برگردد، نه صفحه‌ای غیرمرتبط.

## ۴. UI/UX و سیستم طراحی قبلی

| حوزه | الگوی مستند/سورس | راهنمای حفظ |
|---|---|---|
| Studio theme | graphite، mineral white و citron؛ asset لوگو/تصویر تمرین تولیدشده برای پروژه؛ theme token جدا | یک زبان طراحی با سلسله مراتب واضح به جای تکرار کارت‌های عمومی |
| Home | CTA فوری Start، عکس هدفمند، quote، routine و recent تمرین، خلاصه هفته و insight دسترس‌پذیر | ابتدا عمل اصلی |
| Catalog | list تصویردار و lazy، نام و equipment، category/muscle، محدودیت رسانه | پیدا کردن حرکت بخشی از تجربه اصلی است |
| Setup | content مخصوص تمرین، اقدامات technique/media/camera جدا؛ CTA start پایین | تنظیم ست و تمرین از همان context |
| Workout | state واضح، بزرگنمایی rep/timer، camera اختیاری، manual adjustment، راهنمای قاب، rest و summary | کاربر در محیط باشگاه با یک دست می‌تواند جلو برود |
| History | اطلاعات جلسه در اول، بازکردن جزئیات ست و form notes | progressive disclosure |
| Settings | صفحه دارای back، groupهای profile/appearance، training/coaching، device/data؛ صفحات بعدی | تنظیمات ساختار مجزا دارد |
| Navigation | bottom bar و Start مرکزی با back stack؛ widget deep links؛ Companion fragment | مسیرها قابل پیش‌بینی |
| RTL | زبان سیستم/English/Persian، LocaleManager و CompositionLocalProvider؛ منابع strings.xml + values-fa | RTL واقعی و اسم چندزبانه |
| حالت ساده/پیشرفته | ذخیره mode و feature overrides جدا برای Plan، Progress، AI، Health، Media؛ حفظ داده و permission | Complexity قابل انتخاب |
| Theme | system/light/dark، palettes Auto, Athletic Cobalt, Teal, Violet, Neutral و optional dynamic color | شخصی‌سازی ظاهر مستقل از کارکرد |
| Adaptive layouts | LayoutSpacing، wrapping controls، insets/edge-to-edge، lazy lists، بزرگ‌شدن اندازه متن | کنترل‌ها روی صفحه کوچک قابل استفاده |
| Motion | progress ساده onboarding، feedback سریع، بدون list entrance اضافی، web Companion fade کوتاه و reduced-motion | حرکت فقط برای feedback/توضیح |

شاهد DESIGN.md، `docs/opengym-feature-audit.md`، Theme.kt، LayoutSpacing.kt، LocaleManager.kt، MainActivity و feature screens. سند DESIGN صریحاً پژوهش الگوهای Hevy/Strong/FitNotes/JEFIT، Nike Training Club/LoadMuscle/Fitbod، Boostcamp/Caliber/PUSH/Gymverse و Strava/Runna/Google Health/Apple Fitness را از قبل ذکر کرده. این‌ها مرجع مستقل محصول‌اند، کپی UI یا asset محسوب نمی‌شوند. فایل tools/install-android-skills.sh نیز guidance Android را در revision پین‌شده نصب می‌کند. گزارش مقایسه با OpenGym جزئیات باقیمانده را نیز جدا نوشته. ممیزی حاضر ظاهر APK اجراشده را ندیده است؛ ارزیابی Android بر اساس طراحی و سورس دقیق است.

## ۵. First run و Profile

Welcome → Language → Identity → Optional metrics → Goal and experience → Privacy → Review. Back داده خام ورودی را نگه می‌دارد؛ OnboardingDraft ذخیره می‌شود تا پس از reopen یا rotate از همان مرحله ادامه دهد. تکمیل profile و completion flag با هم؛ skip و optional metrics. هویت شامل name، gender male/female/neutral، age یا birthYear؛ height، weight و BMI محاسبه‌ای؛ goal general fitness، strength، muscle building، mobility، core stability، weight management یا custom؛ beginner/intermediate/advanced؛ units metric/imperial. ProfileScreen ویرایش و clear اختیاری و اعتبارسنجی دارد. Health Connect و external AI نیازمند opt-in جدا هستند. هیچ تشخیص پزشکی یا مدل شخصی از دوربین در نسخه وجود ندارد.

## ۶. Home و personalization

HomeScreen بر زمینه واقعی تمرین تمرکز دارد. Start workout/Build session، ادامه حرکت قبلی، دسته‌های وزنه، bodyweight، core و کش با count، آخرین جلسه، recent moves با تصویر، weekly sessions/minutes، AI insight، Plan و Settings، ویرایش پروفایل و DailyMotivationCard. PersonalizedGreeting وابسته به ترجیح/زمان و VerifiedQuoteRepository با انتخاب روزانه و لیست quoteهای اخیر برای عدم تکرار. quote در widget و Home باید یکسان باشد. این‌ها قابلیت‌های موجود‌اند؛ رفتار همه ترکیب‌های پروفایل در این ممیزی اجرا نشده است.

## ۷. Exercise catalog و اطلاعات حرکت

### ۷.۱ منابع
- ۳۹ حرکت built-in در README و ۱٬۳۲۴ رکورد Hasan/Exercises Dataset با MIT و ۱۹۱ OpenExerciseBase با محتوای reviewed؛ مجموع پایه ۱٬۵۵۴ رکورد. همه record هستند، امکان تکرار حرکت بین providerها وجود دارد.
- **Catalog v3** طبق release، بعد از refresh به ۱٬۵۵۸ رکورد (۳۹ + ۱٬۵۱۹ خارجی)، چهار حرکت high plank، child’s pose، seated forward fold، wide push-up؛ ۴۸ پیوند راهنمای Zing و ۸ MP4 معتبر قابل دانلود. این اعداد وضعیت مستند release و pack هستند؛ در این ممیزی pack باینری شمارش مجدد نشده.
- Built-in fallback در app همراه external snapshots؛ IDs namespaced و در log ثابت؛ source selector با شمار رکورد؛ catalog pack ویراست مستقل از APK و last-good cache، validation و pinned revisions.
- مجوز تصویر RepDB Free Tier v1.0 با attribution، OpenExerciseBase تصاویر CC BY-NC 4.0 و attribution مؤسسه Ludwig Boltzmann، Hasan MIT. تصاویر دارای شرایط جدا از dataset حذف شده‌اند. آثار Zing در app بسته‌بندی نشده و فقط لینک؛ مجوز کد و رسانه یکسان نیست. استفاده تجاری نیاز به بررسی مجوز هر asset دارد.

### ۷.۲ مدل و کشف
ExerciseDefinition شامل id، nameEn/Fa، category، description، targetMuscles دو زبان، equipment، supportedBandTypes و anchorSetup، exerciseMode (REPETITIONS / TIMED_HOLD / ALTERNATING_REPETITIONS)، camera view (SIDE/FRONT/THREE_QUARTER) و ارتفاع/فاصله، required landmarks، tracking config، analyzer ID، media ref، instruction، common mistakes، observable checks، limitations و implementationStatus. کشف با query، نام/alias، تحمل typo یک‌حرفی، equipment و muscle filterهای intersect، source، media/video/GIF و Zing guides. نمایش داده زبان مبدأ برای رکورد بدون ترجمه. Source count و fallback هنگام فقدان رسانه. ExerciseDiscovery، ExerciseCatalog، ExternalExerciseSources، ExerciseCatalogPack و ZingExerciseGuides شواهد.

### ۷.۳ صفحه Exercise Setup
Route مخصوص ID؛ اطلاعات حرکت، تجهیزات، تصویر یا illustration، technique و mistakes/limitations، تعداد set و reps یا hold time، rest و بار متناسب equipment، راهنمای camera و media. وزن قبلی قابل prefill. فرم band دارای نوع/برند/label manufacturer/سطح/رنگ/count/range/unit؛ مقدار نیرو از رنگ یا دوربین استنباط نمی‌شود. Load basis per dumbbell و total و KG/LB. اعتبارسنجی WorkoutSetupValidation قبل از start. تنظیم default ۳ ست، ۱۰ تکرار، ۳۰s hold، ۶۰s rest؛ بار پیش‌فرض بعضی حرکات ۵kg در مدل داده قابل تغییر است و معادل عملکرد کاربر نیست.

## ۸. Media management

| قابلیت | رفتار پیاده‌سازی |
|---|---|
| Offline illustration | ۳۹ schematic Compose drawing و thumbnail atlas برای دسته‌ها؛ muscle fallback |
| Online image | RepDB 512×512 و جفت تصاویر برخی حرکت‌ها، OpenExerciseBase PNGهای pinned |
| Video/GIF/WebP/PNG/JPG | واردکردن محلی با Android document picker؛ MP4های v3 طبق release |
| مدیریت دانلود | per exercise unique WorkManager، Wi-Fi only، queued/downloading/paused/failed/verified، resume/retry/cancel |
| اعتبار محتوا | اندازه/نوع/هش/مسیر؛ محدودیت فایل وارداتی 50 MiB؛ کاربر فقط فایل انتخاب‌شده را می‌دهد |
| Storage | وضعیت، bytes downloaded/total، attribution/license/version/checksum و error در Room؛ حذف موردی یا همه از صفحه media library |
| Player | پخش و repeat رسانه موجود، alternation رسانه‌های جفت، fallback در فقدان فایل |
| Rights | provider، source revision، license و notice در Settings → Licenses and credits؛ عدم فرض مجوز رسانه خارجی |
| Offline | فایل معتبر و fallback بعد از دانلود بدون شبکه استفاده‌پذیر؛ خواندن catalog نیز محلی |

مسیر core/media، feature/media و ExerciseMediaControls. نگهداری asset metadata و fallback بسیار مهم‌تر از الزام به همان موتور پخش Native است.

## ۹. تمرین فعال، Session Builder، برنامه و پیشرفت

### ۹.۱ ماشین وضعیت WorkoutViewModel
PLANNING → CAMERA_SETUP_GUIDE → LIVE_TRACKING → REST_TIMER ↔ LIVE_TRACKING → SUMMARY. PlannedWorkoutItem دارای uid و ExerciseDefinition و targetSets/Reps/Hold/Rest و weightEntry/bandMetadata؛ CompletedSetRecord شامل همان item، setNumber، completedReps، holdDuration و observations. عملیات Add/Remove/Move/Update در builder، quick exercise، آغاز routine، start tracking، pause، correction ±rep، timer hold، capture calibration، reset، continue without camera، complete set، rest skip، finish early، save یا discard.

هر ست در Room یک رکورد مستقل دارد، target در برابر actual؛ load و نوع واحد برای مقایسه؛ زمان نگه داشتن و استراحت؛ ثبت فرم جدا. پایان می‌تواند دستی باشد. keep-awake هنگام set/rest، voice/TTS و overlay اختیاری. Summary و save session؛ synced flag و الگوی ClientRecordID برای Health Connect. Live UI به چند فیلد نام/وزنه محدود نیست و کاربر تمرین جریان‌دار دارد.

### ۹.۲ برنامه
- هفت slot مستقل ذخیره‌شده در DataStore، برنامه به تفکیک weekday، ویرایش sets/reps/duration/rest/equipment، افزودن و مرتب‌سازی حرکت؛ نمای muscle preview.
- starter templates Upper/Lower/Full body و Push/Pull و 5×5 مستند. Start به routine روز یا picker هدایت می‌کند.
- Rotation هفت slot همان ذخیره‌ها، `nextRotationSlot` بر اساس slotهای تنظیم‌شده و wrap؛ پیشروی فقط پس از save workout دارای sets.
- AdaptiveTraining focus FULL_BODY, UPPER, LOWER, CORE, MOBILITY؛ مدت و تجهیزات موجود dumbbell/bands؛ وزن بدن/مت/wall baseline. pool حرکت‌ها، فیلتر equipment و muscle؛ penalty برای عضلات logged در ۴۸ ساعت گذشته و تکرار عضله در یک session؛ goal/experience و عملکرد گذشته. الگوریتم حدود ۲ دقیقه برای هر ست رزرو می‌کند، برآورد تعداد حرکت ۲ تا ۶، rep بر حسب دو جلسه قبلی و هدف تغییر می‌کند؛ بار قبلی یا صفر برای انتخاب دستی. این یک پیشنهاد rule-based است و وضعیت فیزیولوژیک recovery یا تجویز پزشکی نیست.
- Fitness check-in squat و plank با tag `fitness_check_in_v1` در log؛ آخرین count/time؛ از history انتخاب قبلی adaptive حذف می‌شود.

### ۹.۳ پیشرفت و تاریخچه
HistoryScreen اطلاعات session، مدت، sets و form observation، و نمایش/تحلیل AI جلسه. Progress (بسته به feature selection) heatmap روزهای ۳۶۵ روز گذشته، session count، streak فعلی (آخرین روز امروز یا دیروز) و longest streak، sets by region در ۷ روز، estimated 1RM (Epley: load*(1+reps/30)، برای یک rep همان load). فقط بار مثبت و ست با ۱–۱۲ تکرار و بدون hold، تبدیل lb به kg، group به exerciseId + WeightLoadMode، مقایسه جداگانه per dumbbell و total. تاریخ بر اساس local zone. شمار ست ناحیه ممکن است در چند عضله شمرده شود؛ تفاوت با تعداد کل ست. CSV export شامل history. Retroactive date move، edit/delete granular بعد از ثبت و جلسات photo attachment در audit قدیمی OpenGym به‌عنوان parity آینده فهرست شده بودند، نباید delivered تلقی شوند.

## ۱۰. دوربین و تحلیل فرم

1. CameraX lifecycle، مدیریت مجزا permission و streaming و pose initialization، انتخاب lens جلو/عقب، راهنمای زاویه، framing و overlay، FPS و dev metrics اختیاری.
2. MediaPipe PoseLandmarker روی worker، CPU delegate، close/disposal و جلوگیری از callback دیررس، frame analysis محلی. به گفته README عکس/فریم یا landmark ذخیره/ارسال نمی‌شود.
3. AnalyzerRegistry چهار مسیر اختصاصی squat، dumbbell curl، band curl و forearm plank. بقیه کاتالوگ CalibratedPoseAnalyzer با capture دو pose، countdown 3s، انتخاب مفصل قابل دید با تفاضل زاویه کافی، شمار بازگشت از انتهای حرکت. نیاز به visibility، confidence، phase duration و hysteresis؛ تغییر زاویه/lens نیازمند calibration؛ pause و correction/manual fallback. Timed hold غیرپشتیبانی‌شده تایمر دستی.
4. نمای feedback و فرم: observable checks، severity/bilingual FormObservation، محدودیت هر analyzer، گزارش پس از جلسه. Generic counter ارزیابی فرم یا ایمنی انجام نمی‌دهد.
5. Camera permission denied، دستگاه privacy، bind/model error و retry/continue without camera. محدودیت arm64 MediaPipe 0.10.14 در 16 KB page alignment طبق README و lint قبلی؛ accuracy native روی دستگاه فیزیکی هنوز نیاز به validation. Body fat از تصویر و proprietary Zing SDK وجود ندارند.

## ۱۱. Settings کامل

| گروه | صفحات و کنترل‌ها | سورس |
|---|---|---|
| Account & appearance | App features، profile، language، theme/palette/dynamic، metric/imperial | SettingsHome، InterfaceSettings، ProfileScreen، ThemePreferencesScreen |
| Training & coaching | Camera front/back، TTS، skeleton، developer metrics، exercise catalog، Health و AI بسته به feature | SettingsScreen و CatalogRefreshPanel |
| Notifications | master switch، analysis complete، downloads، workout reminders | AppNotificationManager و UserPreferences |
| Device/data | storage breakdown، Wi-Fi only، media library، export workout CSV، delete data با confirmation | ExerciseMediaLibraryScreen، WorkoutExportManager |
| Privacy | external AI sharing explicit، permission Health Connect، توضیح داده محلی، clear all | SecureCredentialStore، HealthScreen، Settings |
| Licenses | فهرست dependencyها و datasets و license offline/links | LicensesContent |
| AI tools | local models، external provider، scheduled analysis، insights | چهار screen مستقل و Settings links |

SettingsPage enum شامل ۱۱ گروه مقصد FEATURES, CATALOG, PROFILE, APPEARANCE, WORKOUT, NOTIFICATIONS, HEALTH, AI, STORAGE, PRIVACY, LICENSES. SettingsHome گروه‌های Account، Training، Device و مسیر بعدی را نشان می‌دهد. صفحه Settings از context خارج نمی‌شود به این معنا که Back مشخص دارد و هر زیربخش صفحه خود را دارد.

## ۱۲. Health Connect، notifications و widgets

- Health Connect availability/update/unavailable و permission summary و انتخاب مجزا write workout، read workouts، steps، sleep، heart rate؛ auto-sync optional، sync now، timestamp آخرین sync و count. خلاصه dashboard از permissionهای موجود؛ native session type mapping و clientRecordId برای جلوگیری از درج تکراری همان workout؛ check background read. Scope مطابق اختیار کاربر و Android API.
- AppNotificationManager کانال‌ها و preferenceهای تحلیل، دانلود و reminder؛ ثبت زمان‌بندی local/scheduled مستقل. این‌ها native هستند و باید برای PWA جایگزین کارکردی/محدودیت پلتفرم مشخص شود. وجود source به معنی permission فعال همه گوشی‌ها نیست.
- Quick Workout & Activity widget 3×2 و Workout & Daily Motivation 4×3، logo، today summary، quick picker، history و quote. RemoteViews + WorkManager، data from Room/DataStore، پس از save، relevant settings، زمان، launcher event و job تقریبی نیمه‌شب؛ polling مکرر ندارد. session با حداقل یک set و تاریخ پایان روز محلی، دقیقه گرد شده رو به بالا. Launcher/idle می‌تواند update را تأخیر دهد. داده quote Home و widget مشترک است.

## ۱۳. AI Analysis و معماری AI موجود

| جزء | کارکرد دقیق |
|---|---|
| AIAnalysisScreen | بازه ۷ روز یا workout انتخابی، پرسش آزاد workout coaching، provider mode، Run analysis، نتیجه و saved insight list و حذف |
| AIAnalysisCoordinator | ساخت payload ساختاریافته از workoutها، issues و داده profile مجاز، prompt en/fa، rule-based insight، parse/validate result و fallback |
| اجرای AI | RULE_BASED_ONLY، LOCAL_LLM، EXTERNAL_API؛ consent خارجی و ارسال یک‌باره/ترجیح مجاز، اعمال محدودیت عدم تشخیص |
| Local models | LocalModelCatalog pinned checksums/size/compatibility، Gemma 3 270M Q8، 1B INT4، Gemma 4 E2B CPU/GPU؛ Hugging Face token در vault؛ download/pause/resume/delete/test/retry، RAM/storage warning، latency/memory/init benchmark، active model |
| LocalInferenceEngine | runtime LiteRT-LM، load/test و اجرای تحلیل؛ سازگاری مدل باید آزمایش شود؛ fallback rule-based |
| Provider | preset OpenAI compatible cloud، Ollama LAN، LM Studio LAN، vLLM، custom؛ base URL/path/model، enabled، API key masked، timeout/max tokens، custom headers و temperature در metadata |
| Provider test | URL validation، HTTPS / HTTP LAN فقط با اخطار و اجازه، test reachable/auth/model/completion/latency؛ Android Keystore encrypted API key، در Room فقط config |
| Scheduled analysis | روزانه/هفتگی، hour/minute، مدل/سرویس، Wi-Fi/charging، last day/7d/since last watermark، Run now، notify، last run/success/error/analyzed count |
| Saved insight | ID، timestamp، نوع، provider/model، related workout IDs، range، status/title/body/issues JSON/error |
| Offline & fault | بدون cloud و API key تحلیل rule-based؛ model یا API ناموفق fallback؛ ارسال داده خارج از دستگاه opt-in؛ هیچ camera frame در payload |

وجود منابع و تست‌ها در archive تأیید شده، دانلود/اجرای مدل بزرگ یا اتصال به external provider در این مرحله انجام نشده است.

## ۱۴. Room، DataStore و schema

Room شامل `workout_sessions` (client record id، عنوان bilingual، start/end/duration، notes، Health Connect ID/status)، `exercise_sets` (sessionFK، exercise ID، category، setNumber، target/completed reps، hold/rest، weight/unit/mode و band metadata)، `form_observations` (session، exercise، severity و جزئیات دو زبان و timestamp)، `exercise_assets` (source, status, version, local paths, media type, checksum, bytes, attribution/license/error/updated)، `installed_local_models` (id, path, bytes, checksum/compatibility, last benchmark, status/progress/error)، `ai_provider_configs` (metadata/parameters، بدون کلید API) و `saved_insights`. @Relation و cascade delete برای جزئیات session. AppDatabase migrationها و DAOها باید در انتقال تاریخچه بررسی شوند. DataStore کلیدهای هویت، زبان، هدف، onboarding draft، weekly plan، interface feature، rotation، camera/voice، رسانه، daily quote، Health Connect granular، notification، AI modes و schedule را دارد.

## ۱۵. تفاوت نیازهای آینده و قابلیت قبلی

در Android قبلی food/nutrition master و pipeline تغذیه‌ای، multiuser، remote MCP، PWA، cloud share، Google/Samsung file exchange و personalized avatar وجود نداشتند. این‌ها متعلق به ادغام دو پروژه‌اند. سند OpenGym audit موارد RPE/RIR پیشرفته، انواع خاص set (superset/drop/rest-pause)، per-side، barbell plate math، equipment inventory، custom exercise CRUD، history editable، JSON/third-party import، cloud sync، webhook، wearable و geofence را gapهای آن زمان دانسته است. بنابراین بازگشت به Android قبلی به تنهایی تمام خواسته فعلی را برآورده نمی‌کند.

## ۱۶. QA و مبنای مهاجرت

Release v1.0.0 debug APK در مستندات، minSdk 26، SDK36 و JDK17. CI و testها برای analyzers، universal tracking، exercise expansion، operational and platform core، personalization، Android overhaul، device/emulator tests. release گزارش ۴۲ unit و ۸ instrumentation و lint zero errors با ۱۲۰ warnings، catalog validation و پخش offline MP4 دارد؛ تکرار مستقل این تست‌ها در ممیزی فعلی انجام نشده. محدودیت device verification، 16KB و camera دقیق حفظ شود. Companion React وب‌سایت نمایشی مستقل است، جای APK را نمی‌گیرد.

در مقصد PWA معیار حفظ کارکرد باید «پیدا کردن حرکت مشخص → بررسی تصویر/دستگاه → تنظیم و ثبت ست واقعی → تایید → تاریخچه و تحلیل → امکان export» باشد. camera live، on-device model، widgets و Health Connect native ممکن است به توسعه متفاوت نیاز داشته باشند؛ دقیقا همان قابلیت را وعده ندهیم مگر کار کند.

## ۱۷. پیوست — نمایه توابع سورس Android و companion

نمایه استخراج‌شده از declarationهای نام‌دار در سورس بررسی‌شده. عدد پس از هر نام، شماره خط در snapshot است. این نمایه برای ردیابی و بررسی بعدی است و فراخوانی‌ها، lambdaهای بی‌نام و تمام callbackهای inline را شامل نمی‌شود.

تعداد declaration بازیابی‌شده با این الگو: 479 در 91 فایل.

- `android-app/app/src/main/java/com/aifitnesscoach/app/AppContainer.kt` (1): `onCleared:76`
- `android-app/app/src/main/java/com/aifitnesscoach/app/MainActivity.kt` (7): `onCreate:133`, `onNewIntent:188`, `extractDeepLinkRoute:194`, `routeForLaunchExtra:199`, `initialAppRoute:207`, `AIFitnessCoachAppRoot:211`, `startToday:328`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/analysis/AIAnalysisCoordinator.kt` (8): `buildStructuredPayload:37`, `runAnalysis:107`, `saveRuleBasedFallback:334`, `buildSystemPrompt:361`, `buildUserPrompt:377`, `buildRuleBasedInsight:387`, `buildFailedInsight:482`, `extractIssuesFromWorkouts:507`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/analysis/SavedInsightRepository.kt` (8): `observeAllInsights:13`, `observeLatestInsight:15`, `getById:17`, `save:19`, `deleteById:23`, `deleteAll:27`, `encodeIssues:31`, `decodeIssues:33`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/external/AIProviderClient.kt` (9): `isPrivateOrLoopbackHost:32`, `validateEndpointUrl:59`, `redactSecrets:123`, `testConnection:129`, `runChatCompletion:232`, `executeChatCompletion:255`, `buildClient:300`, `parseCustomHeaders:309`, `applyHeaders:317`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/external/AIProviderRepository.kt` (8): `observeProviders:24`, `getProvider:26`, `hasApiKey:28`, `getApiKey:31`, `saveProvider:34`, `testConnection:90`, `setActiveProvider:98`, `deleteProvider:102`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/local/LocalInferenceEngine.kt` (7): `setPoseTrackingActive:21`, `testModel:23`, `runCompletion:25`, `setPoseTrackingActive:46`, `testModel:50`, `runCompletion:83`, `currentUsedHeapMb:151`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/local/LocalModelCatalog.kt` (4): `findById:85`, `computeSha256Hex:87`, `verifySha256:100`, `resolveConfinedModelFile:105`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/local/LocalModelDownloadManager.kt` (4): `enqueueDownload:31`, `pauseDownload:51`, `uniqueWorkName:58`, `doWork:67`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/local/LocalModelRepository.kt` (11): `getDeviceResources:27`, `observeModelStates:43`, `resolveStatus:67`, `reconcileOnStartup:94`, `getVerifiedExecutableModel:117`, `runCompatibilityTest:125`, `selectActiveModel:155`, `deleteModel:165`, `computeModelsStorageBytes:182`, `getHuggingFaceToken:186`, `saveHuggingFaceToken:189`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/schedule/AnalysisScheduler.kt` (3): `syncSchedule:34`, `runNow:65`, `computePolicy:81`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ai/schedule/ScheduledAnalysisWorker.kt` (4): `doWork:35`, `readOptionalBackgroundHealth:159`, `canRunHeavyLocalLlmInBackground:176`, `selectSessionsForScope:189`
- `android-app/app/src/main/java/com/aifitnesscoach/core/camera/CameraPoseAnalyzer.kt` (1): `analyze:26`
- `android-app/app/src/main/java/com/aifitnesscoach/core/camera/CameraPreviewWithOverlay.kt` (3): `CameraPreviewWithOverlay:60`, `poseFailed:122`, `mapPoint:266`
- `android-app/app/src/main/java/com/aifitnesscoach/core/camera/WorkoutCameraState.kt` (2): `workoutCameraState:13`, `cameraPermissionState:30`
- `android-app/app/src/main/java/com/aifitnesscoach/core/database/AppDatabase.kt` (7): `workoutDao:24`, `exerciseAssetDao:25`, `localModelDao:26`, `aiProviderDao:27`, `savedInsightDao:28`, `migrate:39`, `getInstance:126`
- `android-app/app/src/main/java/com/aifitnesscoach/core/database/InterfacePreferences.kt` (3): `shows:11`, `withFeature:17`, `nextRotationSlot:23`
- `android-app/app/src/main/java/com/aifitnesscoach/core/database/OperationalDaos.kt` (27): `observeAll:12`, `observeById:15`, `getById:18`, `getAll:21`, `upsert:24`, `upsertAll:27`, `deleteById:30`, `deleteAll:33`, `observeAll:39`, `getById:42`, `getAll:45`, `upsert:48`, `deleteById:51`, `deleteAll:54`, `observeAll:60`, `getById:63`, `getAll:66`, `upsert:69`, `deleteById:72`, `deleteAll:75`, `observeAll:81`, `observeLatest:84`, `getById:87`, `getRecent:90`, `upsert:93`, `deleteById:96`, `deleteAll:99`
- `android-app/app/src/main/java/com/aifitnesscoach/core/database/UserPreferencesRepository.kt` (34): `saveOnboardingDraft:325`, `saveProfile:331`, `markOnboardingSkipped:347`, `setOnboardingCompleted:354`, `setLanguage:360`, `setThemeMode:364`, `setColorPalette:368`, `setUseDynamicColor:372`, `dailyQuote:376`, `setMeasurementUnit:397`, `setCameraLens:401`, `setCameraGuideAcknowledged:405`, `setVoiceFeedback:409`, `setSkeletonOverlay:413`, `setMediaWifiOnly:417`, `setDeveloperMetrics:421`, `setHealthConnectEnabled:425`, `setHealthAutoSync:429`, `setHcWriteWorkouts:433`, `setHcReadWorkouts:437`, `setHcReadSteps:441`, `setHcReadSleep:445`, `setHcReadHeartRate:449`, `setLastHealthSync:453`, `setNotificationPreferences:457`, `setAiConfiguration:471`, `setScheduleConfiguration:495`, `recordScheduledAnalysisResult:519`, `setInterfaceMode:539`, `setFeatureVisibility:543`, `setRotationEnabled:550`, `completeRotationSlot:554`, `savePlanDay:563`, `clearAll:570`
- `android-app/app/src/main/java/com/aifitnesscoach/core/database/WorkoutDao.kt` (13): `observeAllSessionsWithDetails:16`, `observeLatestSession:20`, `observeRecentExerciseIds:23`, `getUnsyncedSessions:26`, `getUnsyncedSessionsWithDetails:30`, `observeSyncedCount:33`, `getWidgetActivity:41`, `insertSession:44`, `insertSets:47`, `insertObservations:50`, `saveFullWorkout:53`, `markSessionSynced:69`, `deleteAllWorkouts:72`
- `android-app/app/src/main/java/com/aifitnesscoach/core/database/WorkoutExportManager.kt` (2): `buildExportJson:44`, `writeAndCreateShareIntent:75`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/AnalyzerRegistry.kt` (2): `createForExercise:21`, `isSupported:24`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/ExerciseAnalyzer.kt` (4): `reset:67`, `processFrame:68`, `formatCoachingTip:77`, `formatCoachingTip:84`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/analyzers/BicepsCurlAnalyzer.kt` (4): `reset:51`, `processFrame:63`, `recordObservation:202`, `selectBestVisibleSide:219`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/analyzers/BodyweightSquatAnalyzer.kt` (4): `reset:42`, `processFrame:53`, `recordObservation:174`, `selectBestVisibleSide:192`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/analyzers/CalibratedPoseAnalyzer.kt` (6): `captureReference:38`, `clearCalibration:57`, `interrupt:63`, `reset:71`, `processFrame:76`, `angle:126`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/analyzers/ForearmPlankAnalyzer.kt` (4): `reset:40`, `processFrame:49`, `recordObservation:146`, `selectBestVisibleSide:163`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/definitions/ExerciseCatalog.kt` (9): `sideGuide:37`, `floorGuide:45`, `weightedEntry:53`, `bodyweightEntry:107`, `coreEntry:161`, `bandEntry:214`, `isBuiltIn:1452`, `findById:1454`, `byCategory:1457`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/definitions/ExerciseCatalogPack.kt` (4): `read:14`, `tileCount:35`, `readBounded:46`, `pinnedPublicMediaUrl:57`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/definitions/ExerciseDiscovery.kt` (8): `searchKey:11`, `equipmentKey:17`, `label:38`, `exerciseRegions:55`, `matches:72`, `discoveryEntry:83`, `oneEditApart:97`, `equipmentLabel:110`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/definitions/ExternalExerciseSources.kt` (15): `entry:88`, `photo:90`, `media:93`, `openAtlas:95`, `diskPack:101`, `load:104`, `downloadPack:127`, `refresh:133`, `publish:166`, `readPack:171`, `validatePack:174`, `parseSnapshot:180`, `parseMedia:216`, `parse:245`, `strings:318`
- `android-app/app/src/main/java/com/aifitnesscoach/core/exercise/definitions/ZingExerciseGuides.kt` (1): `urlFor:60`
- `android-app/app/src/main/java/com/aifitnesscoach/core/localization/LocaleManager.kt` (4): `applyLanguage:11`, `isPersianActive:22`, `layoutDirectionFor:30`, `activeLocale:34`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/ExerciseArtwork.kt` (2): `load:32`, `ExerciseArtwork:44`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/ExerciseAssetCatalog.kt` (6): `repDbPair:21`, `repDbSingle:36`, `notAvailableBand:51`, `entryFor:115`, `allDownloadableExerciseIds:147`, `resolveConfinedMediaFile:154`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/ExerciseAssetDownloadManager.kt` (8): `enqueueDownload:50`, `enqueueBatchDownload:73`, `pauseOrCancel:77`, `cancelAllDownloads:81`, `uniqueWorkName:89`, `doWork:98`, `receive:157`, `downloadFile:231`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/ExerciseAssetModels.kt` (2): `resolveEffectiveStatus:66`, `hasUsableDownloadedMedia:79`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/ExerciseAssetRepository.kt` (8): `observeAllAssetItems:32`, `observeAssetByExerciseId:52`, `getAssetByExerciseId:55`, `reconcileOrphanedDownloads:58`, `importLocalMediaForExercise:80`, `deleteAsset:185`, `deleteAllAssets:194`, `computeStorageBytes:199`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/ExerciseIllustration.kt` (5): `limb:26`, `dumbbells:38`, `ExerciseIllustration:89`, `at:95`, `trace:96`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/ExerciseMediaPlayer.kt` (4): `assetExists:51`, `ExerciseDemoMediaView:65`, `onPlayerError:134`, `onPlayerError:212`
- `android-app/app/src/main/java/com/aifitnesscoach/core/media/TtsCoachManager.kt` (3): `onInit:22`, `speakIfReady:26`, `shutdown:53`
- `android-app/app/src/main/java/com/aifitnesscoach/core/motivation/DailyQuoteSelector.kt` (2): `selectForDate:20`, `distinctLast:76`
- `android-app/app/src/main/java/com/aifitnesscoach/core/motivation/VerifiedQuoteRepository.kt` (3): `getAllVerifiedQuotes:36`, `findById:38`, `builtInVerifiedQuotes:41`
- `android-app/app/src/main/java/com/aifitnesscoach/core/notifications/AppNotificationManager.kt` (6): `ensureChannels:30`, `hasNotificationPermission:58`, `notifyAnalysisComplete:69`, `notifyDownloadEvent:101`, `notifyWorkoutReminder:117`, `postNotification:139`
- `android-app/app/src/main/java/com/aifitnesscoach/core/personalization/PersonalizedGreeting.kt` (14): `resolveTimeOfDay:20`, `sanitizeName:30`, `homeGreeting:35`, `readyPrompt:59`, `workoutCompletionMessage:80`, `dailyMotivationIntro:102`, `cmToInches:133`, `inchesToCm:134`, `kgToLbs:136`, `lbsToKg:137`, `formatHeightForInput:139`, `formatWeightForInput:147`, `formatCleanDecimal:155`, `validateAndBuildProfile:164`
- `android-app/app/src/main/java/com/aifitnesscoach/core/pose/PoseLandmarkerHelper.kt` (6): `initialize:42`, `tryCreateLandmarker:48`, `detectLiveStream:90`, `transformBitmap:109`, `handleResult:128`, `close:157`
- `android-app/app/src/main/java/com/aifitnesscoach/core/pose/PoseModels.kt` (5): `landmark:66`, `hasRequiredLandmarks:69`, `averageConfidence:82`, `angleDegrees2D:99`, `segmentAngleFromVerticalDegrees:122`
- `android-app/app/src/main/java/com/aifitnesscoach/core/security/SecureCredentialStore.kt` (17): `getSecret:21`, `putSecret:22`, `removeSecret:23`, `clearAllSecrets:24`, `hasSecret:25`, `getSecret:34`, `putSecret:36`, `removeSecret:44`, `clearAllSecrets:48`, `getSecret:66`, `putSecret:70`, `removeSecret:80`, `clearAllSecrets:87`, `loadMap:94`, `saveMap:124`, `getOrCreateSecretKey:149`, `providerApiKeyAlias:175`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ui/LayoutSpacing.kt` (2): `ControlFlow:27`, `CenteredContent:37`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ui/MuscleArtwork.kt` (3): `MuscleArtwork:12`, `at:19`, `segment:20`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ui/TrainingVisuals.kt` (1): `TrainingPhotography:18`
- `android-app/app/src/main/java/com/aifitnesscoach/core/ui/theme/Theme.kt` (6): `resolveEffectivePalette:231`, `selectColorScheme:246`, `palettePreviewPrimaryColor:260`, `appPalette:264`, `resolveCoachFontFamily:271`, `AIFitnessCoachTheme:285`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/ai/AIAnalysisScreen.kt` (2): `AIAnalysisScreen:56`, `executeAnalysis:94`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/ai/AIProviderSettingsScreen.kt` (3): `AIProviderSettingsScreen:56`, `openEditorForNew:88`, `openEditorForExisting:107`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/ai/LocalModelManagerScreen.kt` (1): `LocalModelManagerScreen:51`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/ai/ScheduledAnalysisScreen.kt` (2): `ScheduledAnalysisScreen:51`, `updateAndSync:62`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/exercises/CatalogRefreshPanel.kt` (1): `CatalogRefreshPanel:30`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/exercises/ExerciseMediaControls.kt` (3): `hasMotionMedia:31`, `labelResource:39`, `ExerciseMediaControls:46`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/exercises/ExercisesScreen.kt` (7): `ExercisesScreen:100`, `ExerciseListItem:370`, `ExerciseWorkoutSetup:431`, `SectionBlock:739`, `categoryLabel:762`, `sourceLabel:776`, `restoredLoadKg:784`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/exercises/WorkoutSetupValidation.kt` (1): `workoutSetupProblem:10`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/health/HealthScreen.kt` (4): `HealthScreen:53`, `refreshMetrics:83`, `FeatureSwitchRow:342`, `MetricCard:366`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/history/HistoryScreen.kt` (1): `HistoryScreen:54`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/history/TrainingProgress.kt` (1): `summarizeTraining:31`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/history/TrainingProgressView.kt` (1): `TrainingProgressView:40`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/home/DailyMotivationCard.kt` (1): `DailyMotivationCard:48`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/home/HomeScreen.kt` (1): `HomeScreen:60`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/media/ExerciseMediaLibraryScreen.kt` (2): `ExerciseMediaLibraryScreen:65`, `statusDisplay:347`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/onboarding/OnboardingDraft.kt` (5): `next:15`, `previous:16`, `validate:32`, `encode:47`, `restore:50`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/onboarding/OnboardingScreen.kt` (6): `OnboardingScreen:68`, `update:84`, `goTo:85`, `numericText:271`, `WizardChoices:292`, `WizardField:306`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/plan/AdaptiveTraining.kt` (4): `defaultFocus:44`, `recentlyTrained:50`, `suggest:57`, `checkIn:124`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/plan/AdaptiveTrainingPanel.kt` (1): `AdaptiveTrainingPanel:32`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/plan/WeeklyPlan.kt` (3): `encode:15`, `decode:38`, `decodeItem:46`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/plan/WeeklyPlanScreen.kt` (1): `WeeklyPlanScreen:54`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/profile/ProfileScreen.kt` (1): `ProfileScreen:60`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/settings/InterfaceSettings.kt` (1): `InterfaceSettings:27`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/settings/SettingsScreen.kt` (7): `SettingsHome:101`, `SettingsGroup:130`, `SettingsScreen:155`, `SettingsNavCard:551`, `SettingsRow:563`, `ToggleRow:580`, `formatMb:595`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/settings/ThemePreferencesScreen.kt` (1): `ThemePreferencesScreen:51`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/widget/WorkoutWidgetData.kt` (1): `of:12`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/widget/WorkoutWidgets.kt` (9): `onUpdate:32`, `onAppWidgetOptionsChanged:36`, `onReceive:45`, `request:57`, `scheduleNextDay:65`, `widgetIds:76`, `doWork:81`, `views:120`, `destination:161`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/workout/CameraPositionGuide.kt` (3): `CameraPositionGuide:39`, `CameraFramingExample:71`, `CameraPositionInstructions:93`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/workout/WorkoutScreen.kt` (9): `WorkoutScreen:116`, `hasPermission:138`, `SessionBuilderView:283`, `PlannedItemCard:360`, `CameraSetupGuideView:529`, `CameraPermissionRationaleView:607`, `LiveTrackingWorkoutView:643`, `RestTimerView:971`, `WorkoutSummaryView:1001`
- `android-app/app/src/main/java/com/aifitnesscoach/feature/workout/WorkoutViewModel.kt` (27): `manualHoldElapsedMs:106`, `startManualHold:109`, `startQuickExercise:132`, `openSessionBuilder:148`, `openConfiguredPlan:152`, `addExerciseToPlan:162`, `removePlanItem:168`, `movePlanItem:174`, `updatePlanItem:185`, `beginSessionFromPlan:191`, `startLiveTracking:210`, `togglePause:221`, `adjustManualReps:237`, `onPoseFrame:243`, `captureCalibrationPose:289`, `resetCalibration:299`, `continueWithoutCamera:305`, `onFpsUpdated:321`, `completeCurrentSet:325`, `startRestTimer:391`, `skipRestTimer:408`, `finishRestTimer:413`, `finishWorkoutEarly:428`, `saveWorkoutSession:433`, `discardWorkout:528`, `prepareAnalyzerForCurrentItem:534`, `onCleared:546`
- `android-app/app/src/main/java/com/aifitnesscoach/integration/healthconnect/HealthConnectManager.kt` (9): `permissionsForFeatures:55`, `mapExerciseType:74`, `checkAvailability:88`, `getClientOrNull:96`, `getGrantedPermissions:104`, `canReadHealthDataInBackground:111`, `mapExerciseType:122`, `writeWorkoutSession:124`, `readDashboardMetrics:163`
- `android-app/ci/capture-screens.py` (9): `adb:20`, `label:24`, `find_node:28`, `tap:47`, `capture:53`, `sample_png:58`, `video_pixels:111`, `capture_video_playback:115`, `main:165`
- `android-app/tools/import_exercise_sources.py` (1): `main:20`
- `catalog-content/catalog_pack.py` (4): `require:22`, `read_atlas_size:27`, `validate:40`, `main:106`
- `src/App.tsx` (3): `sectionFromHash:16`, `App:34`, `syncLocation:61`
- `src/components/AnalyzerLab.tsx` (2): `AnalyzerLab:46`, `handleReset:79`
- `src/components/AndroidCodeExplorer.tsx` (3): `AndroidCodeExplorer:17`, `handleCopy:41`, `handleDownload:48`
- `src/components/PhonePreview.tsx` (1): `PhonePreview:37`
- `src/engine/poseAnalyzers.ts` (3): `angleDegrees2D:36`, `segmentAngleFromVerticalDeg:48`, `generateSyntheticFrame:56`
