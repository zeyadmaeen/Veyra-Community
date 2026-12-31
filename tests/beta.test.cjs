const {test}=require('node:test'),assert=require('node:assert/strict')
const {watch,routine}=require('../beta.cjs')
test('a stopped session drops any late frame',async()=>{
 let release
 const w=watch(()=>new Promise(r=>release=r),assert.fail)
 w.stop();release('private');await w.ready
 assert.equal(w.get(),null)
})
test('capture failure clears the image',async()=>{
 let failed=false
 const w=watch(async()=>null,()=>failed=true)
 await w.ready;assert.equal(failed,true);assert.equal(w.get(),null)
})
test('only exact navigation labels can share a review',()=>{
 const item={type:'Button',name:'Next page'}
 assert.ok(routine('Click next page',item))
 assert.ok(!routine('click delete',item))
 assert.ok(!routine('click pay',{...item,name:'Pay'}))
 assert.ok(!routine('select details',{name:'Details',type:'Edit'}))
})
