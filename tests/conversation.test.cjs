const test=require('node:test'),assert=require('node:assert/strict')
const respond=require('../conversation.cjs')
const history=[{role:'user',content:'Introduce yourself'},{role:'assistant',content:'I am Kiro.'}]
test('a repeated introduction retries with just the latest request',async()=>{
 const prompts=[]
 const answer=await respond({text:'Plan an AI startup',history},async messages=>{
   prompts.push(messages.at(-1).content)
   return prompts.length===1?' I am Kiro. ':'Interview customers.'
 })
 assert.equal(answer,'Interview customers.')
 assert.match(prompts[0],/I am Kiro\.[\s\S]*Latest request:\nPlan an AI startup$/)
 assert.equal(prompts[1],'Latest request:\nPlan an AI startup')
})
test('retains preference and only the last eight messages',async()=>{
 const items=Array.from({length:10},(_,i)=>({role:'user',content:'item'+i}))
 await respond({text:'continue',history:items,pref:'Use British spelling'},async ([system,user])=>{
   assert.match(system.content,/Use British spelling/)
   assert.doesNotMatch(user.content,/item[01]/)
   assert.match(user.content,/item2[\s\S]*item9/)
   return 'OK'
 })
})
test('JavaScript entry points parse',()=>{
 const fs=require('node:fs'),cp=require('node:child_process')
 for(const file of [...fs.readdirSync('.').filter(n=>n.endsWith('.cjs')),'web/app.js'])
   cp.execFileSync(process.execPath,['--check',file])
})
