$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$e=[System.Speech.Recognition.SpeechRecognitionEngine]::new([Globalization.CultureInfo]::GetCultureInfo('en-US'))
$b=[System.Speech.Recognition.GrammarBuilder]::new([System.Speech.Recognition.Choices]::new([string[]]@('hold on','actually wait','hang on','one moment','let me finish','sorry wait','wait','wait a second','stop talking','stop speaking','hey vera stop','let me interrupt','stop listening')))
$b.Culture=$e.RecognizerInfo.Culture
$e.LoadGrammar([System.Speech.Recognition.Grammar]::new($b))
$e.SetInputToDefaultAudioDevice()
while($true){
 $r=$e.Recognize([TimeSpan]::FromSeconds(4))
 if($r -and $r.Confidence -ge 0.68){[Console]::WriteLine($r.Text);break}
}
$e.Dispose()
