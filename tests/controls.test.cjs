const test=require('node:test'),assert=require('node:assert/strict')
const {choose,split,access}=require('../controls.cjs')
test('sequencing preserves labels and limits the task length',()=>{
 assert.deepEqual(split('Click Next and then press Details.'),['Click Next','press Details'])
 assert.throws(()=>split('a then b then c then d then e then f'))
})
test('named controls resolve locally and duplicates stop',async()=>{
 const button={name:'Next page',type:'Button',id:'1'}
 assert.equal(await choose('Click the Next page button',[button]),button)
 await assert.rejects(choose('Click Next page',[button,button]),/Multiple/)
})
test('revoked window cannot be accessed',()=>{
 const controller=new AbortController()
 controller.abort()
 assert.throws(()=>access({id:'window:2:0',controller}),/ended/)
})
