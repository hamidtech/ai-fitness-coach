"""Build the standalone public reader and a Cloudflare Worker with isolated optional review bindings."""
from pathlib import Path
import subprocess,json,html,re,base64,gzip,hashlib
here=Path(__file__).resolve().parent
read=here/'reader'
brand=here.parents[1]/'public/brand'
dest=here/'out';dest.mkdir(exist_ok=True)
def icon(n):
 paths={'menu':'M3 5H21M3 12H21M3 19H21','bookmark':'M6 3H18V21L12 17L6 21Z','close':'M5 5L19 19M19 5L5 19','search':'M20.5 20.5L16 16M18 10.5A7.5 7.5 0 1 0 3 10.5A7.5 7.5 0 0 0 18 10.5','minus':'M5 12H19','plus':'M5 12H19M12 5V19','type':'M3 8V5H17V8M10 5V20M7 20H13M16 13V11H22V13M19 11V20M17 20H21','left':'M20 12H4M11 5L4 12L11 19','right':'M4 12H20M13 5L20 12L13 19','code':'M7 6L2 12L7 18M17 6L22 12L17 18M14 4L10 20'}
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
doc=(read/'template.html').read_text()
doc=re.sub('@([a-z]+)',lambda m:icon(m[1]),doc)
nav=body=''
labels=['هویت فیت‌اطلس','چرا ساختیم؟','مسئله‌ها و شواهد','استراتژی محصول','خدمات ما','نقشهٔ راه','استفاده از تجربه‌های قبلی','نیازمندی‌های توسعه','زیرساخت و میزبانی','داده و مهاجرت','ثبت تمرین و اطلس بدن','دستیار هوشمند و MCP','دسترسی و رضایت','طراحی و تجربهٔ کاربر','سنجش و عملیات','تصمیم‌های باز و منابع']
groups={1:'بنیان محصول',4:'مسیر توسعه',8:'معماری و منطق ثبت',13:'اعتماد و کیفیت'}
labels+=['نقشهٔ اسناد و ۱۲ تصمیم','سفر کاربر و نقشهٔ خدمت','تنظیمات و اجزای رابط','روابط داده و واژه‌نامه','قواعد ست و پیشرفت','قراردادهای تبادل','اولویت و مدل عرضه','تصمیم‌های مهندسی و ریسک','کنترل پوشش ممیزی']
groups[17]='مرجع نیازمندی‌ها'
groups[23]='تصمیم و کنترل کیفیت'
repo=here.parents[1]
docs=here.parent
research=docs/'research'
og=research/'opengym'
gh='https://github.com/hamidtech/ai-fitness-coach/'
blob=gh+'blob/docs/opengym-audit-2026-12-29/'
legacy='8dd8c25ac3d4cad64b0204c9ba39186e8d40dddf'
files=sorted((here/'chapters').glob('*.md'))
assert len(files)==len(labels)
from lxml import html as lh,etree
from copy import deepcopy
import csv,os
entries=[(f,f.stem[3:],labels[i],groups.get(i+1)) for i,f in enumerate(files)]
archive=[]
def add(file,slug,title,section=None):
 assert file.is_file(),file
 archive.append((file,slug,title,section))
for i,(f,t,sid) in enumerate(zip(sorted((research/'legacy').glob('*.md')),['دفتر تغذیه و فرمول‌ها','اپ مربی اندروید','فاصلهٔ وب با محصولات قبلی'],['nutrition','android','gap'])):
 add(f,'audit-'+sid,t,'سه ممیزی اصلی' if i==0 else None)
add(og/'README.md','opengym','راهنمای پژوهش OpenGym','پژوهش OpenGym')
titles=['سفرها و صفحات','طراحی، آیکون و متریال','معماری و همگام‌سازی','منطق تمرین و تحلیل','یکپارچه‌سازی و امنیت','مقایسهٔ چهارطرفه','نمایهٔ توابع و سورس','بازبینی مستقل','عملیات OpenAPI','شواهد و تصاویر','نمایهٔ نمادهای کد','۳۱ مسیر تنظیمات','چرخهٔ عمر داده','آزمون‌های منطق','امنیت و دسترسی API','رفتار و کیفیت رابط','پرسش‌های حل‌نشده']
for i,t in enumerate(titles,1):
 add(next(og.glob(f'{i:02}-*')),'og-'+str(i).zfill(2),f'{i:02} · '+t,'مرحلهٔ دوم OpenGym' if i==12 else None)
for n,t in [('13a','فیلدهای پروفایل'),('13b','فیلدهای نوع‌ها'),('15a','مسیرهای سرویس')]:
 add(next(og.glob(n+'-*')),'og-'+n,n+' · '+t,'پیوست‌های فنی' if n=='13a' else None)
