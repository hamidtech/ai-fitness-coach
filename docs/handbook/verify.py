"""Check the generated reader after build.py. No network or production credentials."""
import json, collections, math
from pathlib import Path
from lxml import html
root=Path(__file__).resolve().parent
tree=html.parse(str(root/'out/index.html'),html.HTMLParser(encoding='utf-8'))
ids=tree.xpath('//@id')
assert len(set(ids))==len(ids)
docs=tree.xpath('//article')
targets=[a.get('data-route') for a in docs]
assert len({d.get("data-review-id") for d in docs})==75 and all(len(d.get("data-version",""))==64 for d in docs)
assert len(docs)==75 and len(tree.xpath('//*[@id="bookIndex"]/a'))==25
assert tree.xpath('//nav//a/@href')==['#'+d for d in targets]
assert tree.xpath('//*[@class="catalog"]//a/@href')==['#'+d for d in targets[25:]]
anchors=tree.xpath('//a[starts-with(@href,"#")]/@href')
assert not {a[1:] for a in anchors}-set(ids)-set(targets)-{"review-dashboard"}
assert not tree.xpath('//a[starts-with(@href,"javascript:")]')
for f in tree.xpath('//img/@src')+['/vazir.woff2','/OFL-Vazirmatn.txt']:
 assert (root/'out'/f.lstrip('/')).is_file()
counts={}; pages=0
for d in docs:
 assert d.xpath('.//h1') and d.get('data-src').startswith('https://github.com/hamidtech/ai-fitness-coach/')
 data=d.xpath('./script[@type="application/json"]/text()')
 if data:
  rows=json.loads(data[0])
  counts[d.get('data-route')]=len(rows)-1
  pages+=math.ceil((len(rows)-1)/20)
 else:
  leaves=d.xpath('./section[@class="leaf"]')
  assert leaves and all(e.text_content().strip() for e in leaves)
  pages+=len(leaves)
assert counts=={'og-11':11317,'og-13a':309,'og-13b':620,'og-15a':206}
print(len(docs),'documents,',len(anchors),'internal links,',pages,'pages including',sum(counts.values()),'TSV rows')
