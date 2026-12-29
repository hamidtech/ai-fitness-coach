const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)], articles=all('article'), links=all('nav a'),fa=n=>n.toLocaleString('fa-IR')
const phone=matchMedia('(max-width:900px)'),root=document.documentElement
let active=null,timeout,saveTimer,zoom=0
function get(k,d){try{return JSON.parse(localStorage.getItem('atlas-'+k))??d}catch{return d}}
function set(k,v){try{localStorage.setItem('atlas-'+k,JSON.stringify(v));return true}catch{return false}}
function say(t){$('notice').textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>$('notice').textContent='',2400)}
let marks=new Set(get('saved',[]))
function turn(id,i){const a=$(id);a.hidden=!articles[i];if(!a.hidden){a.href='#'+articles[i].id;a.querySelector('span').textContent=links[i].dataset.short;let x=document.createElement('small');x.textContent=id==='prev'?'فصل قبل':'فصل بعد';a.querySelector('span').prepend(x)}}
function stamp(){
 for(let i=0;i<links.length;i++)links[i].querySelector('i').hidden=!marks.has(articles[i].id)
 let b=marks.has(active.id);$('mark').setAttribute('aria-pressed',b);$('mark').title=b?'حذف نشان فصل':'نشان‌گذاری فصل';$('mark').setAttribute('aria-label',$('mark').title)
}
$('mark').onclick=()=>{if(marks.has(active.id))marks.delete(active.id);else marks.add(active.id);stamp();say(set('saved',[...marks])?(marks.has(active.id)?'نشان فصل به فهرست اضافه شد':'نشان فصل حذف شد'):'ذخیره در این مرورگر ممکن نیست')}
function drawer(open){
 $('drawer').classList.toggle('open',open);$('shade').hidden=!open;$('menu').setAttribute('aria-expanded',open)
 $('content').inert=open;document.querySelector('header').inert=open
 if(open){$('closemenu').focus();document.querySelector('nav [aria-current]').scrollIntoView({block:'nearest'})}else if(phone.matches)$('menu').focus({preventScroll:true})
}
$('menu').onclick=()=>drawer(true);$('shade').onclick=$('closemenu').onclick=()=>drawer(false);phone.addEventListener('change',()=>drawer(false))
function closeAll(){document.querySelector('dialog[open]')?.close();if(!$('shade').hidden)drawer(false)}
function remember(){if(active){set('last',active.id);set('pos-'+active.id,window.scrollY)}}
function progress(){let max=root.scrollHeight-innerHeight;$('progress').style.width=Math.min(100,Math.max(0,100*scrollY/Math.max(max,1)))+'%'}
function read(id,restore=false,anchor=null){
 let idx=articles.findIndex(a=>a.id===id);if(idx<0)idx=0
 closeAll()
 if(active&&active!==articles[idx])remember()
 active=articles[idx];articles.forEach((a,i)=>{a.hidden=i!==idx;const l=links[i];if(i===idx)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current')})
 $('cover').hidden=idx!==0;document.title=active.querySelector('h1').textContent+' | فیت‌اطلس'
 $('chapter').textContent='فصل '+fa(idx+1)+' از '+fa(articles.length)
 $('length').textContent=fa(Math.ceil(active.textContent.trim().split(/\s+/).length/190))+' دقیقه مطالعه'
 turn('prev',idx-1);turn('next',idx+1);stamp()
 if(!phone.matches){let l=links[idx],p=$('drawer');if(l.offsetTop<p.scrollTop||l.offsetTop+l.offsetHeight>p.clientHeight+p.scrollTop)p.scrollTop=l.offsetTop-p.clientHeight/3}
 $('content').focus({preventScroll:true});if(!idx)draw()
 if(anchor)anchor.scrollIntoView({block:'start'});else window.scrollTo(0,restore?get('pos-'+active.id,0):0)
 progress();remember()
}
function go(id,anchor=null){remember();if(location.hash!=='#'+id)history.pushState({},'','#'+id);read(id,false,anchor)}
history.scrollRestoration='manual'
addEventListener('popstate',()=>read(location.hash.slice(1)||get('last',articles[0].id),true))
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('skip')||e.metaKey||e.ctrlKey)return;e.preventDefault();go(a.hash.slice(1),a._target)})
addEventListener('scroll',()=>{progress();clearTimeout(saveTimer);saveTimer=setTimeout(remember,160)},{passive:true});addEventListener('pagehide',remember)
const norm=t=>t.toLowerCase().normalize('NFKC').replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\s\u200c\u200e\u200f]/g,'').replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
function search(){
 const v=norm($('query').value);$('results').replaceChildren();let n=0
 for(let [i,art] of articles.entries()){
  const a=[...art.querySelectorAll('h1,h2,p,li,tr')].find(e=>norm(e.textContent).includes(v))
  if(!a)continue
  let l=document.createElement('a');l.href='#'+art.id;l._target=v?a:null;l.textContent=fa(i+1)+' · '+art.querySelector('h1').textContent
  if(v&&a.tagName!=='H1'){let span=document.createElement('span');span.textContent=a.textContent.trim().slice(0,175)+(a.textContent.length>175?'…':'');l.append(span)}
  $('results').append(l);n++
 }
 $('count').textContent=n?fa(n)+' فصل'+(v?' مرتبط':''):'نتیجه‌ای پیدا نشد. عبارت کوتاه‌تری امتحان کنید.'
}
$('query').oninput=search;$('find').onclick=()=>{closeAll();$('query').value='';search();$('search').showModal();$('query').focus()}
$('display').onclick=()=>{$('preferences').showModal();$('display').setAttribute('aria-expanded',true)}
for(let d of all('dialog')){d.querySelector('.dt button').onclick=()=>d.close();d.addEventListener('close',()=>$('display').setAttribute('aria-expanded',false));d.onclick=e=>{if(e.target===d){let b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}}
function measure(z){zoom=Math.max(-2,Math.min(5,z));set('zoom',zoom);root.style.setProperty('--text',(18+zoom*2)+'px');$('size').textContent=fa(18+zoom*2);$('shrink').disabled=zoom===-2;$('grow').disabled=zoom===5;progress()}
function theme(t){root.dataset.theme=t;try{localStorage.setItem('fa-book-theme',t)}catch{}all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===t));document.querySelector('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim()}
$('shrink').onclick=()=>measure(zoom-1);$('grow').onclick=()=>measure(zoom+1);all('[data-mode]').forEach(b=>b.onclick=()=>theme(b.dataset.mode));$('reset').onclick=()=>{measure(0);theme('light')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('shade').hidden)drawer(false);if((e.key==='/'&&!e.ctrlKey&&!e.metaKey)&&!document.querySelector('dialog[open]')){e.preventDefault();$('find').click()}})
function draw(){
 const c=document.querySelector('canvas'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return
 const d=Math.min(devicePixelRatio,2);c.width=w*d;c.height=h*d;const ctx=c.getContext('2d');ctx.scale(d,d)
 ctx.save();ctx.translate(w*.215,h*.445);ctx.rotate(-.45);ctx.scale(w/720,h/270)
 for(let n=1;n<44;n++){const r=n*7.1+44;ctx.beginPath();for(let i=0;i<=220;i++){let a=2*Math.PI*i/220,R=r*(1+.098*Math.sin(3*a+n*.062)+.064*Math.cos(5*a-.045*n)+.026*Math.sin(7*a+.087*n)),x=R*Math.cos(a)*1.23,y=R*Math.sin(a)*.89;ctx.lineTo(x+n*1.6,y+.73*n)}ctx.closePath();ctx.lineWidth=n%5===0?1.3:.85;ctx.strokeStyle='rgba(97,218,183,'+Math.max(0,.49-n*.0115)+')';ctx.stroke()}ctx.restore()
}
addEventListener('resize',()=>{draw();progress()});theme(root.dataset.theme||'light');measure(get('zoom',0))
const first=location.hash.slice(1)||get('last',articles[0].id),resume=get('pos-'+first,0)
read(first,true);document.fonts.ready.then(()=>{if(active.id===first&&resume&&Math.abs(scrollY-resume)<200)window.scrollTo(0,resume);progress()})
