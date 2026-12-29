# 01 — Product, information architecture & interaction audit

شاهد: [landing](https://opengym.ch/)، [demo](https://opengym.ch/demo/#/home)، pinned frontend/src/App.jsx, views/*, components/*; exact routes / settings در [08](08-Independent-Coverage.md).

## 1. Product entry and marketing

| بخش | مکانیسم و جزئیات مشاهده‌شده |
|---|---|
| Nav | هدر سیاه، لوگوی barbell، Features / Screenshots / Demo / Routines / Docs / API / About، GitHub/Discord/حمایت، تغییر زبان؛ Download، contents شناور پایین. banner نسخه iPhone/Watch. |
| Hero | عنوان بزرگ سه خط، خط سوم کم‌رنگ، CTA سبز lime، لینک دانلود/دمو و App Store، preview گوشی واقعی؛ نه کارت generic یا متن تزئینی. |
| Features | شش benefit اصلی، سپس ۱۹ ردیف ویژگی ریزتر همراه icon و توصیف. 5 اسکرین‌شات carousel؛ demo تعاملی؛ open source، self-host، offline و راهنما. |
| Download | Standard/Plus/HD، sizeهای اعلامی سایت 317/426/761 MB و وضوح رسانه متفاوت؛ watch APK، Android بدون اینترنت، F-Droid/Play closed test، iOS App Store، self-host image amd64/arm64 (DOC/marketing؛ نصب نشد). |
| Content | Routine directory / detail، docs، API viewer، privacy، brand kit، درباره سازنده و اجتماع، QR/iOS/Android link، locales. |
| دمو | App مستقل hash-router، دیتای ساختگی و local browser. قابلیت‌های login/trainer/native با condition دیده یا پنهان می‌شوند. |

اصل: landing عمومی جدا از app؛ معرفی→ دمو با دیتای ساختگی → ورود؛ docs/privacy/about قابل بازیابی. ظاهر و mark OpenGym نباید کپی شود.

## 2. معماری اطلاعات اپ

LIVE: ۵ مقصد پایین ثابت Home / Plan / **Start** (action) / Stats / Exercises. در دسکتاپ هم مسیرها پابرجا؛ narrow حدود 640px، صفحات تحلیلی/کتابخانه گسترش (CSS max 1080px). Settings از gear هدر، route مستقل؛ back و scroll restore. Start یک flow ساخت جلسه است، نه insert فرم. Active workout به Home minimize و resume/rest ادامه دارد. Tab change fade، drilldown push/pop، sheet برای تصمیم محلی.

| دامنه | مقصد، صفحه و عملکرد | زمینه ورود/خروج |
|---|---|---|
| Home | day strip انتخاب تاریخ، plan امروز یا rest، شروع/انتخاب routine دیگر، rescheduled day، resume، target عضله، weekly sets، trend، recovery suggestion، routine shortcuts، streak/challenge، gym check-in، weight chart/measurements، recap/year، forgotten/nudges، customize | خلاصه نه همه فرم‌ها. LIVE اکثر کارت‌ها، CODE gated |
| Plan | Schedule/Routines segmented؛ week row + rest، تغییر assignment، rotation بجای fixed weekdays، day override، queue مربی، training blocks، folders/favourites/archive، multi-routine | Routine editor / Programmes / Start؛ CODE resolver |
| RoutineEdit | نام، icon/glyph، fav/folder، note، progression، deload/exclusion، لیست مرتب حرکت+تصویر+count، مجاورت superset، reorder، muscle summary، replace/copy/share/print/delete | حرکت configuration sheet؛ save برنامه، نه history. LIVE |
| Library | 5632 عدد دمو، search، filters/body-part chips، list/grid، By muscle و Ladders، 40 مورد نخست/show more، custom image/video، add-to-plan | detail/target/aliases/history/trend یا pick؛ LIVE |
| CheckIn (route /checkin) | کارت عضویت باشگاه، QR/barcode با مقدار و symbology ذخیره‌شده و تصویر تولیدشده هنگام نمایش؛ scan/import photo/typed fallback با validation، انتخاب آخرین کارت و reorder | Home → Check in. CODE؛ مخصوص ورود باشگاه، نه اندازه‌گیری بدن |
| Daily check-in / weigh-in sheet | فرم روزانه وضعیت/آمادگی و وزن اختیاری قبل شروع؛ امکان Skip؛ پیشنهاد سبک‌تر در صورت شرایط، الزام وزن ندارد | پیش از Start؛ components/DailyCheckin.jsx و sheets.jsx؛ LIVE weigh-in، CODE فرم |
| Workout | elapsed/count/volume، stepper set rows، حرکت فعلی، rest/RIR/RPE، last session، reason progression، swap/remove/reorder/notes، More/Finish؛ card/list/compact/focus/circuit، video/audio | active از builder؛ resume/global timer؛ LIVE یک set، finish CODE |
| History | جلسات تاریخ‌دار، جزئیات، correction day/time، copy/repeat، routine از ثبت، backfill/forgotten، export، recompute PR | از Stats/history و context حرکت |
| Stats | sticky segmented anchors Overview/Body/Lifts/Effort، scroll نه چهار modal، heatmap/year، weekly load، standards، exercise chart، reports/streak | History, Muscles, StructuralBalance, Measurements, Photos, Journal, Tools |
| Muscles (route /muscles) | Explore muscles: front/back قابل انتخاب → تمرینات همان عضله، جزئیات، افزودن به routine یا session builder؛ query ?m=slug و back به Stats/Exercises | CODE؛ مسیر جست‌وجو از Stats یا Exercises |
| Stats → Muscles card | Sets/Fatigue/Strength، window/target/legend، فهرست عضلات، جزئیات هر عضله | LIVE سه حالت؛ این کارت با route مستقل /muscles یکی نیست |
| Measurements | weight/goal، اندازه‌ها و series روز؛ ثبت/ویرایش | body stats→ صفحه ویژه |
| ProgressPhotos | timeline، compare، date EXIF، zoom/gallery/delete/attach | body module؛ بصری نه تشخیص درصد چربی |
| StructuralBalance | نسبت حرکت‌های نماینده/templates، target/result، lifts | stats body/strength، تخمینی |
| Journal | روز و متن freeform، مرور/ویرایش | Home/Stats/export |
| Tools | plate calculator، 1RM و ابزارهای تاریخچه، تجهیزات/unit | domain helper جدا |
| Programmes | برنامه چند هفته‌ای، cycles/goals/weekly schedule/targets | Plan/deload |
| Settings | کامل با search/groups/detail routes؛ visibility mode/module/native/admin | root + 31 page registry |
| Connect/Login/Onboarding | host، auth/mode، permissions، mobile، local/connected/offline | public site ≠ auth |
| Integrations/ApiTokens/Assistants/NetworkLog | status، token scope، assistant link/MCP، log network | Settings/connections |
| Watch pages | Apple Watch, Wear OS, Garmin, Zepp؛ install/pair/permission/snapshot | gated CODE |
| Coach setup/intake/chat | provider/key/config، intake/goals، chat، suggestions validate/accept/reject/history، scheduled review | Plan/active/settings؛ module/owner |
| Trainer/MyTrainer | شاگرد، consent/share scope، routine/queue/suggest/undo/revoke/budgets/notes | grant/server policies |
| Community | exercises/routines/sounds، search/filter/import/publish، moderation | connected/flag |
| Admin/AdminCoach | users/role/server flags/provider budgets/moderation | admin-only؛ نه live guest |
| GymReminder | permission/geofence/schedule/notification | native opt-in |

**همه 29 route و 31 صفحه Settings** همراه path و visibility [فهرست مستقل 08](08-Independent-Coverage.md). View همیشه route مستقل نیست (alias، overlay، nested، conditional).

## 3. Flow: از routine تا exercise ثبت‌شده
1. Home resolve تاریخ/rest/override/rotation/queue/active (resume)؛ routine/freestyle. Plan دستور آینده است؛ workout واقعی محسوب نشود.
2. Quick check-in weigh-in یا skip؛ session snapshot. Routine freeze با حرکت ID، target، planned، source routine، noProg، superset.
3. Catalog/custom: search/alias/bodypart/equipment، image/instructions/muscles/substitution؛ انتخاب معنایی، نه متن آزاد خام.
4. Routine setup: reps/time/distance/cardio، sets/reps/range/load، warm-up/ramp، rest work/بین تمرین/بین warmup، backup، bodyweight/assisted، unilateral/band، unit/tempo/hold/failure، pyramid/intensifier/drop/back-off، machine/plate basis/bar، progression/step/deload/notes. Live Bench Press targets 56/22/22 درصد تخمینی؛ sheet قابل لغو بدون mutation.
5. Start→ active: count completed/total، elapsed/volume، شماره حرکت، context last session و why progression. هر row یک set مستقل، weight/reps/RIR editable، tick completion، stepper، swipe copy/delete/undo؛ notes/options. Actual همان جلسه است نه تغییر برنامه آینده.
6. Live trial: Pull Day 17 set؛ تیک یک ست→ 1/17 و 700 kg، PR toast، rest 1:30 +/-، pause، skip. Home رفتن timer را قطع نکرد. **Finish/save انجام نشد**؛ read-only، فقط رفتار trial دمو محلی.
7. CODE: Finish→ summary completed only، PR compare، notes/start/end/date/timezone، save/history، health export اگر permission/mode. Correction/backfill، PR rebuild، import.
8. Failure: resume بعد app kill، discard active، swap/drop/skips، stale history، rest alarm/background محدود native، offline queue و sync revision conflict. [03](03-Architecture-Data-API.md) و [04](04-Training-Logic-Analytics.md).

## 4. Flow: تحلیل، بدن، تاریخچه و تنظیمات
**Stats (LIVE).** top numbers→ heatmap/year و weekly/monthly، تاریخچه/effort/body. Range 1m/3m/1y/all یا range خاص؛ وزن واقعی با trend، lift metric 1RM/top set/tooltip؛ strength levels با body mass/sex/age، defaults برچسب. Effort denominator تعداد rated sets، توزیع RIR؛ missing به‌عنوان effort=0 نیست. گزارش print/export در کد. Body photos/measurement جدا از آناتومی.

**Stats → Muscles (LIVE).** این کارت تحلیلی در Stats قرار دارد؛ route /muscles صفحه مرور تمرینِ هر عضله است. Sets: front/back و legend set در window، planned vs completed، marker target/untrained. Fatigue: نارنجی/قرمز/زرد/ready، time-to-ready؛ Strength: شاخص صرفاً مدل‌محور زمان از آخرین ست کامل غیر-warmup برای هر عضله، نه مقایسه عملکرد واقعی 1RM یا قدرت عضله؛ سبز/زرد و floor. کلیک muscle به context. 2D ساده بدون skull/viscera، نه 3D. یک transition/overlay حین rendering دیده و رفع شد؛ performance اندازه‌گیری نشده.

**Settings (LIVE).** full page search/groups training / set once / connections / housekeeping. keywords/title/options ترجمه، direct page/flash option. Look & Home: dark/light/system، 9 swatches + custom، icon choice، text/motion، diagram sex جدا از drawing، streak/seasonal، custom Home/Stats. destructive confirm، نه یک modal همه تنظیمات. 
**Modules:** source 13، demo 12 visible: Effort/plates-warmup/strength/videos/watch/gym check-in/body/health/motivation/coach/integrations/community/seasonal. Community gated. Presets Just Training (effort/plates/watch)، Training and Body (+strength/body/health)، Everything؛ Custom بعد تغییر. Off داده را حذف نمی‌کند؛ Home/Stats/Settings/search/notifications/widgets hide/pause؛ MCP هنوز می‌خواند. Core always on.

## 5. UX rules worth carrying over (not copying)
- Today → specific action; row-level actual set edit بدون ترک context. یک generic add log برای food/training ناکافی است.
- Grouped lists، sparing cards، زیرصفحه، empty state+next action، local sheet، search/back؛ settings first-class.
- Module hide ≠ access policy ≠ data deletion. State planned/active/completed/corrected/imported/pending approval/canceled/unknown/explicit none جدا.
- Daily nutrition از Nutrition قدیمی به domain-first (meal timeline, food lookup, intake quantity, detail, water). 
- Redesign بر مبنای visual direction تأییدشده FitAtlas و brand خودش؛ mobile/desktop user journey قبل styling تثبیت شود.
