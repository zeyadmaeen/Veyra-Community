let engine
module.exports=function recognize(wav){
 const pos=wav.indexOf('data',32)
 if(pos<0||wav.readUInt16LE(22)!==1||wav.readUInt16LE(34)!==16)return ''
 const rate=wav.readUInt32LE(24)
 const n=Math.min(wav.readUInt32LE(pos+4),wav.length-pos-8)>>1
 if(rate<8000||rate>48000||n<rate*.25||n>rate*29)return ''
 const prefix='sherpa-onnx-whisper-base.en/base.en-'
 engine??=new (require('sherpa-onnx-node').OfflineRecognizer)({
 featConfig:{sampleRate:16000,featureDim:80},
 modelConfig:{whisper:{encoder:prefix+'encoder.int8.onnx',decoder:prefix+'decoder.int8.onnx',language:'en',task:'transcribe'},tokens:prefix+'tokens.txt',numThreads:4,provider:'cpu'}})
 const stream=engine.createStream()
 const samples=Float32Array.from({length:n},(_,i)=>wav.readInt16LE(pos+8+2*i)/32768)
 stream.acceptWaveform({sampleRate:rate,samples})
 engine.decode(stream)
 const text=engine.getResult(stream).text.trim()
 return /^[[(]/.test(text)?'':text.replace(/[.!?]+$/,'')
}
