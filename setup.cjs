const {Readable}=require('node:stream')
const {createInterface}=require('node:readline')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const models=['qwen3:4b','qwen3-vl:2b']
function setup(base,ready,request=fetch,pause=sleep){
 let state={message:'',failed:false},running
 const url=route=>base+'/api/'+route
 async function list(){
 const response=await request(url('tags'),{redirect:'error',signal:AbortSignal.timeout(5000)})
 if(!response.ok)throw Error('Runtime offline')
 return (await response.json()).models.map(m=>m.name)
 }
 async function download(name){
 const response=await request(url('pull'),{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:name,stream:true}),signal:AbortSignal.timeout(7200000)})
 if(!response.ok)throw Error('Download failed')
 for await(const line of createInterface({input:Readable.fromWeb(response.body)})){
 if(!line.trim())continue
 const msg=JSON.parse(line)
 if(msg.error)throw Error('Download failed')
 const detail=msg.total?Math.floor(100*(msg.completed||0)/msg.total)+'%':msg.status
 state.message='Setting up '+name+' · '+detail
 }
 if(!(await list()).includes(name))throw Error('Missing model')
 }
 async function start(){
 if(running)return running
 state={message:'Preparing local AI…',failed:false}
 running=(async()=>{
 await ready()
 for(const name of models){
 for(let attempt=0;attempt<3;attempt++){
 try{
 if(!(await list()).includes(name))await download(name)
 break
 }catch(e){
 if(attempt===2)throw e
 state.message='Connection interrupted · retrying '+name
 await pause(2500*(attempt+1))
 }
 }
 }
 state={message:'',failed:false}
 })().catch(()=>{state={failed:true,message:'Setup interrupted. Check internet and disk space, then retry.'}}).finally(()=>{running=null})
 return running
 }
 return {start,status:()=>state}
}
module.exports={setup}
