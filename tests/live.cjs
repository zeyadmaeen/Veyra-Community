const test=require('node:test'),assert=require('node:assert/strict')
const origin=process.env.VEYRA_TEST_ORIGIN||'http://127.0.0.1:11540'
const post=(route,data)=>fetch(origin+route,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)})
test('dashboard serves the companion',async()=>assert.match(await (await fetch(origin)).text(),/Veyra/i))
test('local speech produces a WAV without playing or recording audio',async()=>{
 const res=await post('/say',{text:'Testing local speech.'})
 assert.equal(res.status,200)
 const b=Buffer.from(await res.arrayBuffer())
 assert.equal(b.toString('ascii',0,4),'RIFF')
 assert.ok(b.length>44)
})
test('startup question gets a new response after an introduction',async()=>{
 const text='Help me create a business plan for an AI startup.'
 const intro='I am Kiro, your personal assistant.'
 const r=await post('/chat',{text,history:[{role:'user',content:'Introduce yourself.'},{role:'assistant',content:intro}]})
 assert.equal(r.status,200)
 const reply=await r.text()
 assert.notEqual(reply.trim(),intro)
 assert.match(reply,/business|startup|market|customer/i)
})
test('live status and offline interface assets',async()=>{
 const result=await post('/status',{})
 assert.equal(result.status,200)
 const stats=await result.json()
 assert.equal(typeof stats.model,'boolean')
 assert.ok(stats.ram>=0&&stats.ram<=100)
 for(const file of ['gsap.js','deck.css','commands.mjs'])assert.equal((await fetch(origin+'/'+file)).status,200)
})
test('cancelled plans cannot be replayed',async()=>{
 const preview=await (await post('/plan',{text:'Open Calculator'})).json()
 assert.equal(preview.steps[0].kind,'app')
 assert.equal((await post('/cancel',{id:preview.id})).status,200)
 assert.equal((await post('/run',{id:preview.id})).status,409)
})
