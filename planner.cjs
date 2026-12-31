const tools=['chat','browse','export','academic','word','excel','launch','unsupported']
const format={type:'object',properties:{tool:{type:'string',enum:tools},value:{type:'string'},site:{type:'string',enum:['Wikipedia','GitHub']},cell:{type:'string'}},required:['tool','value','site','cell'],additionalProperties:false}
function validate(p){
 if(!tools.includes(p?.tool))throw Error('Unrecognized action')
 if(p.tool==='chat')return null
 if(p.tool==='unsupported')return {kind:'unsupported'}
 if(typeof p.value!=='string'||!p.value.trim()||p.value.length>900||/[\x00-\x1f]/.test(p.value))throw Error('Please specify a short, plain text value.')
 const text=p.value.trim()
 if(p.tool==='excel'){
 if(!/^[A-Z]{1,2}[1-9]\d{0,4}$/.test(p.cell)||/^[=+@'-]/.test(text))throw Error('Specify one cell and a plain value.')
 return {kind:'excel',cell:p.cell,text}
 }
 if(p.tool==='word')return {kind:'word',text}
 if(p.tool==='launch'){
 const actions=require('./actions.cjs')
 const app=text.toLowerCase().replace(/^google chrome$/,'chrome')
 return Object.hasOwn(actions.apps,app)?{kind:'app',app}:{kind:'unsupported'}
 }
 if(!['Wikipedia','GitHub'].includes(p.site)||text.length>140)throw Error('Please clarify the topic.')
 return {kind:p.tool,source:p.tool==='academic'?'Crossref':p.site,topic:text}
}
async function plan(text,lastTopic=''){
 const system=`Classify user intent for a Windows assistant. chat for conversation, facts, explanations, hypotheticals and how-to questions. browse for requests to look something up on Wikipedia or find public GitHub repositories. export for web research delivered to Word and Excel, a report, source list or research files. academic for academic paper packs. For these set value to a short search query ONLY, site GitHub for code/repositories, Wikipedia otherwise. word to append requested text to active Word, excel to enter one literal in one specified Excel cell (uppercase A1 notation). For edits value contains only the text to insert. launch to open an installed application, value its short name. unsupported for any other actions including private accounts, arbitrary sites, destructive actions, communications and purchases. Never invent a missing target. Empty strings for unused fields. Examples: "Could D7 in my spreadsheet say 320 please" -> {"tool":"excel","value":"320","site":"Wikipedia","cell":"D7"}. "I need GitHub projects on speech recognition in Word and Excel" -> {"tool":"export","value":"speech recognition","site":"GitHub","cell":""}. Previous verified search topic for followups: `+JSON.stringify(lastTopic)
 const r=await fetch(require('./endpoint.cjs')+'/api/chat',{method:'POST',signal:AbortSignal.timeout(45000),headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'qwen3:4b',stream:false,think:false,format,messages:[{role:'system',content:system},{role:'user',content:text}],options:{temperature:0,num_predict:320,num_ctx:4096}})})
 if(!r.ok)throw Error('Local planner unavailable.')
 const job=validate(JSON.parse((await r.json()).message.content))
 if(job?.kind==='excel'){
 const cells=Array.from(text.matchAll(/\b([a-z]{1,2})(?:(?<![a-z]{2})\s+)?([1-9]\d{0,4})\b/ig))
 if(cells.length!==1||cells[0][1].toUpperCase()+cells[0][2]!==job.cell||!(' '+text.replace(cells[0][0],'').toLowerCase().replace(/[?!.,]$/,'')+' ').includes(' '+job.text.toLowerCase()+' '))throw Error('Please repeat the exact Excel cell and value.')
 }
 return job
}
module.exports={plan,validate}
