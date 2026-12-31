const dir='vits-piper-en_US-libritts_r-medium/';
let engine;
module.exports=async(text,sid=0)=>{
 engine??=new (require('sherpa-onnx-node').OfflineTts)({model:{vits:{model:dir+'en_US-libritts_r-medium.onnx',tokens:dir+'tokens.txt',dataDir:dir+'espeak-ng-data'},numThreads:4,provider:'cpu'},maxNumSentences:1});
 const {samples,sampleRate}=await engine.generate({text,sid,speed:1});
 const n=samples.length*2,w=Buffer.alloc(n+44);
 w.write('RIFF');w.writeUInt32LE(n+36,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);
 w.writeUInt32LE(sampleRate,24);w.writeUInt32LE(sampleRate*2,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(n,40);
 samples.forEach((s,i)=>w.writeInt16LE(Math.max(-32768,Math.min(32767,s*32767)),44+i*2));return w
}

