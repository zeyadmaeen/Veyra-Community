$ErrorActionPreference='Stop'
$j=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::ReadLine())) | ConvertFrom-Json
$x=Join-Path $j.folder 'Sources.xlsx'
$w=Join-Path $j.folder 'Brief.docx'
try{
 $excel=New-Object -ComObject Excel.Application
 $book=$excel.Workbooks.Add(-4167)
 $s=$book.Worksheets.Item(1)
 $s.Name='Sources'
 $n=1+$j.records.Count
 $range=$s.Range("A1:C$n")
 $range.NumberFormat='@'
 $range.WrapText=$true
 $range.VerticalAlignment=-4160
 $s.Columns.Item(1).ColumnWidth=35
 $s.Columns.Item(2).ColumnWidth=74
 $s.Columns.Item(3).ColumnWidth=52
 $headers=@('Source','Extract or publication details','Reference URL')
 for($i=1;$i -le 3;$i++){$s.Cells.Item(1,$i).Value2=$headers[$i-1]}
 for($r=2;$r -le $n;$r++){
  for($i=1;$i -le 3;$i++){$s.Cells.Item($r,$i).Value2="'"+[string]$j.records[$r-2][$i-1]}
 }
 $s.Range('A1:C1').Interior.Color=4609320
 $s.Range('A1:C1').Font.Color=16777215
 $s.Range('A1:C1').Font.Bold=$true
 $null=$range.AutoFilter()
 $null=$range.Rows.AutoFit()
 $book.SaveAs($x,51)
 $book.Close($false)
 $book=$excel.Workbooks.Open($x,0,$true)
 $s=$book.Worksheets.Item(1)
 for($r=2;$r -le $n;$r++){
  for($i=1;$i -le 3;$i++){
   $cell=$s.Cells.Item($r,$i)
   if($cell.HasFormula -or $cell.Value2 -cne $j.records[$r-2][$i-1]){throw 'Cell mismatch'}
  }
 }
 $book.Close($false);$book=$null
 $word=New-Object -ComObject Word.Application
 $doc=$word.Documents.Open($w,$false,$true,$false)
 $txt=$doc.Content.Text
 foreach($row in $j.records){foreach($value in $row){if(!$txt.Contains($value)){throw 'Word mismatch'}}}
 $doc.Close(0);$doc=$null
 'verified'
}finally{
 if($doc){try{$doc.Close(0)}catch{}}
 if($word){$word.Quit()}
 if($book){try{$book.Close($false)}catch{}}
 if($excel){$excel.Quit()}
}
