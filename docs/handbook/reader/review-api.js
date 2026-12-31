// Built into the handbook worker; no owner identity or token is embedded in public files.
const REVIEW_STATUSES=['unreviewed','in_progress','approved','needs_changes','needs_research','rejected'];
const REVIEW_ORIGIN='https://fitatlas-docs.hamidshelf.com';
const reviewHeaders={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex, nofollow'};
function reviewJSON(body,status=200){return new Response(JSON.stringify(body),{status,headers:{...reviewHeaders,'Content-Type':'application/json; charset=utf-8'}})}
const reviewBad=(code,status)=>reviewJSON({error:code},status);
const reviewKeys=new Map();
function decode64(s){if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('encoding');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}
async function verifyReviewOwner(request,env){
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token||token.length>16000||!env.REVIEW_AUD||!env.REVIEW_OWNER_EMAIL||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.REVIEW_TEAM_DOMAIN||''))return false;
 try{
  const parts=token.split('.');if(parts.length!==3)return false;
  const [a,b,c]=parts,head=JSON.parse(new TextDecoder().decode(decode64(a))),claims=JSON.parse(new TextDecoder().decode(decode64(b)));
  if(head.alg!=='RS256'||typeof head.kid!=='string'||head.kid.length>200)return false;
  const now=Date.now()/1000;
  if(claims.iss!==env.REVIEW_TEAM_DOMAIN||!Array.isArray(claims.aud)||!claims.aud.includes(env.REVIEW_AUD)||!Number.isFinite(claims.exp)||claims.exp<=now||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now))||typeof claims.email!=='string'||claims.email.toLowerCase()!==env.REVIEW_OWNER_EMAIL.toLowerCase()||claims.type!=='app')return false;
  let cache=reviewKeys.get(env.REVIEW_TEAM_DOMAIN);
  if(!cache||cache.expires<now||!cache.keys.some(k=>k.kid===head.kid)){
   const response=await fetch(env.REVIEW_TEAM_DOMAIN+'/cdn-cgi/access/certs',{signal:AbortSignal.timeout(5000)});if(!response.ok)return false;
   const result=await response.json();if(!Array.isArray(result.keys))return false;
   cache={keys:result.keys,expires:now+300};reviewKeys.set(env.REVIEW_TEAM_DOMAIN,cache);
  }
  const jwk=cache.keys.find(k=>k.kid===head.kid&&k.kty==='RSA');if(!jwk)return false;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode64(c),new TextEncoder().encode(a+'.'+b));
 }catch{return false}
}
function reviewState(doc,event){
 return {...doc,revision:event?.revision||0,feedback:event?.feedback??'',saved_at:event?.saved_at??null,reviewed_version:event?.doc_version??null,stored_status:event?.status||'unreviewed',status:event?.status==='approved'&&event.doc_version!==doc.version?'needs_rereview':event?.status||'unreviewed'};
}
const reviewLatest=(db,id)=>db.prepare('SELECT * FROM review_events WHERE doc_id=? ORDER BY revision DESC LIMIT 1').bind(id).first();
function reviewCounts(docs){const statuses=Object.fromEntries([...REVIEW_STATUSES,'needs_rereview'].map(s=>[s,0]));for(const doc of docs)statuses[doc.status]++;return {total:docs.length,...statuses,reviewed:docs.length-statuses.unreviewed,progress:docs.length?Math.round(100*(docs.length-statuses.unreviewed)/docs.length):0}}
async function readReviewBody(request){
 const reader=request.body?.getReader();if(!reader)throw Error('body');
 let total=0,chunks=[];while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>100000){await reader.cancel();throw Error('size')}chunks.push(value)}
 const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
