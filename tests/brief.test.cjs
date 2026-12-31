const {test}=require('node:test'),assert=require('node:assert/strict')
const {parseBrief,rows}=require('../brief.cjs')
test('spoken brief commands select a source and preserve topic',()=>{
 assert.deepEqual(parseBrief('Hey Vera, can you create a research brief on Solar Power?'),{topic:'Solar Power',source:'Wikipedia'})
 assert.equal(parseBrief('Make a literature brief on wind farms').source,'Crossref')
 assert.equal(parseBrief('Open Chrome'),null)
 assert.throws(()=>parseBrief('Create a research brief on '+'x'.repeat(151)))
})
test('only usable source records produce references',()=>{
 assert.throws(()=>rows({},false))
 assert.deepEqual(rows({query:{pages:[{title:'A',pageid:1,extract:'sample'}]}},false),[['A','sample','https://en.wikipedia.org/?curid=1']])
 assert.throws(()=>rows({message:{items:[{title:['Bad'],DOI:'file:///test'}]}},true))
})
