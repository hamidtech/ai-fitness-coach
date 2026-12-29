"""Build the standalone public reader and a zero-binding Cloudflare Worker."""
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
base='https://github.com/hamidtech/ai-fitness-coach/blob/docs/opengym-audit-2026-12-29/docs/research/'
files=sorted((here/'chapters').glob('*.md'))
assert len(files)==len(labels)
for i,f in enumerate(files,1):
 slug=f.stem[3:]; label=labels[i-1];num=str(i).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
 if i in groups:nav+='<h2>'+groups[i]+'</h2>'
 nav+=f'<a href="#{slug}" data-short="{label}"><small>{num}</small>{label}<i hidden>{icon("bookmark")}</i></a>'
 s=subprocess.check_output(['pandoc','--from=gfm','--to=html5','--wrap=none',str(f)]).decode()
 s=re.sub(r'<colgroup>.*?</colgroup>','',s,flags=re.S)
 s=s.replace('href="../../research/', 'href="'+base).replace('../reader/OFL-Vazirmatn.txt','/OFL-Vazirmatn.txt')
 s=re.sub(' id="[^"]+"','',s)
 body+=f'<article id="{slug}" hidden>'+s+'</article>'
doc=doc.replace('<!--NAV-->',nav).replace('<!--TEXT-->',body).replace('/*CSS*/',(read/'styles.css').read_text()).replace('/*JS*/',(read/'read.js').read_text())
assets={'index.html':('text/html; charset=utf-8',doc.encode()),'vazir.woff2':('font/woff2',(read/'Vazirmatn-Variable.woff2').read_bytes()),'OFL-Vazirmatn.txt':('text/plain; charset=utf-8',(read/'OFL-Vazirmatn.txt').read_bytes())}
for k,n in [('brand','horizontal-primary'),('reverse','horizontal-reverse'),('symbol','symbol-reverse'),('mark','symbol-primary')]:assets[k+'.svg']=('image/svg+xml',(brand/(n+'.svg')).read_bytes())
packed={}
for k,(mime,data) in assets.items():
 (dest/k).write_bytes(data)
 binary=k.endswith('woff2');arr=data if binary else gzip.compress(data,mtime=0)
 packed['/'+k]=[mime,base64.b64encode(arr).decode(),hashlib.sha256(data).hexdigest()[:16],not binary]
js='const files='+json.dumps(packed,separators=(',',':'))+';\n'+(read/'worker.js').read_text()
(dest.parent/'worker.mjs').write_text(js)
print(len(doc),len(js))
