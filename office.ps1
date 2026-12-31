$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$j=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::ReadLine())) | ConvertFrom-Json
$excel=$j.kind -eq 'excel'
$id=if($excel){'Excel.Application'}else{'Word.Application'}
try {
 if($j.test){
  $app=New-Object -ComObject $id
  if($excel){$doc=$app.Workbooks.Add()}else{$doc=$app.Documents.Add()}
 }else{$app=[Runtime.InteropServices.Marshal]::GetActiveObject($id)}
 if($excel){
  $doc=$app.ActiveWorkbook
  $sheet=$doc.ActiveSheet
  $cell=$sheet.Range($j.cell)
  if($cell.MergeCells -or $doc.ReadOnly){throw 'Unavailable'}
  $key=@($app.Hwnd,$doc.FullName,$sheet.Name,$j.cell,[string]$cell.Formula)
  $label=$doc.Name+' / '+$sheet.Name+' / '+$j.cell
  if($null -ne $cell.Value2){$label+=' (replace existing content)'}
 }else{
  $doc=$app.ActiveDocument
  $end=$doc.Content.End-1
  $key=@($doc.ActiveWindow.Hwnd,$doc.FullName,$end)
  $label=$doc.Name+' (append at end)'
 }
 if(!$doc -or $doc.ReadOnly){throw 'Unavailable'}
 $hash=[Security.Cryptography.SHA256]::Create()
 $token=[Convert]::ToBase64String($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes(($key | ConvertTo-Json -Compress))))
 if($j.target -or $j.test){
  if(!$j.test -and $token -cne $j.target){throw 'Target changed'}
  if($excel){
   if($j.text -match '^\d{1,12}$'){$cell.Value2=[double]$j.text}else{$cell.Value2="'"+$j.text}
   if($cell.HasFormula -or [string]$cell.Value2 -cne $j.text){throw 'Verification failed'}
  }else{
   $doc.Range($end,$end).InsertAfter([string]$j.text)
   if($doc.Range($end,$end+$j.text.Length).Text -cne $j.text){throw 'Verification failed'}
  }
 }
 @{label=$label;token=$token} | ConvertTo-Json -Compress
}finally{
 if($j.test -and $app){if($doc){$doc.Close([int]0)};$app.Quit()}
}
