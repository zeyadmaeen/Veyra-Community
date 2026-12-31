const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const {randomUUID}=require('node:crypto')
const {XMLParser}=require('fast-xml-parser')
const apps={
 calculator:'calc.exe',notepad:'notepad.exe','character map':'charmap.exe','file explorer':'explorer.exe',
 chrome:'Chrome',edge:'MSEdge',cursor:'Anysphere.Cursor','vs code':'Microsoft.VisualStudioCode',
 discord:'com.squirrel.Discord.Discord',word:'Microsoft.Office.WINWORD.EXE.15',excel:'Microsoft.Office.EXCEL.EXE.15',
 powerpoint:'Microsoft.Office.POWERPNT.EXE.15',onenote:'Microsoft.Office.ONENOTE.EXE.15',
 outlook:'Microsoft.OutlookForWindows_8wekyb3d8bbwe!Microsoft.OutlookforWindows',
 teams:'MSTeams_8wekyb3d8bbwe!MSTeams',spotify:'SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify',
 whatsapp:'5319275A.WhatsAppDesktop_cv1g1gvanyjgm!App',paint:'Microsoft.Paint_8wekyb3d8bbwe!App',clock:'Microsoft.WindowsAlarms_8wekyb3d8bbwe!App'
}
const sites={youtube:'www.youtube.com',github:'github.com',google:'www.google.com',gmail:'mail.google.com',calendar:'calendar.google.com',maps:'maps.google.com',linkedin:'www.linkedin.com',reddit:'www.reddit.com',netflix:'www.netflix.com'}
const search={google:'https://www.google.com/search?q=',youtube:'https://www.youtube.com/results?search_query=',github:'https://github.com/search?q=',maps:'https://www.google.com/maps/search/?api=1&query=',web:'https://duckduckgo.com/?q='}
const aliases={'google chrome':'chrome','microsoft edge':'edge','visual studio code':'vs code',files:'file explorer',calc:'calculator',explorer:'file explorer',charmap:'character map','google maps':'maps','google calendar':'calendar'}
const own=(obj,k)=>Object.hasOwn(obj,k)?obj[k]:undefined
function website(s){
 const u=new URL(s.includes('://')?s:'https://'+s)
 if(u.protocol!=='https:'||u.username||u.password||u.port||!/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(u.hostname)||/\.(local|internal|localhost)$/.test(u.hostname)||/[\s\\]/.test(s))throw Error('Use a public HTTPS website without credentials.')
 return u.href
}
function parse(input){
 let s=input.trim().replace(/^(?:hey(?:[, ]+(?:kiro|vera|veyra))?[,!. ]+)?(?:please |can you |could you |would you )*/i,'').replace(/[.!?]$/,'')
 let match
 if(/^\/(notepad|explorer|calc|charmap)$/i.test(s))s='open '+s.slice(1)
 if(/^\/?(?:open |show )?(?:my )?(?:reports|reports folder)$/i.test(s))return {kind:'folder',label:'Open the local Kiro Reports folder'}
 if((match=s.match(/^(?:open|launch|start|visit|go to) (.+)$/i))){
 const requested=match[1].replace(/[, ]+(?:for me|please)$/i,'')
 const target=requested.replace(/[, ]+(?:through|using|in|with|on|via) (?:google )?chrome$/i,'').replace(/^you tube$/i,'YouTube')
 const chrome=target!==requested
 const key=target.toLowerCase().replace(/^microsoft /,'')
 const app=own(aliases,key)||key
 if(own(apps,app))return {kind:'app',app,label:'Launch '+app}
 const domain=own(sites,app)||target
 if(!domain.includes('.'))throw Error('I could not match that app. Try a full name or a website domain.')
 const url=website(domain)
 return {kind:own(sites,app)?'trusted':'url',url,...(chrome?{browser:'chrome'}:{}),label:(chrome?'Open in Chrome · ':'Open in your browser · ')+url}
 }
 if((match=s.match(/^(?:\/?search(?: (?:the )?(web|google|youtube|github|maps))?(?: for)?|google|find on (youtube|github|maps)) (.+)$/i))){
 const provider=(match[1]||match[2]||(/^google /i.test(s)?'google':'web')).toLowerCase()
 const url=search[provider]+encodeURIComponent(match[3])
 return {kind:'trusted',url,label:'Open browser search · '+url}
 }
 if((match=s.match(/^(?:\/?(research|news|papers)|(?:show |get |find )?(?:the )?(?:latest )?(news|headlines|papers|studies))(?: about| on| for)? (.+)$/i))){
 const topic=match[3],type=(match[1]||match[2]).toLowerCase()
 const kind=type==='research'?'research':/papers|studies/.test(type)?'papers':'news'
 if(topic.length>300)throw Error('Keep online searches under 300 characters.')
 return {kind,topic,label:'Send to '+({research:'English Wikipedia',news:'Google News UK',papers:'Crossref'})[kind]+' · '+topic}
 }
 if((match=s.match(/^(?:\/?note|(?:make|write|create|save) (?:a )?note(?: called)?)[: ]+([\s\S]+)$/i)))return {kind:'note',content:match[1],label:'Create a local text note · '+match[1]}
 if((match=s.match(/^(?:draft|write|create|make) (.+) in (word|notepad)$/i)))return {kind:'draft',topic:match[1],word:match[2].toLowerCase()==='word',label:'Draft locally, save a new file and open in '+match[2]+' · '+match[1]}
 if(/^\/?save (?:it|(?:the |a )?(?:report|reply|results?))(?: as (?:a )?report)?$/i.test(s))return {kind:'save',label:'Save the preceding result as a new Markdown report'}
 return null
}
function plan(text){
 if(typeof text!=='string'||text.length>12000)throw Error('Invalid request')
 const parts=text.split(/(?:,? and then |,? then | and (?=(?:open|launch|save|search|visit|research) ))/i)
 if(parts.length>5)throw Error('Use at most five steps.')
 const steps=parts.map(parse)
 if(!steps.some(Boolean))return []
 if(steps.some(s=>!s))throw Error('One step is unsupported. Try separate commands.')
 return steps
}
function launch(file,args=[]){
 return new Promise((resolve,reject)=>{
 const p=cp.spawn(file,args,{stdio:'ignore',detached:true,windowsHide:false})
 p.once('error',()=>reject(Error('Windows could not launch this application.')))
 p.once('spawn',()=>{p.unref();resolve()})
 })
}
async function query(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:'error',headers:{'User-Agent':'KiroDesktop/0.4 personal research'}})
 if(!r.ok)throw Error('Source returned HTTP '+r.status)
 let size=0;const chunks=[]
 for await(const b of r.body){if((size+=b.length)>2000000)throw Error('Response too large');chunks.push(b)}
 return Buffer.concat(chunks).toString()
}
async function lookup({kind,topic}){
 const q=encodeURIComponent(topic)
 if(kind==='papers'){
 const data=JSON.parse(await query('https://api.crossref.org/works?query.title='+q+'&rows=5&select=title,DOI,issued'))
 const items=data.message.items.filter(p=>p.title?.length&&p.DOI)
 if(!items.length)throw Error('No publications returned.')
 return items.map((p,i)=>(i+1)+'. '+p.title[0]+' ('+(p.issued?.['date-parts']?.[0]?.[0]||'undated')+')\nhttps://doi.org/'+encodeURI(p.DOI)).join('\n\n')
 }
 const xml=await query('https://news.google.com/rss/search?q='+q+'&hl=en-GB&gl=GB&ceid=GB:en')
 if(/<!DOCTYPE/i.test(xml))throw Error('Unsupported news document')
 const items=new XMLParser({processEntities:false}).parse(xml).rss?.channel?.item
 if(!items)throw Error('No headlines returned.')
 return 'Google News · headlines only\n\n'+[items].flat().slice(0,5).map((p,i)=>(i+1)+'. '+String(p.title).replaceAll('&amp;','&')+'\n'+p.pubDate+'\n'+website(p.link)).join('\n\n')
}
function rtf(s){
 return '{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Segoe UI;}}\\f0\\fs23 '+s.replace(/[\\{}]/g,'\\$&').replace(/[^\x00-\x7f]/g,c=>'\\u'+(c.charCodeAt(0)<<16>>16)+'?').replace(/\r?\n/g,'\\par\n')+'}'
}
async function execute(step,{reports,chat,wiki,previous}){
 const root=process.env.SystemRoot,explorer=path.join(root,'explorer.exe')
 if(step.app==='chrome'||step.browser==='chrome'){
 const chrome=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean).map(p=>path.join(p,'Google/Chrome/Application/chrome.exe')).find(p=>fs.existsSync(p))
 if(chrome){
 await launch(chrome,[step.url||'chrome://newtab/'])
 return 'Opening Chrome'+(step.url?' · '+step.url:'')
 }
 if(step.browser)throw Error('Chrome was not found. Try opening the site in your default browser.')
 }
 if(step.kind==='app'){
 const id=apps[step.app]
 if(id.endsWith('.exe'))await launch(id==='explorer.exe'?explorer:path.join(root,'System32',id))
 else await launch(explorer,['shell:AppsFolder\\'+id])
 return 'Launch requested from Windows · '+step.app
 }
 if(step.kind==='folder'||step.kind==='url'||step.kind==='trusted'){
 await launch(explorer,[step.url||reports])
 return step.kind==='folder'?'Reports folder requested.':'Browser requested · '+step.url
 }
 if(step.kind==='news'||step.kind==='papers')return lookup(step)
 if(step.kind==='research')return wiki(step.topic)
 let data=step.content||previous,ext=step.kind==='save'?'md':'txt'
 if(step.kind==='draft'){
 data=await chat([{role:'system',content:'Write a complete concise plain text draft. Output only the document.'},{role:'user',content:step.topic}])
 if(step.word){data=rtf(data);ext='rtf'}
 }
 if(!data?.trim())throw Error('There is no content to save.')
 const file=path.join(reports,'Kiro-'+new Date().toISOString().replace(/[:.]/g,'-')+'-'+randomUUID().slice(0,6)+'.'+ext)
 await fs.promises.writeFile(file,data,{flag:'wx'})
 if(step.kind==='draft'){
 if(step.word){
 const word=[process.env.ProgramFiles,process.env['ProgramFiles(x86)']].filter(Boolean).map(dir=>path.join(dir,'Microsoft Office','root','Office16','WINWORD.EXE')).find(f=>fs.existsSync(f))
 if(!word)return 'Saved · '+file+'\nWord executable unavailable. Open the RTF manually.'
 await launch(word,[file])
 }else await launch(path.join(root,'System32','notepad.exe'),[file])
 }
 return 'Saved · '+file
}
module.exports={plan,execute,lookup,rtf,apps,website}
