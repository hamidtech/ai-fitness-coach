const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)], articles=all('article'), links=all('nav a'),fa=n=>n.toLocaleString('fa-IR')
// Browser hash navigation must not scroll past the cover or a restored position.
$('archive').id='researchHome'
const phone=matchMedia('(max-width:900px)'),root=document.documentElement
let active=null,timeout,saveTimer,zoom=0
function get(k,d){try{return JSON.parse(localStorage.getItem('atlas-'+k))??d}catch{return d}}
function set(k,v){try{localStorage.setItem('atlas-'+k,JSON.stringify(v));return true}catch{return false}}
function say(t){$('notice').textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>$('notice').textContent='',2400)}
let marks=new Set(get('saved',[]))
function turn(id,i){const a=$(id);a.hidden=!articles[i];if(!a.hidden){a.href='#'+articles[i].dataset.route;a.querySelector('span').textContent=links[i].dataset.short;let x=document.createElement('small');x.textContent=id==='prev'?'فصل قبل':'فصل بعد';a.querySelector('span').prepend(x)}}
function stamp(){
 for(let i=0;i<links.length;i++)links[i].querySelector('i').hidden=!marks.has(articles[i].dataset.route)
 let b=marks.has(active.dataset.route);$('mark').setAttribute('aria-pressed',b);$('mark').title=b?'حذف نشان فصل':'نشان‌گذاری فصل';$('mark').setAttribute('aria-label',$('mark').title)
}
$('mark').onclick=()=>{if(marks.has(active.dataset.route))marks.delete(active.dataset.route);else marks.add(active.dataset.route);stamp();say(set('saved',[...marks])?(marks.has(active.dataset.route)?'نشان فصل به فهرست اضافه شد':'نشان فصل حذف شد'):'ذخیره در این مرورگر ممکن نیست')}
function drawer(open){
 $('drawer').classList.toggle('open',open);$('shade').hidden=!open;$('menu').setAttribute('aria-expanded',open)
 $('content').inert=open;document.querySelector('header').inert=open
 if(open){$('closemenu').focus();document.querySelector('nav [aria-current]')?.scrollIntoView({block:'nearest'})}else if(phone.matches)$('menu').focus({preventScroll:true})
}
$('menu').onclick=()=>drawer(true);$('shade').onclick=$('closemenu').onclick=()=>drawer(false);phone.addEventListener('change',()=>drawer(false))
function closeAll(){document.querySelector('dialog[open]')?.close();if(!$('shade').hidden)drawer(false)}
const boundary=all('#bookIndex a').length
let page=1,amount=1,showingIndex=false
function remember(){if(active&&!showingIndex){set('last',active.dataset.route);set('page-'+active.dataset.route,page);set('pos-'+active.dataset.route+'-'+page,window.scrollY);if(articles.indexOf(active)<boundary)set('book',active.dataset.route)}}
function progress(){let max=root.scrollHeight-innerHeight;$('progress').style.width=Math.min(100,Math.max(0,100*(page-1+scrollY/Math.max(max,1))/Math.max(amount,1)))+'%'}
function tableLayout(t){
 if(t.dataset.ready)return
 let names=[...t.querySelectorAll('thead th')].map(h=>h.textContent)
 if(!names.length)return
 for(let row of t.querySelectorAll('tbody tr')){
  for(let [i,c] of [...row.cells].entries())c.dataset.label=names[i]||''
 }
 t.dataset.ready='1'
}
function dataTable(art){
 let input=art.querySelector('.filter')
 if(!art._table){
  art._table=JSON.parse(art.querySelector('script').textContent)
  input.oninput=()=>{page=1;panel(art);history.replaceState({},'','#'+art.dataset.route)}
 }
 const [cols,...rows]=art._table,v=norm(input.value)
 let subset=v?rows.filter(row=>norm(row.join(' ')).includes(v)):rows
 amount=Math.max(1,Math.ceil(subset.length/20));page=Math.min(page,amount)
 const table=document.createElement('table');table.dir='ltr'
 let h=table.createTHead().insertRow()
 for(let c of cols){let th=document.createElement('th');th.textContent=c;h.append(th)}
 let body=table.createTBody()
 for(let row of subset.slice((page-1)*20,page*20)){
  let tr=body.insertRow()
  for(let cell of row)tr.insertCell().textContent=cell
 }
 art.querySelector('.matches').textContent=subset.length?fa(subset.length)+' نتیجه · صفحهٔ '+fa(page)+' از '+fa(amount):'نتیجه‌ای پیدا نشد.'
 art.querySelector('.rows').replaceChildren(...(subset.length?[table]:[]))
 tableLayout(table)
}
function panel(art){
 if(art.querySelector('.filter'))dataTable(art)
 else{
  const sections=[...art.querySelectorAll(':scope > .leaf')]
  amount=sections.length;page=Math.min(page,amount)
  sections.forEach((s,i)=>{s.hidden=i!==page-1;if(!s.hidden)s.querySelectorAll('table').forEach(tableLayout)})
 }
 $('jumpPanel').hidden=amount<=1
 $('earlyBack').disabled=page===1;$('earlyForward').disabled=page===amount
 $('pager').hidden=amount<=1;$('pageBack').disabled=page===1;$('pageForward').disabled=page===amount
 $('totalPages').textContent='از '+fa(amount)
 let p=$('pagePick');if(p.length!==amount){p.replaceChildren();let frag=document.createDocumentFragment();for(let i=1;i<=amount;i++)frag.append(new Option(fa(i),i));p.append(frag)}p.value=page
 $('continued').hidden=page===1||!!art.querySelector('.filter')
 $('continued').textContent=art.querySelector('h1').textContent
 $('jumpPicker').textContent='صفحهٔ '+fa(page)+' از '+fa(amount)
 $('length').hidden=amount>1
 $('length').textContent=amount>1?'صفحهٔ '+fa(page)+' از '+fa(amount):fa(Math.ceil(art.textContent.trim().split(/\s+/).length/190))+' دقیقه مطالعه'
}
function locationOf(id){let [slug,pos]=id.split('/');return [slug,Number.isSafeInteger(+pos)&&+pos>0?+pos:1]}
function read(route,restore=false,anchor=null,filter=null){
 let [id,n]=locationOf(route),idx=articles.findIndex(a=>a.dataset.route===id)
 closeAll()
 const reviewing=id==='review-dashboard'
 showingIndex=id==='archive'||reviewing
 if(idx<0)idx=0
 const arc=!reviewing&&(showingIndex||idx>=boundary)
 active=showingIndex?null:articles[idx];page=n;amount=1
 $('bookIndex').hidden=arc;$('archiveIndex').hidden=!arc;$('tocTitle').textContent=arc?'فهرست پژوهش‌ها':'فهرست فصل‌ها'
 let savedBook=get('book',articles[0].dataset.route),savedPage=get('page-'+savedBook,1)
 $('bookLink').href='#'+savedBook+(savedPage>1?'/'+savedPage:'')
 for(let [name,selected] of [['archiveLink',arc],['bookLink',!arc&&!reviewing],['reviewLink',reviewing]])if(selected)$(name).setAttribute('aria-current','page');else $(name).removeAttribute('aria-current')
 $('researchHome').hidden=!showingIndex||reviewing;$('reviewDashboard').hidden=!reviewing;$('mark').disabled=showingIndex
 $('continued').hidden=$('jumpPanel').hidden=true
 $('archiveTrail').hidden=!arc||showingIndex
 $('context').hidden=$('turn').hidden=$('pager').hidden=$('origin').hidden=showingIndex
 $('cover').hidden=$('homeLinks').hidden=idx!==0||showingIndex
 articles.forEach((a,i)=>{a.hidden=a!==active;const l=links[i];if(a===active)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current')})
 if(showingIndex){
  $('mark').setAttribute('aria-pressed','false');document.title=reviewing?'بازبینی مستندات | فیت‌اطلس':'پژوهش و ممیزی | فیت‌اطلس';$('drawer').scrollTop=0
 }else{
  const i=arc?idx-boundary:idx,count=arc?articles.length-boundary:boundary
  document.title=active.querySelector('h1').textContent+' | فیت‌اطلس'
  $('origin').href=active.dataset.src;$('sourceName').textContent=links[idx].dataset.short
  $('chapter').textContent=(arc?'سند ':'فصل ')+fa(i+1)+' از '+fa(count)
  if(filter!==null&&active.querySelector('.filter'))active.querySelector('.filter').value=filter
  panel(active);turn('prev',idx-1);turn('next',idx+1)
  $('prev').hidden=i===0;$('next').hidden=i===count-1
  for(let k of ['prev','next'])if(!$(k).hidden)$(k).querySelector('small').textContent=(arc?'سند ':'فصل ')+(k==='prev'?'قبل':'بعد')
  stamp()
  if(!phone.matches){let l=links[idx],p=$('drawer');if(l.offsetTop<p.scrollTop||l.offsetTop+l.offsetHeight>p.clientHeight+p.scrollTop)p.scrollTop=l.offsetTop-p.clientHeight/3}
 }
 $('content').focus({preventScroll:true});if(!arc&&!idx)draw()
 if(anchor)anchor.scrollIntoView({block:'start'});else window.scrollTo(0,restore&&active?get('pos-'+active.dataset.route+'-'+page,get('pos-'+active.dataset.route,0)):0)
 reviewNavigate(active,reviewing,route);progress();remember()
}
function go(route,anchor=null,filter=null){
 remember()
 if(location.hash!=='#'+route)history.pushState({},'','#'+route)
 read(route,false,anchor,filter)
}
function jump(n){if(active&&n>0&&n<=amount)go(active.dataset.route+(n>1?'/'+n:''))}
$('earlyBack').onclick=$('pageBack').onclick=()=>jump(page-1);$('earlyForward').onclick=$('pageForward').onclick=()=>jump(page+1)
$('jumpPicker').onclick=()=>{$('pagePick').scrollIntoView({block:'center'});$('pagePick').focus({preventScroll:true})}
$('pagePick').onchange=e=>jump(+e.target.value)
$('top').onclick=()=>{window.scrollTo(0,0);$('content').focus({preventScroll:true})}
history.scrollRestoration='manual'
addEventListener('popstate',()=>read(location.hash.slice(1)||articles[0].dataset.route,true))
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();if(a.classList.contains('skip')){$('content').focus();return}if(a.id==='bookLink'&&(showingIndex||articles.indexOf(active)>=boundary)){remember();history.pushState({},'',a.hash);read(a.hash.slice(1),true);return}go(a.hash.slice(1),a._target,a._filter??null)})
addEventListener('scroll',()=>{progress();clearTimeout(saveTimer);saveTimer=setTimeout(remember,160)},{passive:true});addEventListener('pagehide',remember)
const norm=t=>t.toLowerCase().normalize('NFKC').replace(/ۀ/g,'ه').replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\s\u200c\u200e\u200f]/g,'').replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
function search(){
 const term=$('query').value,v=norm(term);$('results').replaceChildren();let n=0
 for(let [i,art] of articles.entries()){
  const isData=!!art.querySelector('.filter')
  const a=v&&!norm(links[i].dataset.short).includes(v)?[...art.querySelectorAll('h1,h2,h3,p,li,tr,pre')].find(e=>norm(e.textContent).includes(v)):art.querySelector('h1')
  if(!a&&(!isData||!norm(art.querySelector('script').textContent).includes(v)))continue
  let section=a?.closest('.leaf'),pn=section?[...art.children].indexOf(section)+1:1
  let l=document.createElement('a');l.href='#'+art.dataset.route+(pn>1?'/'+pn:'');l._target=v&&a?.tagName!=='H1'?a:null
  if(isData)l._filter=a?'':term
  l.textContent=(i<boundary?'فصل '+fa(i+1):'آرشیو '+fa(i-boundary+1))+' · '+links[i].dataset.short
  if(v&&a?.tagName!=='H1'){let span=document.createElement('span');span.dir='auto';span.textContent=a?a.textContent.trim().slice(0,175)+(a.textContent.length>175?'…':''):'جست‌وجوی عبارت در ردیف‌ها';l.append(span)}
  $('results').append(l);n++
 }
 $('count').textContent=n?fa(n)+' سند'+(v?' مرتبط':''):'نتیجه‌ای پیدا نشد. عبارت کوتاه‌تری امتحان کنید.'
}
let pending
$('query').oninput=()=>{clearTimeout(pending);pending=setTimeout(search,140)}
$('find').onclick=()=>{closeAll();$('query').value='';search();$('search').showModal();$('query').focus()}
$('display').onclick=()=>{$('preferences').showModal();$('display').setAttribute('aria-expanded',true)}
for(let d of all('dialog')){d.querySelector('.dt button').onclick=()=>d.close();d.addEventListener('close',()=>$('display').setAttribute('aria-expanded',false));d.onclick=e=>{if(e.target===d){let b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}}
function measure(z){zoom=Math.max(-2,Math.min(5,z));set('zoom',zoom);root.style.setProperty('--text',(18+zoom*2)+'px');$('size').textContent=fa(18+zoom*2);$('shrink').disabled=zoom===-2;$('grow').disabled=zoom===5;progress()}
function theme(t){root.dataset.theme=t;try{localStorage.setItem('fa-book-theme',t)}catch{}all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===t));document.querySelector('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim()}
$('shrink').onclick=()=>measure(zoom-1);$('grow').onclick=()=>measure(zoom+1);all('[data-mode]').forEach(b=>b.onclick=()=>theme(b.dataset.mode));$('reset').onclick=()=>{measure(0);theme('light')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('shade').hidden)drawer(false);if(!e.target.matches('input,select,textarea,[contenteditable]')&&(e.key==='/'&&!e.ctrlKey&&!e.metaKey)&&!document.querySelector('dialog[open]')){e.preventDefault();$('find').click()}})
function draw(){
 const c=document.querySelector('canvas'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return
 const d=Math.min(devicePixelRatio,2);c.width=w*d;c.height=h*d;const ctx=c.getContext('2d');ctx.scale(d,d)
 ctx.save();ctx.translate(w*.215,h*.445);ctx.rotate(-.45);ctx.scale(w/720,h/270)
 for(let n=1;n<44;n++){const r=n*7.1+44;ctx.beginPath();for(let i=0;i<=220;i++){let a=2*Math.PI*i/220,R=r*(1+.098*Math.sin(3*a+n*.062)+.064*Math.cos(5*a-.045*n)+.026*Math.sin(7*a+.087*n)),x=R*Math.cos(a)*1.23,y=R*Math.sin(a)*.89;ctx.lineTo(x+n*1.6,y+.73*n)}ctx.closePath();ctx.lineWidth=n%5===0?1.3:.85;ctx.strokeStyle='rgba(97,218,183,'+Math.max(0,.49-n*.0115)+')';ctx.stroke()}ctx.restore()
}
addEventListener('resize',()=>{draw();progress()});theme(root.dataset.theme||'light');measure(get('zoom',0))
/*REVIEW_JS*/
const initial=get('last',articles[0].dataset.route),lastPage=get('page-'+initial,1)
const first=location.hash.slice(1)||initial+(lastPage>1?'/'+lastPage:'')
const resume=!location.hash||performance.getEntriesByType('navigation')[0]?.type==='reload'
if(!location.hash)history.replaceState({},'','#'+first)
read(first,resume)
const startY=window.scrollY
let interacted=false
for(const e of ['pointerdown','keydown','wheel','touchstart'])addEventListener(e,()=>{interacted=true},{once:true,passive:true})
addEventListener('load',()=>{if(!interacted&&location.hash.slice(1)===first)window.scrollTo(0,startY);draw();progress()},{once:true})
document.fonts.ready.then(()=>{draw();progress()})
