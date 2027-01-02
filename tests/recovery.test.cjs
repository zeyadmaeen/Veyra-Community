const test=require('node:test'),assert=require('node:assert/strict')
const {stepOnce}=require('../recovery.cjs')
const {setup}=require('../setup.cjs')
const session=()=>({controller:new AbortController()})
const before={owner:1,title:'List',items:[{name:'Next page'}]}
const choose=async(s,items)=>items[0]
const noop=()=>{}
test('slow loading app retries reads only',async()=>{
 let calls=0,writes=0
 const read=async(s,a)=>{if(a){writes++;return}calls++;if(calls===1)throw Error();return calls<4?before:{...before,title:'Next'}}
 assert.equal(await stepOnce(session(),'Next',()=>true,noop,read,choose,noop),'Next page')
 assert.equal(writes,1);assert.equal(calls,4)
})
test('uncertain write never repeats',async()=>{
 let writes=0
 await assert.rejects(stepOnce(session(),'Next',()=>true,noop,async(s,a)=>{if(a)writes++;return before},choose,noop),/did not repeat/)
 assert.equal(writes,1)
})
test('revoking a task during review prevents dispatch',async()=>{
 const s=session()
 let writes=0
 await assert.rejects(stepOnce(s,'Next',()=>{s.controller.abort();return true},noop,async(_,a)=>{if(a)writes++;return before},choose,noop))
 assert.equal(writes,0)
})
test('setup resumes a failed pull, skips cached model and verifies tags',async()=>{
 let requests=0
 const runner=setup('http://localhost',noop,async(url,opts)=>{
 if(url.endsWith('/tags'))return Response.json({models:[{name:'qwen3:4b'},...(requests===2?[{name:'qwen3-vl:2b'}]:[])]})
 assert.equal(JSON.parse(opts.body).model,'qwen3-vl:2b')
 if(++requests===1)throw Error()
 return new Response(JSON.stringify({status:'success'}))
 },noop)
 await runner.start();assert.equal(requests,2);assert.equal(runner.status().failed,false)
})
test('setup finishes with a visible retry after repeated errors',async()=>{
 let attempts=0
 const runner=setup('http://localhost',noop,async()=>{attempts++;throw Error()},noop)
 await runner.start();assert.equal(attempts,3);assert.equal(runner.status().failed,true)
})

test('intermediate loading panels are skipped before one dispatch',async()=>{
 let writes=0,n=0
 const read=async(_,action)=>{
 if(action){writes++;return}
 n++
 return {...before,title:writes?'Done':'List',items:[{name:n<4?'Loading '+n:'Next page'}]}
 }
 const pick=async(_,items)=>{if(items[0].name!=='Next page')throw Error('No matching control');return items[0]}
 assert.equal(await stepOnce(session(),'Next',()=>true,noop,read,pick,noop),'Next page')
 assert.equal(writes,1)
})