add(og/'phase2-evidence/README.md','og-evidence','روش تکرار و نتایج آزمون')
for p,t in [('interface-system','سیستم طراحی تغذیه'),('emil-ui-review','نقد تعامل و حرکت')]:
 add(here/'history/nutrition'/(p+'.md'),'nutrition-'+p,t,'اسناد داشبورد تغذیه' if p=='interface-system' else None)
android=here/'history/android'
for i,(p,t) in enumerate([('README','معرفی مربی قدیمی'),('android-app/README','راهنمای اپ اندروید'),('android-app/DESIGN','طراحی اندروید'),('android-app/DEPENDENCY_AUDIT','ممیزی وابستگی‌ها'),('catalog-content/README','کاتالوگ تمرین'),('android-app/app/src/main/assets/README_ASSETS','منابع محلی'),('docs/opengym-feature-audit','مقایسهٔ قبلی با OpenGym'),('docs/releases/v1.0.0','انتشار نسخهٔ نخست')]):
 add(android/(p+'.md'),'android-'+str(i+1),t,'بایگانی اندروید' if not i else None)
for i,(p,t) in enumerate([('README','معرفی مخزن'),('ROADMAP','نقشهٔ راه اولیه'),('ATTRIBUTION','مجوز و انتساب'),('docs/README','سند تحویل'),('docs/product','قرارداد نمونهٔ منتخب'),('docs/brand/README','دفتر برند'),('docs/architecture','معماری اولیه'),('docs/migration','دستور مهاجرت'),('docs/chat-instructions','دستور چت و ابزارها'),('docs/sharing','اشتراک و فایل سلامت'),('docs/analytics','گزارش‌گیری و جست‌وجو'),('docs/live','استقرار و محیط'),('docs/release','کنترل و بازیابی'),('docs/handbook/PRODUCT','تعریف کتابچه'),('docs/handbook/DESIGN','طراحی کتابچه')]):
 add(repo/(p+'.md'),'ref-'+p.split('/')[1 if p=='docs/brand/README' else -1].replace('README','handoff' if p.startswith('docs/') else 'repo'),t,'اسناد فیت‌اطلس' if not i else None)
ids={f:slug for f,slug,*_ in entries+archive}
assert len(ids)==len(set(ids.values()))==len(entries)+len(archive)
assert not set(docs.rglob('*.md'))-set(ids)-{here/'README.md',here/'review/TECHNICAL.md'},set(docs.rglob('*.md'))-set(ids)
def fmt(i):return str(i).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
def link(x,f):
 if android in f.parents and x.startswith(gh+'blob/main/'):
  target=android/x.removeprefix(gh+'blob/main/')
  if target in ids:return '#'+ids[target]
 if x=="pipeline":return "https://github.com/MervinR07/open-anatomy-3d"
 if x.startswith('https://raw.githubusercontent.com/hamidtech/ai-fitness-coach/main/') and android in f.parents:return x.replace('/main/','/'+legacy+'/')
 if x.startswith(('http://','https://','mailto:','#')):return x
 if x.endswith('OFL-Vazirmatn.txt'):return '/OFL-Vazirmatn.txt'
 dest=Path(os.path.normpath(f.parent/x.split('#')[0]))
 if dest in ids:return '#'+ids[dest]
 if android in f.parents:
  return gh+('tree/' if x.endswith(('/','exercise_sources')) else 'blob/')+legacy+'/'+str(dest.relative_to(android))
 assert dest.exists() or x in ['../design/baseline/index.html','design/baseline/index.html','brand/tokens.json'],(dest,x)
 return blob+str(dest.relative_to(repo))
