const {test}=require('node:test')
const assert=require('node:assert/strict')
test('only explicit, supported requests map to local actions',async()=>{
 const {command}=await import('../web/commands.mjs')
 assert.equal(command('Please open Notepad.'),'/notepad')
 assert.equal(command('Set a timer for five minutes'),'/timer 5')
 assert.equal(command('Show system status'),'/status')
 for(const s of ['Explain how to open Notepad','open cmd','open file explorer and delete notes','/research GSAP'])assert.equal(command(s),s)
})
test('CPU and memory percentages are bounded',()=>{
 const {cpu,ram}=require('../telemetry.cjs')()
 assert.ok(cpu===null||cpu>=0&&cpu<=100)
 assert.ok(ram>0&&ram<=100)
})
