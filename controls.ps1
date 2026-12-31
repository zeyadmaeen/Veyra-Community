$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
$j=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::ReadLine()))|ConvertFrom-Json
$root=[Windows.Automation.AutomationElement]::FromHandle([IntPtr]::new([int64]$j.hwnd))
if(!$root){throw 'Window unavailable'}
$owner=$root.Current.ProcessId
$title=$root.Current.Name
$conditions=foreach($name in 'Button','Hyperlink','TabItem','MenuItem','Edit','ListItem','TreeItem'){
 [Windows.Automation.PropertyCondition]::new([Windows.Automation.AutomationElement]::ControlTypeProperty,[Windows.Automation.ControlType]::$name)
}
$filter=[Windows.Automation.OrCondition]::new([Windows.Automation.Condition[]]$conditions)
$nodes=$root.FindAll([Windows.Automation.TreeScope]::Descendants,$filter)
$list=[Collections.Generic.List[object]]::new()
foreach($node in $nodes){
 try{
 $c=$node.Current
 if(!$c.IsEnabled -or $c.IsOffscreen -or $c.IsPassword -or !$c.Name -or $c.Name.Length -gt 140){continue}
 $type=$c.ControlType.ProgrammaticName.Split('.')[-1]
 $id=($node.GetRuntimeId() -join '.')
 $list.Add(@{name=$c.Name;type=$type;id=$id})
 if($j.id -and $id -ceq $j.id){$target=$node;break}
 if($list.Count -ge 180){break}
 }catch{continue}
}
if(!$j.id){
 @{owner=$owner;title=$title;items=$list.ToArray()}|ConvertTo-Json -Compress -Depth 4
 exit
}
if(!$target -or $owner -ne $j.owner -or $root.Current.Name -cne $j.title -or $target.Current.Name -cne $j.name -or $target.Current.IsPassword){throw 'Target changed'}
if($type -eq 'Edit'){
 if(!$j.value -or $j.value.Length -gt 200){throw 'No value'}
 $p=$target.GetCurrentPattern([Windows.Automation.ValuePattern]::Pattern)
 if($p.Current.IsReadOnly){throw 'Read only'}
 $p.SetValue([string]$j.value)
 if($p.Current.Value -cne $j.value){throw 'Edit not verified'}
}elseif($type -in 'TabItem','ListItem','TreeItem'){
 $p=$target.GetCurrentPattern([Windows.Automation.SelectionItemPattern]::Pattern)
 $p.Select()
}else{
 $p=$target.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern)
 $p.Invoke()
}
'{"ok":true}'