def elemstr(e):return lh.tostring(e,encoding='unicode')
def build(f,slug,t):
 if f.suffix=='.tsv':
  rows=list(csv.reader(f.open(encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE))
  assert all(len(r)==len(rows[0]) for r in rows)
  data=json.dumps(rows,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
  return f'<h1>{t}</h1><p>این نمایه {fmt(len(rows)-1)} ردیف دارد. نام تابع، مسیر یا فیلد را در جدول جست‌وجو کنید.</p><label>جست‌وجو در ردیف‌ها<input class="filter" type="search" dir="auto" placeholder="بخشی از متن ردیف"></label><div class="matches" aria-live="polite"></div><script type="application/json">{data}</script><div class="rows"></div>'
 s=subprocess.check_output(['pandoc','--from=gfm-raw_html','--to=html5','--wrap=none','--no-highlight',str(f)]).decode()
 tree=lh.fragment_fromstring(s.replace('<user>','&lt;user&gt;'),create_parent='section')
 for e in tree.xpath('//*[@id]'):del e.attrib['id']
 for e in tree.xpath('//colgroup'):e.drop_tree()
 for e in tree.xpath('//a[@href]'):e.set('href',link(e.get('href'),f))
 for e in tree.xpath('//img'):
  assert e.get('src')=='../../public/brand/horizontal-primary.svg'
  e.set('src','/brand.svg')
 for e in tree.xpath('//h1|//h2|//h3|//p|//li|//td|//th|//summary'):e.set('dir','auto')
 if slug=='og-evidence':
  tree.append(lh.fragment_fromstring('<div><h2>پرونده‌های آزمون با دادهٔ ساختگی</h2><ul>'+''.join(f'<li dir="ltr"><a href="{blob+str(p.relative_to(repo))}">{p.name}</a></li>' for p in sorted(f.parent.glob('*')) if p!=f)+'</ul></div>'))
 for e in tree.xpath('//table'):
  if len(e.xpath('./thead/tr/th'))>4:e.set('class','wide')
  rows=e.xpath('./tbody/tr')
  if len(rows)>16:
   sample=deepcopy(e)
   for tr in sample.xpath('./tbody/tr'):tr.drop_tree()
   for j in range(0,len(rows),16):
    copy=deepcopy(sample)
    copy.find('tbody').extend(rows[j:j+16])
    e.addprevious(copy)
   e.drop_tree()
 pages=[[]];size=0
 for e in list(tree):
  weight=len(e.text_content().split())+15*len(e.xpath('.//tr'))+len(e.text_content())//24
  if size>0 and (size>520 and e.tag in ['h2','h3'] or size+weight>850 and size>160) and pages[-1][-1].tag not in ['h1','h2','h3','h4']:
   pages.append([]);size=0
  pages[-1].append(e);size+=weight
 return ''.join('<section class="leaf">'+''.join(map(elemstr,part))+'</section>' for part in pages)
archiveNav=''
cards=''
review_ids=json.loads((here/'review-ids.json').read_text())
assert set(review_ids)=={slug for _,slug,*_ in entries+archive}
assert len(set(review_ids.values()))==len(review_ids) and all(re.fullmatch('[a-z0-9-]+',v) for v in review_ids.values())
review_manifest=[]
for i,(f,slug,label,group) in enumerate(entries+archive):
 arc=i>=len(entries);num=fmt(i+1-(len(entries) if arc else 0))
 line=(f'<h2>{group}</h2>' if group else '')+f'<a href="#{slug}" data-short="{label}"><small>{num}</small><span>{label}</span><i hidden>{icon("bookmark")}</i></a>'
 if arc:
  archiveNav+=line
  if group:cards+=('</div>' if cards else '')+f'<div><h2>{group}</h2>'
  cards+=f'<a href="#{slug}"><small>{num}</small><span>{label}</span>{icon("left")}</a>'
 else:nav+=line
 version=hashlib.sha256(f.read_bytes()+b'\0'+label.encode()).hexdigest()
 review_id=review_ids[slug]
 review_manifest.append(dict(id=review_id,route=slug,title=label,version=version,group='archive' if arc else 'chapter'))
 body+=f'<article id="doc-{slug}" data-route="{slug}" data-review-id="{review_id}" data-version="{version}" data-src="{blob+str(f.relative_to(repo))}" hidden>'+build(f,slug,label)+'</article>'
nav='<div id="bookIndex">'+nav+'</div><div id="archiveIndex" hidden>'+archiveNav+'</div>'
doc=doc.replace('<!--CARDS-->',cards+'</div>').replace('ARCHIVECOUNT',fmt(len(archive))).replace('BOOKCOUNT',fmt(len(entries)))
print('book, archive',len(entries),len(archive))
doc=doc.replace('<!--NAV-->',nav).replace('<!--TEXT-->',body).replace('/*CSS*/',(read/'styles.css').read_text()+'\n'+(read/'review.css').read_text()).replace('/*JS*/',(read/'read.js').read_text().replace('/*REVIEW_JS*/',(read/'review.js').read_text()))
assets={'index.html':('text/html; charset=utf-8',doc.encode()),'vazir.woff2':('font/woff2',(read/'Vazirmatn-Variable.woff2').read_bytes()),'OFL-Vazirmatn.txt':('text/plain; charset=utf-8',(read/'OFL-Vazirmatn.txt').read_bytes())}
for k,n in [('brand','horizontal-primary'),('reverse','horizontal-reverse'),('symbol','symbol-reverse'),('mark','symbol-primary')]:assets[k+'.svg']=('image/svg+xml',(brand/(n+'.svg')).read_bytes())
packed={}
for k,(mime,data) in assets.items():
 (dest/k).write_bytes(data)
 binary=k.endswith('woff2');arr=data if binary else gzip.compress(data,mtime=0)
 packed['/'+k]=[mime,base64.b64encode(arr).decode(),hashlib.sha256(data).hexdigest()[:16],not binary]
js='const files='+json.dumps(packed,separators=(',',':'))+';\nconst REVIEW_DOCS='+json.dumps(review_manifest,ensure_ascii=False,separators=(',',':'))+';\n'+(read/'review-api.js').read_text()+'\n'+(read/'worker.js').read_text()
(dest.parent/'worker.mjs').write_text(js)
print(len(doc),len(js))