async function reviewRoute(request,env,manifest){
 const url=new URL(request.url),path=url.pathname;
 if(url.origin!==REVIEW_ORIGIN)return reviewBad('host',403);
 if(!await verifyReviewOwner(request,env))return reviewBad('authentication_required',401);
 if(path==='/review/login'&&request.method==='GET'){
  const route=url.searchParams.get('return')||'review-dashboard',slug=route.split('/')[0];
  const safe=/^[A-Za-z0-9-]+(?:\/[1-9][0-9]{0,5})?$/.test(route)&&(slug==='review-dashboard'||manifest.some(d=>d.route===slug))?route:'review-dashboard';
  return new Response(null,{status:303,headers:{...reviewHeaders,Location:'/?review=1#'+safe}});
 }
 if(!env.REVIEW_DB)return reviewBad('storage_unavailable',503);
 const db=env.REVIEW_DB;
 try{
  if(request.method==='GET'&&path==='/review/api/session')return reviewJSON({authenticated:true});
  if(request.method==='GET'&&['/review/api/dashboard','/review/api/export.json','/review/api/export.md'].includes(path)){
   const latest=(await db.prepare('SELECT e.* FROM review_events e JOIN (SELECT doc_id,MAX(revision) AS rev FROM review_events GROUP BY doc_id) t ON t.doc_id=e.doc_id AND t.rev=e.revision').all()).results;
   const map=new Map(latest.map(e=>[e.doc_id,e]));
   const docs=manifest.map(d=>reviewState(d,map.get(d.id)));
   if(path==='/review/api/dashboard'){
    const recent=(await db.prepare('SELECT * FROM review_events ORDER BY saved_at DESC, revision DESC LIMIT 15').all()).results;
    return reviewJSON({docs,counts:reviewCounts(docs),recent});
   }
   const history=(await db.prepare('SELECT * FROM review_events ORDER BY doc_id,revision').all()).results;
   const headers={...reviewHeaders,'Content-Disposition':'attachment; filename="fitatlas-document-reviews.'+(path.endsWith('.json')?'json':'md')+'"'};
   if(path.endsWith('.json'))return new Response(JSON.stringify({schema:1,exported_at:new Date().toISOString(),docs,history,counts:reviewCounts(docs)},null,2),{headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
   const lines=['# FitAtlas document reviews','', 'Exported: '+new Date().toISOString(),''];
   for(const doc of docs){lines.push('## '+doc.title,'','- ID: '+doc.id,'- Current version: '+doc.version,'- Status: '+doc.status,'- Revision: '+doc.revision,'- Reviewed version: '+(doc.reviewed_version||'—'),'- Last saved: '+(doc.saved_at||'—'),'');for(const e of history.filter(e=>e.doc_id===doc.id)){lines.push('### Revision '+e.revision+' · '+e.status,'','Version: '+e.doc_version+' · '+e.saved_at,'',...e.feedback.split('\n').map(l=>'    '+l),'')}}
   const retired=history.filter(e=>!manifest.some(d=>d.id===e.doc_id));if(retired.length){lines.push('## Retired documents','');for(const e of retired)lines.push('### '+e.doc_id+' · revision '+e.revision,'',e.doc_version+' · '+e.status+' · '+e.saved_at,'',...e.feedback.split('\n').map(l=>'    '+l),'')}
   return new Response(lines.join('\n'),{headers:{...headers,'Content-Type':'text/markdown; charset=utf-8'}});
  }
  const match=path.match(/^\/review\/api\/documents\/([a-z0-9-]+)$/);
  if(!match)return reviewBad('not_found',404);
  const doc=manifest.find(d=>d.id===match[1]);if(!doc)return reviewBad('not_found',404);
  if(request.method==='GET'){
   const history=(await db.prepare('SELECT * FROM review_events WHERE doc_id=? ORDER BY revision DESC').bind(doc.id).all()).results;
   return reviewJSON({document:reviewState(doc,history[0]),history});
  }
  if(request.method!=='PUT')return reviewBad('method_not_allowed',405);
  if(request.headers.get('Origin')!==REVIEW_ORIGIN||!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return reviewBad('origin_or_content_type',403);
  let body;try{body=await readReviewBody(request)}catch{return reviewBad('invalid_body',400)}
  if(!body||!REVIEW_STATUSES.includes(body.status)||typeof body.feedback!=='string'||body.feedback.length>20000||!Number.isSafeInteger(body.revision)||body.revision<0||typeof body.version!=='string'||!/^[-a-f0-9]{36}$/.test(body.mutation_id||''))return reviewBad('invalid_input',400);
  if(body.version!==doc.version)return reviewJSON({error:'document_changed',current:reviewState(doc,await reviewLatest(db,doc.id))},409);
  const existing=await db.prepare('SELECT * FROM review_events WHERE doc_id=? AND mutation_id=?').bind(doc.id,body.mutation_id).first();
  if(existing){
   const latest=await reviewLatest(db,doc.id);
   if(existing.revision===body.revision+1&&existing.feedback===body.feedback&&existing.status===body.status&&existing.doc_version===body.version&&latest.revision===existing.revision)return reviewJSON({document:reviewState(doc,existing)});
   return reviewJSON({error:'revision_conflict',current:reviewState(doc,latest)},409);
  }
  const saved=await db.prepare('INSERT INTO review_events(doc_id,revision,doc_version,status,feedback,saved_at,mutation_id) SELECT ?,?,?,?,?,?,? WHERE COALESCE((SELECT MAX(revision) FROM review_events WHERE doc_id=?),0)=? RETURNING *').bind(doc.id,body.revision+1,doc.version,body.status,body.feedback,new Date().toISOString(),body.mutation_id,doc.id,body.revision).first();
  if(!saved)return reviewJSON({error:'revision_conflict',current:reviewState(doc,await reviewLatest(db,doc.id))},409);
  return reviewJSON({document:reviewState(doc,saved)});
 }catch{return reviewBad('storage_error',503)}
}
