const path=require('node:path'),fs=require('node:fs'),cp=require('node:child_process')
function parseBrief(text){
 const s=text.trim().replace(/^(?:(?:hey|hi)(?: (?:vera|veyra))?[, ]+|(?:can|could|would) you |please )+/i,'').replace(/[.?!]+$/,'')
 const m=s.match(/^(?:make|prepare|build|create|run|give me) (?:a |an )?(research|literature|academic|source) (?:brief|report|pack) (?:on|about|for) (.+)$/i)||s.match(/^research ()(.+?) and (?:create|make|prepare) (?:a )?word (?:report|brief|document) and (?:an )?excel (?:sheet|spreadsheet|workbook)$/i)
 const multi=s.match(/^compare (.{1,180}?) (?:and |in )(?:prepare |create |make )?(?:a )?word report and (?:an )?excel (?:sheet|workbook|spreadsheet)$/i)
 if(multi){
 const topics=multi[1].split(/,\s*(?:and )?|\s+(?:and|versus|vs)\s+/i).map(t=>t.trim())
 if(topics.length>=3&&topics.length<=5&&topics.every(t=>t&&t.length<=60))return {topic:topics.join(' vs '),topics,source:'Wikipedia'}
 }
 const pair=s.match(/^compare (.{1,60}?) (?:and|versus|vs) (.{1,60}?) (?:and |in )(?:prepare |create |make )?(?:a )?word report and (?:an )?excel (?:sheet|workbook|spreadsheet)$/i)
 if(pair)return {topic:pair[1]+' vs '+pair[2],topics:pair.slice(1),source:'Wikipedia'}
 if(!m)return null
 const topic=m[2].trim()
 if(!topic||topic.length>150||/[\x00-\x1f]/.test(topic))throw Error('Choose a shorter topic.')
 return {topic,source:/academic|literature/i.test(m[1])?'Crossref':'Wikipedia'}
}
const clean=x=>String(x??'').replace(/<[^>]*>/g,'').replace(/[\x00-\x1f\s]+/g,' ').trim().slice(0,520)
function rows(data,papers){
 const list=papers?data.message?.items:data.query?.pages
 const out=[]
 for(const p of list||[]){
 const title=clean(papers?p.title?.[0]:p.title)
 if(!title)continue
 if(papers){
 if(!/^10\.\d{4,9}\/\S+$/i.test(p.DOI))continue
 const authors=(p.author||[]).slice(0,3).map(a=>clean(a.family)).filter(Boolean)
 out.push([title,clean([p.issued?.['date-parts']?.[0]?.[0]||'Undated',p['container-title']?.[0],authors.join(', ')].filter(Boolean).join(' / ')),'https://doi.org/'+encodeURI(p.DOI)])
 }else if(Number.isSafeInteger(p.pageid)&&clean(p.extract)){
 out.push([title,clean(p.extract),'https://en.wikipedia.org/?curid='+p.pageid])
 }
 }
 if(!out.length)throw Error('No usable sources. Try another topic.')
 return out.slice(0,5)
}
async function research(job){
 const papers=job.source==='Crossref'
 const q=encodeURIComponent(job.topic)
 const url=papers?'https://api.crossref.org/works?query.title='+q+'&rows=5&select=title,DOI,issued,author,container-title':'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+q+'&gsrlimit=5&prop=extracts&exintro=1&explaintext=1&exchars=400&format=json&formatversion=2'
 const browser=await require('playwright-core').chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true})
 try{
 const page=await browser.newPage()
 const r=await page.goto(url,{timeout:20000})
 if(!r?.ok()||new URL(r.url()).origin!==new URL(url).origin)throw Error('Source unavailable. Try later.')
 return rows(await r.json(),papers)
 }finally{await browser.close()}
}
async function run(job,progress,existing){
 progress('Searching '+job.source+' in Chrome…')
 let records=existing||(await Promise.all((job.topics||[job.topic]).map(async topic=>{
 const lookup=()=>research({...job,topic})
 const items=await lookup().catch(()=>{progress('Retrying source lookup for '+topic);return lookup()})
 return job.topics?items.slice(0,3).map(([title,...rest])=>[topic+' / '+title,...rest]):items
 }))).flat()
 if(job.topics){
 const seen=new Set()
 records=records.filter(row=>!seen.has(row[2])&&seen.add(row[2]))
 }
 progress('Creating and checking Excel and Word files…')
 const root=path.join(process.env.LOCALAPPDATA,'Kiro','Reports')
 fs.mkdirSync(root,{recursive:true})
 const folder=fs.mkdtempSync(path.join(root,'Brief-'+new Date().toISOString().slice(0,10)+'-'))
 const {Document,Paragraph,TextRun,Packer}=require('docx')
 const line=(text,size=22,bold=false)=>new Paragraph({spacing:{after:140},keepNext:bold,children:[new TextRun({text,size,bold,color:bold?'115466':'24364B'})]})
 const children=[line('VEYRA    /    '+job.source+'    /    '+new Date().toISOString().slice(0,10),19,true),line(job.topic,44,true),line('Source notes for review. Check the original sources before using these results.')]
 records.forEach(([title,body,url],i)=>children.push(line((i+1)+'. '+title,27,true),line(body),line(url,18)))
 fs.writeFileSync(path.join(folder,'Brief.docx'),await Packer.toBuffer(new Document({sections:[{children}]})),{flag:'wx'})
 const ps=fs.readFileSync(path.join(__dirname,'brief.ps1'),'utf8')
 await new Promise((resolve,reject)=>{
 const proc=cp.execFile(path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe'),['-NoProfile','-NonInteractive','-Command',ps],{windowsHide:true,timeout:90000},(err,out,stderr)=>{
 if(err||out.trim()!=='verified'){console.error(stderr);reject(Error('Office verification failed. Check desktop Word and Excel. Partial files may remain in '+folder))}
 else resolve()
 })
 proc.stdin.on('error',()=>{})
 proc.stdin.end(Buffer.from(JSON.stringify({...job,records,folder})).toString('base64')+'\n')
 })
 return folder
}
module.exports={parseBrief,rows,run,research}
