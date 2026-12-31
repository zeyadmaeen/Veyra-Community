const {test}=require('node:test'),assert=require('node:assert/strict')
const {validate,plan}=require('../planner.cjs')
test('planner limits sites and tools',()=>{
 assert.throws(()=>validate({tool:'export',value:'foo',site:'unknown'}))
 assert.throws(()=>validate({tool:'shell'}))
 assert.equal(validate({tool:'chat'}),null)
 assert.equal(validate({tool:'launch',value:'notepad'}).app,'notepad')
})
test('cell mismatch blocks an inferred edit',async t=>{
 t.mock.method(global,'fetch',async()=>({ok:true,json:async()=>({message:{content:JSON.stringify({tool:'excel',cell:'A1',value:'570'})}})}))
 await assert.rejects(plan('Could B4 in my spreadsheet say 570 please'),/repeat/)
 await assert.rejects(plan('Set A1 to 600'),/repeat/)
 assert.equal((await plan('Set A1 to 570')).cell,'A1')
})
test('model cannot provide Excel formulas',()=>{
 assert.throws(()=>validate({tool:'excel',cell:'B1',value:'=NOW()'}))
})
