let extractor
function encode(wav){
 const offset=wav.indexOf('data',32)+8
 if(offset<8||wav.readUInt16LE(22)!==1||wav.readUInt16LE(34)!==16)return null
 const sampleRate=wav.readUInt32LE(24)
 const length=Math.min(wav.length-offset,wav.readUInt32LE(offset-4))>>1
 if(length<sampleRate*1.2||sampleRate<8000||length>sampleRate*30)return null
 if(!require('fs').existsSync('speaker.onnx'))return null
 extractor??=new (require('sherpa-onnx-node').SpeakerEmbeddingExtractor)({model:'speaker.onnx',numThreads:3,provider:'cpu',debug:false})
 const stream=extractor.createStream()
 stream.acceptWaveform({sampleRate,samples:Float32Array.from({length},(_,i)=>wav.readInt16LE(offset+i*2)/32768)})
 stream.inputFinished()
 if(!extractor.isReady(stream))return null
 const v=extractor.compute(stream),norm=Math.hypot(...v)
 return norm>0?Array.from(v,x=>x/norm):null
}
function similarity(a,b){return a.reduce((sum,v,i)=>sum+v*b[i],0)}
module.exports={encode,similarity}
