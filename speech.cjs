const {execFile}=require('node:child_process');
const path=require('node:path');
const init=`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$bytes=[Convert]::FromBase64String([Console]::ReadLine())
`;
const say=`
$s=New-Object System.Speech.Synthesis.SpeechSynthesizer
$m=New-Object IO.MemoryStream
$s.SetOutputToWaveStream($m)
$s.Speak([Text.Encoding]::UTF8.GetString($bytes))
$s.SetOutputToNull()
$s.Dispose()
[Console]::WriteLine([Convert]::ToBase64String($m.ToArray()))
`;
const listen=`
$e=[System.Speech.Recognition.SpeechRecognitionEngine]::new([Globalization.CultureInfo]::GetCultureInfo('en-US'))
$e.LoadGrammar([System.Speech.Recognition.DictationGrammar]::new())
$m=[IO.MemoryStream]::new($bytes)
$f=[System.Speech.AudioFormat.SpeechAudioFormatInfo]::new(16000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
$e.SetInputToAudioStream($m,$f)
$r=$e.Recognize([TimeSpan]::FromSeconds(6))
$e.Dispose()
[Console]::WriteLine([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([string]$r.Text)))
`;
module.exports=(mode,input)=>new Promise((resolve,reject)=>{
 const p=execFile(path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),['-NoProfile','-NonInteractive','-Command',init+(mode==='say'?say:listen)],{windowsHide:true,timeout:25000,maxBuffer:10000000},(err,out)=>{
 if(err)return reject(Error('Windows speech unavailable. Check your English speech pack.'));
 resolve(Buffer.from(out.trim(),'base64'))
 });
 p.stdin.on('error',()=>{});p.stdin.end(input.toString('base64')+'\n')
})
