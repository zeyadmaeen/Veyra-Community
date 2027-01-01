const test=require('node:test'),assert=require('node:assert/strict')
const {plan}=require('../actions.cjs')
test('polite voice requests route to Chrome and YouTube without sharing',async()=>{
 const {spokenIntent}=await import('../web/commands.mjs')
 const route=s=>plan(spokenIntent(s))[0]
 assert.equal(route('Hey, can you open Google Chrome?').app,'chrome')
 assert.equal(route('Hey Vera, could you open YouTube?').kind,'trusted')
 assert.equal(route('Open example.org in Chrome').kind,'url')
 assert.equal(route('Hey, can you open YouTube through Google Chrome?').browser,'chrome')
})
test('Windows transcribes a spoken browser command from memory',{skip:process.platform!=='win32'},()=>{
const cp=require('child_process')
const script=require('../listener.cjs')(true).replace('$e.SetInputToDefaultAudioDevice()',[
'$v=New-Object System.Speech.Synthesis.SpeechSynthesizer',
'$m=New-Object IO.MemoryStream',
'$v.SetOutputToWaveStream($m)',
"$v.Speak('Hey can you open YouTube through Google Chrome')",
'$v.Dispose();$m.Position=0;$e.SetInputToWaveStream($m)'].join('\n'))
const result=cp.spawnSync('powershell.exe',['-NoProfile','-Command',script],{encoding:'utf8'})
assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/text .*open youtube through google chrome/i)

})

test('Continuous conversation recognizes stop listening',{skip:process.platform!=='win32'},()=>{
const cp=require('child_process')
const script=require('../listener.cjs')(true,true).replace('$e.SetInputToDefaultAudioDevice()',[
'$v=New-Object System.Speech.Synthesis.SpeechSynthesizer',
'$m=New-Object IO.MemoryStream',
'$v.SetOutputToWaveStream($m)',
"$v.Speak('Stop listening')",
'$v.Dispose();$m.Position=0;$e.SetInputToWaveStream($m)'].join('\n'))
const result=cp.spawnSync('powershell.exe',['-NoProfile','-Command',script],{encoding:'utf8'})
assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/text stop listening/i)

})
