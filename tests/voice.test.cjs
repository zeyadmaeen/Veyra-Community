const test=require('node:test'),assert=require('node:assert/strict')
const {plan}=require('../actions.cjs')
test('spoken requests route to supported tools without a picker',async()=>{
 const {command,spokenIntent}=await import('../web/commands.mjs')
 const route=s=>plan(command(spokenIntent(s)))
 assert.equal(route('Hey Vera, please bring up Word.')[0].app,'word')
 assert.equal(route('Look up animation on YouTube.')[0].kind,'trusted')
 assert.equal(route('Give me the latest news about robotics.')[0].kind,'news')
 assert.equal(route('Take a note, call Jo.')[0].kind,'note')
 assert.equal(command(spokenIntent('Start a five minute timer.')),'/timer 5')
 assert.equal(route('Open example.com')[0].kind,'url')
 assert.deepEqual(route('Explain how to open Word.'),[])
})
test('Windows recognizer accepts wake aliases without activating a microphone',{skip:process.platform!=='win32'},()=>{
 const code=require('../listener.cjs')(false).split('$e.SetInputToDefaultAudioDevice()')[0]
 const result=require('child_process').execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',code+"$e.SetInputToNull();$e.EmulateRecognize('hey veyra').Text;$e.EmulateRecognize('hey kiro').Text;$e.Dispose()"],{encoding:'utf8'})
 assert.match(result,/hey veyra/i);assert.match(result,/hey kiro/i)
})
