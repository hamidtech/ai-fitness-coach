import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {serve} from './mcp.mjs'
const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
const db={prepare:s=>({bind:(...v)=>({first:()=>sql.prepare(s).get(...v),run:()=>sql.prepare(s).run(...v)})})}
const id=crypto.randomUUID(),who={owner:'a',scopes:['draft','approve'],approvedId:id,approvedRevision:2}
async function call(name,args,user=who){
 const req=new Request('https://example.org/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})})
 const response=await serve(req,db,user);const {result}=await response.json()
 return result.isError?null:JSON.parse(result.content[0].text)
}
assert.equal((await serve(null,db,null)).status,401)
const payload={date:'2026-01-01',timezone:'UTC',time:null,entry:{kind:'water',ml:200}}
assert.equal((await call('save_draft',{id,expected:0,payload})).revision,1)
assert.equal(await call('review_draft',{id},{...who,owner:'b'}),null)
assert.equal(await call('approve_revision',{id,revision:1}),null)
payload.entry.ml=250
assert.equal((await call('save_draft',{id,expected:1,payload})).revision,2)
const receipt=(await call('approve_revision',{id,revision:2})).receipt
assert(receipt);assert.equal((await call('approve_revision',{id,revision:2})).receipt,receipt)
assert.equal(await call('save_draft',{id,expected:2,payload}),null)
console.log('MCP approval and isolation checks passed')
