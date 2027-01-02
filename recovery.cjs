const {setTimeout:wait}=require('node:timers/promises')
async function observe(read,accept,signal,progress,delay=wait){
 let error
 for(let i=0;i<4;i++){
 signal.throwIfAborted()
 if(i){progress('Waiting for the window · check '+(i+1)+' of 4');await delay(350*i,undefined,{signal})}
 let state
 try{state=await read()}catch(e){error=e;continue}
 signal.throwIfAborted()
 if(accept(state))return state
 error=Error('The expected change was not visible.')
 }
 throw error
}
async function stepOnce(session,step,confirm,progress,read,choose,delay){
 const signal=session.controller.signal
 const owner=state=>{
 if(session.owner&&session.owner!==state.owner)throw Error('The target application changed.')
 session.owner=state.owner
 }
 const before=await observe(()=>read(session),s=>{owner(s);return s.items.length>0},signal,progress,delay)
 let item
 try{item=await choose(step,before.items)}
 catch(e){
 if(!/No matching control/.test(e.message))throw e
 for(let retry=1;retry<=4;retry++){
 progress('Looking again for '+step+' · '+retry+'/4')
 await (delay||wait)(retry*500,undefined,{signal})
 signal.throwIfAborted()
 let fresh
 try{fresh=await read(session)}catch(err){if(retry===4)throw err;continue}
 owner(fresh)
 if(JSON.stringify(fresh.items)===JSON.stringify(before.items))continue
 Object.assign(before,fresh)
 try{item=await choose(step,fresh.items);break}
 catch(err){if(!/No matching control/.test(err.message))throw err}
 }
 if(!item)throw e
 }
 signal.throwIfAborted()
 if(!await confirm(before.title,item,step))throw Error('Cancelled.')
 signal.throwIfAborted()
 // Only observation is retried. Dispatch once even if the response is lost.
 try{
 await read(session,{...item,title:before.title,owner:before.owner})
 if(!item.value)await observe(()=>read(session),s=>{
 owner(s)
 return s.title!==before.title||s.items.length>0&&JSON.stringify(s.items)!==JSON.stringify(before.items)
 },signal,progress,delay)
 }catch{throw Error('Could not verify '+item.name+'. Check the window. I did not repeat the action.')}
 return item.name
}
module.exports={observe,stepOnce}
