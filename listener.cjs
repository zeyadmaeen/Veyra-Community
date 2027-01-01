module.exports=(once,continuous=false,neural=false)=>`
$ErrorActionPreference='Stop'
$once=$${once?'true':'false'}
Add-Type -AssemblyName System.Speech
$e=[System.Speech.Recognition.SpeechRecognitionEngine]::new([Globalization.CultureInfo]::GetCultureInfo('en-US'))
$choices=[System.Speech.Recognition.Choices]::new([string[]]@('hey veyra','hey vera','hey vay rah','hey kiro','hey key row'))
$b=[System.Speech.Recognition.GrammarBuilder]::new($choices)
$b.Culture=$e.RecognizerInfo.Culture
$w=[System.Speech.Recognition.Grammar]::new($b)
$d=[System.Speech.Recognition.DictationGrammar]::new()
$d.Enabled=$false
$commands=[System.Speech.Recognition.GrammarBuilder]::new()
$commands.Culture=$e.RecognizerInfo.Culture
$commands.Append([System.Speech.Recognition.Choices]::new([string[]]@('hey','hey vera','hey veyra')),0,1)
$commands.Append([System.Speech.Recognition.Choices]::new([string[]]@('can you','could you','please')),0,1)
$commands.Append([System.Speech.Recognition.Choices]::new([string[]]@('open','launch','go to')))
$commands.Append([System.Speech.Recognition.Choices]::new([string[]]@('google chrome','chrome','youtube','google','gmail','notepad','calculator','word','excel','spotify','youtube through google chrome','youtube in chrome','youtube through chrome')))
$c=[System.Speech.Recognition.Grammar]::new($commands)
$c.Enabled=$false
$brief=[System.Speech.Recognition.GrammarBuilder]::new()
$brief.Culture=$e.RecognizerInfo.Culture
$brief.Append([System.Speech.Recognition.Choices]::new([string[]]@('create a research brief on','create a literature brief on','make a research brief on','make a literature brief on','what is','what are','tell me about','explain')))
$brief.AppendDictation()
$g=[System.Speech.Recognition.Grammar]::new($brief)
$g.Enabled=$false
$sessionBuilder=[System.Speech.Recognition.GrammarBuilder]::new([System.Speech.Recognition.Choices]::new([string[]]@('stop listening','end conversation','stop conversation','goodbye','say that again','tell me more')))
$sessionBuilder.Culture=$e.RecognizerInfo.Culture
$sessionGrammar=[System.Speech.Recognition.Grammar]::new($sessionBuilder)
$sessionGrammar.Enabled=$false
$e.LoadGrammar($sessionGrammar)
$e.LoadGrammar($g)
$e.LoadGrammar($c)
$e.LoadGrammar($w)
$e.LoadGrammar($d)
$e.EndSilenceTimeout=[TimeSpan]::FromMilliseconds(700)
$e.EndSilenceTimeoutAmbiguous=[TimeSpan]::FromMilliseconds(1100)
$e.SetInputToDefaultAudioDevice()
[Console]::WriteLine('ready')
do{
 if(!$once){
 $hit=$e.Recognize([TimeSpan]::FromSeconds(5))
 if(!$hit -or $hit.Confidence -lt 0.65){continue}
 }
 $sessionGrammar.Enabled=$true
 $g.Enabled=$true
 $c.Enabled=$true
 $d.Enabled=$true
 $w.Enabled=$false
 [Console]::WriteLine('listening')
 ${continuous?'':'[System.Media.SystemSounds]::Asterisk.Play()'}
 $result=$e.Recognize([TimeSpan]::FromSeconds(${continuous?25:8}))
 if($result -and $result.Confidence -gt 0.45){$clip=''
 if($${neural?'true':'false'} -and $result.Audio){
 try{$mem=New-Object IO.MemoryStream
 $result.Audio.WriteToWaveStream($mem)
 $clip='|'+[Convert]::ToBase64String($mem.ToArray())}catch{}
 }
 [Console]::WriteLine('text '+$result.Text+$clip)}
 else{[Console]::WriteLine('missed')}
 $sessionGrammar.Enabled=$false
 $g.Enabled=$false
 $c.Enabled=$false
 $w.Enabled=$true
 $d.Enabled=$false
}while(!$once)
$e.Dispose()
`

