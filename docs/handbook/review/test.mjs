import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';
const origin='https://fitatlas-docs.hamidshelf.com',team='https://fixture.cloudflareaccess.com',owner='owner@example.test',aud='fixture-audience';
const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const binding={prepare(sql){let args=[];return {bind(...a){args=a;return this},async first(){return db.prepare(sql).get(...args)??null},async all(){return {results:db.prepare(sql).all(...args)}}}}};
const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey);Object.assign(jwk,{kid:'fixture',alg:'RS256'});
const originalFetch=globalThis.fetch;globalThis.fetch=(url,options)=>String(url)===team+'/cdn-cgi/access/certs'?Promise.resolve(Response.json({keys:[jwk]})):originalFetch(url,options);
const enc=data=>Buffer.from(JSON.stringify(data)).toString('base64url');
async function jwt(overrides={}){const a=enc({alg:'RS256',kid:'fixture'}),b=enc({iss:team,aud:[aud],exp:Date.now()/1000+3600,type:'app',email:owner,...overrides});let sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,Buffer.from(a+'.'+b));return a+'.'+b+'.'+Buffer.from(sig).toString('base64url')}
const token=await jwt(),env={REVIEW_DB:binding,REVIEW_TEAM_DOMAIN:team,REVIEW_AUD:aud,REVIEW_OWNER_EMAIL:owner};
async function call(path,{auth=token,method='GET',body,requestOrigin=origin,host=origin}={}){return worker.fetch(new Request(host+path,{method,headers:{...(auth?{'Cf-Access-Jwt-Assertion':auth}:{}),...(body?{'Content-Type':'application/json',Origin:requestOrigin}: {})},...(body?{body:JSON.stringify(body)}:{})}),env)}
async function expect(path,status,options){const r=await call(path,options);assert.equal(r.status,status,path);return r}
const endpoint='/review/api/documents/who-we-are';
if(process.argv.includes('--serve')){
 const server=createServer(async(req,res)=>{try{const chunks=[];for await(const chunk of req)chunks.push(chunk);const h=new Headers();for(const [k,v] of Object.entries(req.headers))if(v!=null)h.set(k,String(v));if(req.url.startsWith('/review/')&&req.headers.cookie?.includes('fixture-owner=1'))h.set('Cf-Access-Jwt-Assertion',token);if(req.method==='PUT')h.set('Origin',origin);if(req.url.startsWith('/review/login')){res.setHeader('Set-Cookie','fixture-owner=1; Path=/; HttpOnly; SameSite=Strict');h.set('Cf-Access-Jwt-Assertion',token)}const response=await worker.fetch(new Request(origin+req.url,{method:req.method,headers:h,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})}),env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))}catch(e){res.writeHead(500);res.end(String(e))}});server.listen(8791,'127.0.0.1',()=>console.log('Local fixture port 8791')); 
}else{
 assert.equal((await expect('/',200,{auth:null})).headers.get('cache-control'),'public, max-age=0, must-revalidate');
 for(const path of ['/review/api/session',endpoint,'/review/api/dashboard','/review/api/export.json','/review/api/export.md','/review/login'])await expect(path,401,{auth:null});
 for(const override of [{email:'other@example.test'},{aud:['wrong']},{iss:'https://wrong.cloudflareaccess.com'},{exp:1},{nbf:Date.now()/1000+1000},{type:'org'}])await expect(endpoint,401,{auth:await jwt(override)});
 await expect(endpoint,401,{auth:token.slice(0,-5)+'AAAAA'});await expect(endpoint,403,{host:'https://different.example.test'});
 const login=await expect('/review/login?return=ref-PRODUCT',303);assert.equal(login.headers.get('location'),'/?review=1#ref-PRODUCT');
 assert.equal((await expect('/review/login?return=//evil.example',303)).headers.get('location'),'/?review=1#review-dashboard');
 const first=await (await expect(endpoint,200)).json();assert.equal(first.document.revision,0);assert.equal(first.history.length,0);
 const payload={status:'approved',feedback:'نظر فارسی English\nمرحلهٔ بعد <script>alert(1)</script>',revision:0,version:first.document.version,mutation_id:crypto.randomUUID()};
 await expect(endpoint,403,{method:'PUT',body:payload,requestOrigin:'https://evil.test'});
 await expect(endpoint,400,{method:'PUT',body:{...payload,status:'bad'}});await expect(endpoint,400,{method:'PUT',body:{...payload,feedback:'x'.repeat(20001)}});
 await expect(endpoint,409,{method:'PUT',body:{...payload,version:'old'}});
 const saved=await (await expect(endpoint,200,{method:'PUT',body:payload})).json();assert.equal(saved.document.status,'approved');assert.equal(saved.document.revision,1);assert.equal(saved.document.feedback,payload.feedback);
 await expect(endpoint,200,{method:'PUT',body:payload}); // response lost / idempotent retry
 const conflict=await (await expect(endpoint,409,{method:'PUT',body:{...payload,mutation_id:crypto.randomUUID()}})).json();assert.equal(conflict.current.revision,1);
 const edited={...payload,revision:1,status:'needs_changes',feedback:'updated',mutation_id:crypto.randomUUID()};
 const concurrent=await Promise.all([call(endpoint,{method:'PUT',body:edited}),call(endpoint,{method:'PUT',body:{...edited,mutation_id:crypto.randomUUID(),feedback:'newer'}})]);assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
 let data=await (await expect(endpoint,200)).json();assert.equal(data.history.length,2);assert.equal(data.history[0].revision,2);
 const dashboard=await (await expect('/review/api/dashboard',200)).json();assert.equal(dashboard.counts.total,75);assert.equal(dashboard.counts.reviewed,1);assert.equal(dashboard.counts.unreviewed,74);
 const exported=await (await expect('/review/api/export.json',200)).json();assert.equal(exported.history.length,2);assert.equal(exported.docs.length,75);
 const md=await (await expect('/review/api/export.md',200)).text();assert.ok(md.includes('نظر فارسی English'));
 db.prepare("UPDATE review_events SET status='approved',doc_version=? WHERE doc_id=? AND revision=2").run('0'.repeat(64),'who-we-are');
 data=await (await expect(endpoint,200)).json();assert.equal(data.document.status,'needs_rereview');assert.equal(data.document.stored_status,'approved');
 assert.equal((await expect('/review/api/dashboard',200)).headers.get('cache-control'),'private, no-store, max-age=0');
 assert.equal((await worker.fetch(new Request(origin+endpoint,{headers:{'Cf-Access-Jwt-Assertion':token}}),{...env,REVIEW_DB:null})).status,503);
 console.log('PASS: public reader, authentication (missing, invalid, expired, wrong user/audience/issuer/type), host and CSRF, input limits, login return, save/retry, concurrent write, history, version invalidation, dashboard, exports, no-store, missing DB');
}
