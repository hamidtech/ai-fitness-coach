const rvLabels={unreviewed:'بررسی نشده',in_progress:'در حال بررسی',approved:'تأیید شده',needs_changes:'نیازمند اصلاح',needs_research:'نیازمند بررسی بیشتر',rejected:'رد شده',needs_rereview:'نیازمند بازبینی مجدد'};
const rvStatuses=Object.keys(rvLabels).filter(s=>s!=='needs_rereview');
const rvDate=value=>value?new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Tehran'}).format(new Date(value)):'هنوز ذخیره نشده';
const rvNode=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const rvDocURL=id=>'/review/api/documents/'+encodeURIComponent(id);
const rvDraftKey=id=>'review-draft-v1-'+id;
let rvAuth=false,rvCurrent=null,rvBase=null,rvDraft=null,rvConflict=null,rvEpoch=0,rvSaving=false,rvWantRetry=false,rvDashboard=null,rvView=false;
const rvLoginReturn=new URL(location.href).searchParams.get('review')==='1';
if(rvLoginReturn){const u=new URL(location.href);u.searchParams.delete('review');history.replaceState({},'',u.pathname+u.search+u.hash);set('review-session',true)}
// A guest never contacts Access automatically. Only a prior successful session/login return is probed.
const rvAuto=()=>get('review-session',false);
// Native radio controls preserve keyboard navigation and single-selection semantics.
function rvChips(id,options,initial){
 const field=$(id),group=rvNode('div',null,'review-chips');
 for(const [value,label] of options){
  const item=rvNode('label',null,'review-chip');item.dataset.state=value||'all';
  const input=document.createElement('input');input.type='radio';input.name=id;input.value=value;input.checked=value===initial;
  const face=rvNode('span',label,'review-chip-face');item.append(input,face);group.append(item);
 }
 field.append(group);
}
function rvSelected(id){return $(id).querySelector('input:checked')?.value??''}
function rvChoose(id,value){for(const input of $(id).querySelectorAll('input'))input.checked=input.value===value}
rvChips('reviewStatus',rvStatuses.map(s=>[s,rvLabels[s]]),'unreviewed');
rvChips('reviewFilter',[['','همهٔ وضعیت‌ها'],...Object.keys(rvLabels).map(s=>[s,rvLabels[s]])],'');
function rvMessage(t){$('reviewMessage').textContent=t}
function rvLoginLink(route){return '/review/login?return='+encodeURIComponent(route)}
function rvPanelOpen(open){$('reviewDetails').hidden=!open;$('reviewPanel').dataset.collapsed=String(!open);$('reviewToggle').setAttribute('aria-expanded',open);$('reviewToggle').title=open?'بستن پنل':'باز کردن پنل';$('reviewToggle').setAttribute('aria-label',$('reviewToggle').title);$('reviewToggle').querySelector('path').setAttribute('d',open?'M5 12H19':'M5 12H19M12 5V19');set('review-open',open)}
$('reviewToggle').onclick=()=>rvPanelOpen($('reviewDetails').hidden);
rvPanelOpen(get('review-open',true));
async function rvFetch(path,options={}){
 let r;try{r=await fetch(path,{credentials:'same-origin',cache:'no-store',redirect:'manual',signal:AbortSignal.timeout(15000),...options})}catch{throw {code:'network'}}
 if(r.type==='opaqueredirect'||r.status===401||r.status===403)throw {code:'auth'};
 let body;try{body=await r.json()}catch{throw {code:'server'}}
 if(!r.ok)throw {code:body.error||'server',current:body.current};
 return body;
}
let rvAuthPromise;
async function rvCheck(){
 if(rvAuth)return true;
 if(!rvAuthPromise)rvAuthPromise=rvFetch('/review/api/session').then(()=>{rvAuth=true;set('review-session',true);return true}).catch(e=>{if(e.code==='auth')set('review-session',false);return false}).finally(()=>rvAuthPromise=null);
 return rvAuthPromise;
}
function rvPersist(){
 if(!rvCurrent||!rvDraft)return true;
 const ok=set(rvDraftKey(rvCurrent.id),rvDraft);
 $('reviewDraftState').textContent=ok?'پیش‌نویس ذخیره نشده · در این مرورگر':'پیش‌نویس فقط در حافظهٔ صفحه؛ مرورگر ذخیره نکرد';
 return ok;
}
function rvClear(id){try{localStorage.removeItem('atlas-'+rvDraftKey(id))}catch{}}
function rvStatusUI(doc){
 $('reviewCurrentStatus').textContent=rvLabels[doc.status];$('reviewCurrentStatus').dataset.state=doc.status;
 $('reviewLastSaved').textContent=rvDate(doc.saved_at);
 $('reviewVersion').textContent=doc.version.slice(0,12)+' · r'+doc.revision;
}
function rvHistory(events){
 $('reviewHistoryCount').textContent='('+fa(events.length)+')';
 $('reviewHistoryRows').replaceChildren(...(events.length?events.map(e=>rvEvent(e)): [rvNode('p','هنوز بازخوردی ثبت نشده است.')]));
}
function rvEvent(e,doc){
 const box=rvNode('div',null,'review-event');
 if(doc){const a=rvNode('a',doc.title);a.href='#'+doc.route;box.append(a)}
 box.append(rvNode('strong',rvLabels[e.status]||e.status),rvNode('span',rvDate(e.saved_at)+' · نسخهٔ بازخورد '+fa(e.revision)),rvNode('span','Document: '+e.doc_version.slice(0,12)));
 const t=rvNode('p',e.feedback||'بدون توضیح');t.dir='auto';box.append(t);return box;
}
function rvSetInputs(status,note){rvChoose('reviewStatus',status);$('reviewFeedback').value=note}
function rvConflictUI(doc,reason){
 rvConflict=doc;
 $('reviewConflict').hidden=false;
 $('reviewConflictText').textContent=reason==='document_changed'?'محتوای سند به‌روزرسانی شده؛ پیش‌نویس شما محفوظ است. صفحه را تازه کنید و نسخهٔ جدید سند را بخوانید.':'بازخورد جدیدتری از دستگاه یا تب دیگر وجود دارد. پیش‌نویس شما محفوظ است؛ یکی از دو گزینه را صریحاً انتخاب کنید.';
 $('reviewServerText').textContent=rvLabels[doc.status]+' · '+rvDate(doc.saved_at)+'\n'+(doc.feedback||'بدون توضیح');
 $('reviewKeepDraft').disabled=reason==='document_changed';
 $('reviewUseServer').disabled=reason==='document_changed';
 $('reviewSave').disabled=true;
}
function rvBindDoc(doc,historyRows){
 rvBase=doc;rvStatusUI(doc);rvHistory(historyRows);$('reviewConflict').hidden=true;rvConflict=null;
 const saved=get(rvDraftKey(doc.id),null);
 rvDraft=saved&&typeof saved.feedback==='string'&&rvStatuses.includes(saved.status)?saved:null;
 if(rvDraft){
   rvSetInputs(rvDraft.status,rvDraft.feedback);
   if(rvDraft.revision!==doc.revision||rvDraft.version!==doc.version){
    // A lost response can leave the same successful mutation in the local draft.
    const last=historyRows[0];
    if(last&&last.mutation_id===rvDraft.mutation_id&&last.feedback===rvDraft.feedback&&last.status===rvDraft.status&&doc.version===rvDraft.version){rvClear(doc.id);rvDraft=null}
    else rvConflictUI(doc,rvDraft.version!==doc.version&&rvCurrent.version!==doc.version?'document_changed':'revision_conflict');
   }
 }
 if(!rvDraft){rvSetInputs(doc.status==='needs_rereview'?'in_progress':doc.stored_status,doc.feedback);$('reviewDraftState').textContent='';}
 else rvPersist();
 $('reviewSave').disabled=!!rvConflict||rvCurrent.version!==doc.version;
 if(rvCurrent.version!==doc.version)rvConflictUI(doc,'document_changed');
 rvMessage(doc.status==='needs_rereview'?'نسخهٔ سند بعد از تأیید تغییر کرده است. پیش از تأیید دوباره، نسخهٔ جدید را بخوانید.':'بازخورد خصوصی است و فقط در حساب مالک ذخیره می‌شود.');
 $('reviewEditor').hidden=false;$('reviewLogin').hidden=true;$('reviewRetry').hidden=true;
}
async function rvLoad(epoch){
 if(!rvCurrent)return;
 const doc=rvCurrent;
 rvMessage('در حال بارگیری وضعیت بازبینی…');
 try{const data=await rvFetch(rvDocURL(doc.id));if(epoch!==rvEpoch)return;rvBindDoc(data.document,data.history)}
 catch(e){if(epoch!==rvEpoch)return;rvWantRetry=true;$('reviewRetry').hidden=false;if(e.code==='auth'){rvAuth=false;set('review-session',false);$('reviewLogin').hidden=false;$('reviewEditor').hidden=true;rvMessage('برای ادامه، دوباره وارد حساب مالک شوید. پیش‌نویس محلی حذف نشده است.')}else rvMessage('ارتباط با سرور برقرار نشد. دوباره تلاش کنید؛ پیش‌نویس موجود محفوظ است.')}
}
function reviewNavigate(article,dashboard,route){
 if(!dashboard&&article&&rvCurrent?.id===article.dataset.reviewId&&rvView===false){$('reviewLogin').href=rvLoginLink(route);return}
 rvEpoch++;const epoch=rvEpoch;rvView=dashboard;rvCurrent=article?{id:article.dataset.reviewId,version:article.dataset.version,route:article.dataset.route}:null;
 rvBase=rvDraft=rvConflict=null;rvSaving=false;
 $('reviewPanel').hidden=!article;
 $('reviewStatus').disabled=false;$('reviewFeedback').readOnly=false;$('reviewEditor').hidden=true;$('reviewRetry').hidden=true;$('reviewLogin').hidden=false;$('reviewConflict').hidden=true;
 $('reviewHistory').open=false;
 $('dashboardBody').hidden=true;$('dashboardLogin').hidden=false;
 if(article){$('reviewDocTitle').textContent=article.querySelector('h1').textContent;$('reviewLogin').href=rvLoginLink(route);rvMessage('مطالعهٔ این سند آزاد است. برای مشاهده یا ثبت بازخورد خصوصی وارد شوید.')}
 if(dashboard){$('dashboardMessage').textContent='مطالعهٔ کتابچه برای همه آزاد است. برای دیدن وضعیت‌ها و بازخوردهای خصوصی، وارد حساب مالک شوید.'}
 if((article||dashboard)&&(rvAuth||rvAuto()))rvCheck().then(ok=>{if(epoch!==rvEpoch)return;if(ok){if(dashboard)rvLoadDashboard(epoch);else rvLoad(epoch)}});
}
function rvEdit(){
 if(!rvCurrent||!rvBase||rvSaving)return;
 rvDraft={revision:rvDraft?.revision??rvBase.revision,version:rvDraft?.version??rvCurrent.version,status:rvSelected('reviewStatus'),feedback:$('reviewFeedback').value,mutation_id:crypto.randomUUID()};
 rvPersist();$('reviewSave').disabled=!!rvConflict;
}
$('reviewStatus').onchange=rvEdit;$('reviewFeedback').oninput=rvEdit;
$('reviewRetry').onclick=()=>rvCheck().then(ok=>{if(ok)rvLoad(rvEpoch);else {$('reviewLogin').hidden=false;rvMessage('ورود دوباره یا بررسی اتصال لازم است.')}});
$('reviewKeepDraft').onclick=()=>{
 if(!rvConflict||!rvCurrent||rvCurrent.version!==rvConflict.version)return;
 rvBase=rvConflict;rvStatusUI(rvBase);
 rvDraft={revision:rvBase.revision,version:rvBase.version,status:rvSelected('reviewStatus'),feedback:$('reviewFeedback').value,mutation_id:crypto.randomUUID()};
 rvConflict=null;$('reviewConflict').hidden=true;$('reviewSave').disabled=false;rvPersist();rvMessage('پیش‌نویس شما با نسخهٔ جدید سرور تطبیق داده شد. برای ثبت، ذخیره را بزنید.');
};
$('reviewUseServer').onclick=()=>{
 if(!rvConflict||!rvCurrent)return;
 // Explicit discard only after confirmation; no silent deletion.
 if(!confirm('پیش‌نویس محلی این سند حذف و بازخورد سرور بارگیری شود؟'))return;
 rvClear(rvCurrent.id);rvDraft=null;rvLoad(rvEpoch);
};
$('reviewSave').onclick=async()=>{
 if(!rvCurrent||!rvBase||rvSaving||rvConflict)return;
 if(!rvDraft)rvEdit();
 const doc=rvCurrent,epoch=rvEpoch,draft={...rvDraft};
 rvSaving=true;$('reviewSave').disabled=true;$('reviewStatus').disabled=true;$('reviewFeedback').readOnly=true;
 $('reviewDraftState').textContent='در حال ذخیره روی سرور…';
 try{
  const data=await rvFetch(rvDocURL(doc.id),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)});
  const local=get(rvDraftKey(doc.id),null);if(local?.mutation_id===draft.mutation_id)rvClear(doc.id);
  if(epoch!==rvEpoch)return;
  rvDraft=null;rvBase=data.document;rvStatusUI(rvBase);$('reviewDraftState').textContent='روی سرور ذخیره شد';rvMessage('بازخورد روی سرور ذخیره شد.');
  try{const fresh=await rvFetch(rvDocURL(doc.id));if(epoch===rvEpoch){rvHistory(fresh.history);rvBase=fresh.document;rvStatusUI(rvBase);rvSetInputs(rvBase.status==='needs_rereview'?'in_progress':rvBase.stored_status,rvBase.feedback)}}catch{}
 }catch(e){
  if(epoch!==rvEpoch)return;
  rvPersist();
  if(e.current)rvConflictUI(e.current,e.code);
  else if(e.code==='auth'){rvAuth=false;set('review-session',false);$('reviewLogin').hidden=false;rvMessage('نشست ورود پایان یافته است؛ پیش‌نویس محفوظ است. دوباره وارد شوید.')}
  else rvMessage('ذخیره انجام نشد؛ پیش‌نویس محفوظ است. اتصال را بررسی و دوباره ذخیره کنید.');
 }finally{if(epoch===rvEpoch){rvSaving=false;$('reviewSave').disabled=!!rvConflict;$('reviewStatus').disabled=false;$('reviewFeedback').readOnly=false}}
};
async function rvLoadDashboard(epoch){
 $('dashboardMessage').textContent='در حال بارگیری…';
 try{
  const data=await rvFetch('/review/api/dashboard');if(epoch!==rvEpoch)return;
  rvDashboard=data;$('dashboardLogin').hidden=true;$('dashboardBody').hidden=false;
  $('dashboardMessage').textContent='فقط مالک پروژه این وضعیت‌ها و بازخوردها را می‌بیند.';
  const c=data.counts;$('reviewsPercent').textContent=fa(c.progress)+'٪';$('reviewsProgress').value=c.progress;
  $('reviewCounts').textContent=fa(c.reviewed)+' سند دارای وضعیت بازبینی از '+fa(c.total)+' سند. تأیید قطعی: '+fa(c.approved)+' سند.';
  $('reviewMetrics').replaceChildren(...[['total','کل اسناد'],['reviewed','بررسی شده'],['approved','تأیید شده'],['needs_changes','نیازمند اصلاح'],['unreviewed','بررسی نشده'],['needs_rereview','بازبینی مجدد'],['in_progress','در حال بررسی'],['needs_research','بررسی بیشتر'],['rejected','رد شده']].map(([k,t])=>{const div=rvNode('div',null,'review-metric');div.append(rvNode('span',t),rvNode('strong',fa(c[k])));return div}));
  rvDashboardRows();
  const map=new Map(data.docs.map(d=>[d.id,d]));
  $('reviewRecent').replaceChildren(...(data.recent.length?data.recent.map(e=>rvEvent(e,map.get(e.doc_id))):[rvNode('p','هنوز بازخوردی ثبت نشده است.')]));
 }catch(e){if(epoch!==rvEpoch)return;$('dashboardBody').hidden=true;$('dashboardLogin').hidden=false;$('dashboardMessage').textContent=e.code==='auth'?'برای دیدن بازخوردها وارد حساب مالک شوید.':'بارگیری ممکن نیست. اتصال را بررسی کنید و دوباره تلاش کنید.';if(e.code==='auth'){rvAuth=false;set('review-session',false)}}
}
function rvDashboardRows(){
 if(!rvDashboard)return;
 const q=norm($('reviewSearch').value),status=rvSelected('reviewFilter');
 const rows=rvDashboard.docs.filter(d=>(!status||d.status===status)&&(!q||norm(d.title+' '+d.id).includes(q)));
 $('reviewResultsCount').textContent=fa(rows.length)+' سند';
 $('reviewRows').replaceChildren(...(rows.length?rows.map(d=>{const row=rvNode('div',null,'review-reviewrow'),left=rvNode('div'),a=rvNode('a',d.title);a.href='#'+d.route;left.append(a,rvNode('small',d.group==='chapter'?'کتابچهٔ محصول':'پژوهش و ممیزی'));const right=rvNode('div',null,'review-row-state');const state=rvNode('strong',rvLabels[d.status],'review-state-label');state.dataset.state=d.status;right.append(state,rvNode('small',d.saved_at?rvDate(d.saved_at):'—'));row.append(left,right);return row}):[rvNode('p','سندی با این فیلتر پیدا نشد.')]));
}
$('reviewFilter').onchange=$('reviewSearch').oninput=rvDashboardRows;
$('refreshDashboard').onclick=()=>rvLoadDashboard(rvEpoch);
