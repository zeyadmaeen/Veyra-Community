const test=require('node:test'),assert=require('node:assert/strict')
const {parse,office}=require('../abilities.cjs')
test('session listening skips the chime and waits through pauses',()=>{
 const make=require('../listener.cjs')
 assert.doesNotMatch(make(true,true),/Asterisk/)
 assert.match(make(true,true),/FromSeconds\(25\)/)
 assert.match(make(false),/Asterisk/)
})
test('window requests stay separate from chat and edits',()=>{
 assert.equal(parse('What do you see?').kind,'vision')
 assert.equal(parse('Read this window.').kind,'vision')
 assert.equal(parse('Stop sharing!').kind,'disconnect')
 assert.equal(parse('Write a business plan'),null)
})
test('voice edits select specific Office operations',()=>{
 assert.deepEqual(parse('Please put 42 in cell B 2.'),{kind:'excel',cell:'B2',text:'42'})
 assert.deepEqual(parse('Append project notes to Word.'),{kind:'word',text:'project notes'})
 assert.equal(parse('Run a macro'),null)
})
test('reject formula and range input before Office is contacted',()=>{
 for(const text of ['=2+2',' +1','@foo','one\ntwo'])assert.throws(()=>office({kind:'excel',cell:'A1',text}))
 assert.throws(()=>office({kind:'excel',cell:'A1:A5',text:'test'}))
})
