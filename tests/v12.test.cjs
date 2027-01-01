const test=require('node:test'),assert=require('node:assert/strict')
const {parseBrief}=require('../brief.cjs')
test('comparison needs explicit report request',()=>{
 assert.equal(parseBrief('Compare solar and wind'),null)
 assert.deepEqual(parseBrief('Compare solar power and wind power and prepare a Word report and Excel sheet').topics,['solar power','wind power'])
})
test('audio clips are opt in with valid PowerShell flags',()=>{
 assert.ok(require('../listener.cjs')(true,true,true).includes('if($true -and $result.Audio)'))
 assert.ok(require('../listener.cjs')(true).includes('if($false -and $result.Audio)'))
 assert.equal(require('../recognize.cjs')(Buffer.alloc(0)),'')
})
