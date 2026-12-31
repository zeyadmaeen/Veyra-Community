function watch(capture,failed,interval=2000){
 let frame=null,stopped=false,timer
 async function tick(){
 try{
 const fresh=await capture()
 if(stopped)return
 if(!fresh)throw Error('No image')
 frame=fresh
 timer=setTimeout(tick,interval)
 }catch{if(!stopped){stop();failed()}}
 }
 function stop(){stopped=true;clearTimeout(timer);frame=null}
 const ready=tick()
 return {ready,stop,get:()=>frame}
}
function routine(step,item){
 const label=item.name.toLowerCase().trim()
 return ['TabItem','Hyperlink','Button'].includes(item.type)&&!item.value&&
 /^(next page|previous page|show details|read more|overview|details|home|help|documentation|reviews|description)$/.test(label)&&
 step.toLowerCase().replace(/^(?:(?:click|press|on|the|open|select|choose|go to|please) )+/,'').trim()===label
}
module.exports={watch,routine}
