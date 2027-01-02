const test=require('node:test'),assert=require('node:assert/strict')
const {parseBrief}=require('../brief.cjs')
const {similarity,encode}=require('../speaker.cjs')
test('spoken research covers three to five distinct topics',()=>{
 for(const subjects of ['solar, wind and hydro','solar, wind, hydro, gas, and coal']){
 const job=parseBrief('Compare '+subjects+' and prepare a Word report and Excel sheet')
 assert.deepEqual(job.topics,subjects.includes('coal')?['solar','wind','hydro','gas','coal']:['solar','wind','hydro'])
 }
})
test('insufficient audio cannot enroll',()=>{
 assert.equal(encode(Buffer.alloc(8)),null)
 assert.equal(similarity([1,0],[0,1]),0)
 assert.equal(similarity([1,0],[1,0]),1)
})
test('renderer dependencies shipped together',()=>{
 for(const f of ['walk.mjs','three.module.min.js','three.core.min.js'])assert.ok(require('fs').existsSync('web/'+f))
})
