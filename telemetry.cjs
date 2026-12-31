const os=require('node:os')
let prior
function telemetry(){
 const {idle,total}=os.cpus().reduce((a,c)=>({
   idle:a.idle+c.times.idle,total:a.total+Object.values(c.times).reduce((n,v)=>n+v,0)
 }),{idle:0,total:0})
 const cpu=prior&&total>prior.total?Math.max(0,Math.min(100,Math.round(100*(1-(idle-prior.idle)/(total-prior.total))))):null
 prior={idle,total}
 return {cpu,ram:Math.round(100*(1-os.freemem()/os.totalmem()))}
}
telemetry()
module.exports=telemetry
let next=0,gpu=null
module.exports.gpu=()=>{
 if(Date.now()>=next&&process.platform==='win32'){
 next=Date.now()+7500
 const bin=require('path').join(process.env.SystemRoot,'System32','nvidia-smi.exe')
 require('node:child_process').execFile(bin,['--query-gpu=utilization.gpu,temperature.gpu,memory.used,memory.total','--format=csv,noheader,nounits'],{windowsHide:true,timeout:4000},(err,out)=>{
 if(err){gpu=null;return}
 const [load,temp,used,total]=out.split('\n')[0].split(',').map(Number)
 gpu=[load,temp,used,total].every(Number.isFinite)&&total>0?{load,temp,used,total}:null
 })
 }
 return gpu
}
