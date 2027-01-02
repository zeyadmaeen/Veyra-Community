import {walker} from '/walk.mjs'
let streamController
import {missions} from '/missions.mjs';
import {command,spokenIntent,conversational} from '/commands.mjs';
let analyser,micEnergy=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.pause==='true';
let playing=false,player,version=0,ac,recording;
const $=s=>document.querySelector(s),box=$('textarea'),feed=$('article');
let recentResult=""
let history=[],last='',busy=false,voice=true,nativeListening=false,wakeOn=false,quick=false
let ongoing=false
const native=window.companion
function caption(s){$('#caption').textContent=s;$('#caption').scrollTop=0}
function focusCore(){document.body.classList.add('focus');if(!paused&&window.gsap)gsap.fromTo('#orb',{scale:.87,opacity:.25},{scale:1,opacity:1,duration:.4})}
function submitVoice(words){
 const value=words.trim()
 if(!value||value.startsWith('/')||busy||document.querySelector('dialog[open]'))return
 if(box.value){caption('You have an unfinished message in Conversation.');return}
 box.value=value;$('form').requestSubmit()
}
function print(name,text){
 caption(text);if(name==='YOU')feed.querySelector('.demos')?.remove();const b=document.createElement('b'),p=document.createElement('p');b.textContent=name;b.classList.toggle('user',name==='YOU');p.textContent=text;feed.append(b,p);if(!paused&&window.gsap)gsap.from([b,p],{opacity:0,y:7,duration:.3,stagger:.04});feed.scrollTop=feed.scrollHeight
}
function reset(){if(busy)return;recentResult='';native?.forgetTopic();$('#events')?.replaceChildren();history=[];last='';feed.replaceChildren();silence();print('VEYRA','How can I help?')}
const recall=$('#recall')
function saveChat(){
 if(localStorage.recall==='on')localStorage.chat09=JSON.stringify(history.slice(-8).map(m=>({role:m.role,content:m.content.slice(0,1600)})))
 else localStorage.removeItem('chat09')
 recall.textContent='Remember chats · '+(localStorage.recall==='on'?'On':'Off')
}
function toggleChat(){
 if(localStorage.recall==='on')localStorage.recall='off'
 else if(confirm('Save the most recent four chat exchanges on this laptop in plain text? Avoid sharing secrets.'))localStorage.recall='on'
 saveChat()
}
recall.onclick=toggleChat
$('#clear').onclick=()=>{reset();saveChat()}
reset()
if(localStorage.recall==='on'){
 try{
 const old=JSON.parse(localStorage.chat09||'[]')
 history=old.filter(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string').slice(-8)
 for(const m of history)print(m.role==='user'?'YOU':'VEYRA',m.content)
 last=history.at(-1)?.content||''
 }catch{history=[]}
}
saveChat()
const ops=missions({api,print,box,feed,hint,paused:()=>paused,busy:()=>busy})


async function api(route,body){
 const r=await fetch(route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const s=await r.text();if(!r.ok)throw Error(s);return s
}
$('#save').onclick=()=>{if(!last)return hint('Ask a question first to save a reply.');if(!busy&&!box.value){box.value='Save reply';$('form').requestSubmit()}else hint('Finish your message first.')};
box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('form').requestSubmit()}};
$('form').onsubmit=async e=>{
 e.preventDefault();let text=box.value.trim();if(busy||!text)return;
 busy=true;$('#send').disabled=true;box.value='';print('YOU',text);$('#status').textContent='THINKING';silence();
 try{
 if(/^(remember our conversations|remember our chats|forget our conversations|forget our chats)[.!?]*$/i.test(text)){
 const remember=/^remember/i.test(text)
 if(remember!== (localStorage.recall==='on'))toggleChat()
 if(!remember){recentResult='';native?.forgetTopic();history=[];last='';feed.replaceChildren();saveChat()}
 caption(recall.textContent);return
 }
 if(native){
 const result=await native.operate(text)
 if(result!==null){print('VEYRA',result);if(voice)readAloud(result);return}
 }
 text=spokenIntent(text);const original=text
 const phrase=text.toLowerCase().replace(/[.!?]+$/,'')
 if(['hide','go away','stand by','stand down','go to sleep'].includes(phrase)){caption('Standing by');native?.dismiss();return}
 if(['stop','stop speaking','be quiet'].includes(phrase)){silence();caption('Ready');return}
 if(phrase==='show conversation'){document.body.classList.remove('focus');return}
 if(phrase==='show core'){focusCore();return}
 if(phrase==='what time is it'||phrase==='what is the time'){last=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});print('VEYRA',last);if(voice)readAloud(last);return}


 text=command(text);
 if(text==='/status'){
 const s=JSON.parse(await api('/status',{}))
 last='CPU '+(s.cpu??'sampling')+'% · RAM '+s.ram+'% · Qwen3 4B '+(s.model?'available':'unavailable')
 print('SYSTEM',last);if(voice)readAloud(last);return
 }

 if(/^\/timer [0-9]+$/.test(text)){const n=+text.slice(7);if(n<1||n>1440)throw Error('Use 1–1440 minutes.');const end=Date.now()+n*60000
 const line=document.createElement('button');$('#timers').append(line)
 const tick=()=>{const left=Math.ceil((end-Date.now())/1000)
 if(left<=0){clearInterval(timer);line.remove();native?.resize(false);print('TIMER','Time is up.');if(voice)readAloud('Time is up.');return}
 line.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · Cancel timer'}
 const timer=setInterval(tick,1000);tick()
 line.onclick=()=>{clearInterval(timer);line.remove();print('TIMER','Cancelled.')}
 print('VEYRA','Timer set for '+n+' minutes.');if(voice)readAloud('Timer set for '+n+' minutes.');return}
 if(text.startsWith('/remember ')){
 const fact=text.slice(10).trim();const list=memories();
 if(!fact||list.join('').length+fact.length+(localStorage.kiro||'').length+list.length*3>480)throw Error('Memory full or empty entry. Open Memory to edit.');
 if(confirm('Save in this browser as plain text for future chats?\n'+fact)){localStorage.facts=JSON.stringify([...new Set([...list,fact])]);print('MEMORY','Saved on this device.')}return}

 const action=await ops.run(text,last)
 if(action){
 if(action.reply){last=action.reply;history.push({role:'user',content:original},{role:'assistant',content:last.slice(0,3200)});history=history.slice(-8)}
 if(action.speech){caption(action.speech);if(voice)readAloud(action.speech)}
 return
 }
 const followUp=conversational(text)
 if(/^(?:repeat that|say that again|what did you say)[.!?]*$/i.test(text)&&last){print('VEYRA',last);if(voice)readAloud(last);return}
 if(native&&!followUp&&text.length<=900&&!text.includes('\n')){
 const result=await native.operate(text,true)
 if(result!==null){print('VEYRA',result);if(result!=='Cancelled.'){last=result;recentResult=result.slice(0,1600)};if(voice)readAloud(result.replace(/https:\/\/\S+/g,''));return}
 }
 { last=await streamReply({text,history:recentResult?[...history,{role:'assistant',content:recentResult}]:history,pref:[localStorage.kiro,...memories()].filter(Boolean).join(" · ").slice(0,500)});
 recentResult=''
 history.push({role:'user',content:text},{role:'assistant',content:last});history=history.slice(-8);saveChat()
 }
 }catch(e){if(e.name==='AbortError')return;silence();print('ERROR',e.message);if(voice)readAloud(e.message)}finally{busy=false;$('#send').disabled=false;$('#status').textContent='READY';if(!document.body.classList.contains('focus'))box.focus()}
};
let ears=null,until=0;
function stopMic(){
 const old=ears;ears=null;until=0;$('#mic').textContent='Hey Veyra: off';old?.abort();
}
$('#mic').onclick=async()=>{
 if(ears){stopMic();return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 try{
 if(!R||!('processLocally' in R.prototype)||!R.available||await R.available({langs:['en-US'],processLocally:true})!=='available'){
 print('MIC','This browser needs on-device English (US) speech recognition and a local language pack. Use Dictate instead. No audio was sent.');return}
 const engine=new R();engine.lang='en-US';engine.processLocally=true;engine.continuous=true;
 engine.onresult=e=>{
 if(busy||playing||engine!==ears)return;
 for(let i=e.resultIndex;i<e.results.length;i++){
 if(!e.results[i].isFinal)continue;
 let s=e.results[i][0].transcript.trim(),wake=/^hey[ ,]+(veyra|vera|kiro|key row|kira)\b[,.!? ]*/i;
 if(wake.test(s)){s=s.replace(wake,'');until=Date.now()+10000;$('#mic').textContent='Listening';setTimeout(()=>{if(ears&&Date.now()>=until)$('#mic').textContent='Hey Veyra: on'},10100)}
 if(s&&Date.now()<until&&!s.startsWith('/')&&!box.value){
 until=0;$('#mic').textContent='Hey Veyra: on';box.value=s;$('form').requestSubmit();break}
 }
 };
 engine.onerror=e=>{if(ears===engine){print('MIC',e.error);stopMic()}};
 engine.onend=()=>{if(ears===engine)stopMic()};
 ears=engine;engine.start();$('#mic').textContent='Hey Veyra: on';print('MIC','Say Hey Veyra, then your question. Commands beginning with / are typed only.');
 }catch(e){stopMic();print('MIC',e.message)}
};
function hint(s){$('#hint').textContent=s;if(/unavailable|didn|listening locally|allow microphone|no words|speak for|denied|transcribing|no audio|failed|not allowed/i.test(s))caption(s)}

async function streamReply(body){
 const ctl=streamController=new AbortController(),signal=ctl.signal
 const post=(url,data)=>fetch(url,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const speak=voice&&!recording
 $('#stop').hidden=false
 if(speak){await audio();if(ongoing)native?.playback(true)}
 const r=await post('/stream',body)
 if(!r.ok)throw Error(await r.text())
 print('VEYRA','')
 const target=feed.lastElementChild
 let all='',pending='',queue=Promise.resolve(),prep=Promise.resolve()
 function enqueue(text){
 if(!speak||!text.trim())return
 const ready=prep=prep.then(async()=>{
 signal.throwIfAborted()
 const response=await post('/say',{text,voice:$('#speaker').value})
 if(!response.ok)throw Error('Voice unavailable')
 return ac.decodeAudioData(await response.arrayBuffer())
 }).catch(()=>null)
 queue=queue.then(async()=>{
 const buffer=await ready
 if(signal.aborted)return
 if(!buffer){hint('Voice unavailable');return}
 player=ac.createBufferSource();player.buffer=buffer
 analyser=ac.createAnalyser();analyser.fftSize=256
 player.connect(analyser);analyser.connect(ac.destination)
 playing=true;hint('Speaking')
 await new Promise(resolve=>{player.onended=resolve;player.start()})
 if(!signal.aborted){player=null;playing=false}
 })
 }
 const reader=r.body.pipeThrough(new TextDecoderStream()).getReader()
 while(true){
 const {done,value:delta}=await reader.read()
 if(done)break
 all+=delta;pending+=delta;target.textContent=all;caption(all);feed.scrollTop=feed.scrollHeight
 let split
 while((split=pending.search(/(?<=[.!?])\s+|\n/))>=0||pending.length>220){
 if(split<0)split=Math.max(1,pending.lastIndexOf(' ',220))===1?220:pending.lastIndexOf(' ',220)
 enqueue(pending.slice(0,split));pending=pending.slice(split).trimStart()
 }
 }
 enqueue(pending);await queue;signal.throwIfAborted()
 streamController=null;native?.playback(false);$('#stop').hidden=true
 if(!all.trim())throw Error('Empty model reply')
 return all
}
function silence(){
 streamController?.abort();streamController=null
 native?.playback(false)
 version++;playing=false;if(player){player.stop();player=null}
 $('#stop').hidden=true
}
function audio(){ac??=new AudioContext();return ac.resume()}
async function readAloud(text){
 if(recording)return;
 silence();const id=version;
 try{
 if(ongoing)native?.playback(true);hint('Preparing voice…');$('#stop').hidden=false;
 await audio();
 const r=await fetch('/say',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice:$("#speaker").value})});
 if(!r.ok)throw Error(await r.text());
 const wav=await ac.decodeAudioData(await r.arrayBuffer());if(id!==version)return;
 player=ac.createBufferSource();player.buffer=wav;analyser=ac.createAnalyser();analyser.fftSize=256;player.connect(analyser);analyser.connect(ac.destination);
 player.onended=()=>{if(version===id){native?.playback(false);playing=false;player=null;$('#stop').hidden=true;hint('Voice ready · Dictate to enter a message.')}};
 playing=true;player.start();hint('Speaking · '+r.headers.get('X-Voice'))
 }catch(e){if(version===id){silence();hint(e.message)}}
}
$('#stop').onclick=()=>{silence();hint('Audio stopped')};
$('#test').onclick=()=>readAloud('Hi, I\'m Veyra. My voice runs locally on this laptop.');
$('#voice').textContent='Read replies: on';$('#voice').setAttribute('aria-pressed','true');$('#voice').onclick=()=>{
 voice=!voice;$('#voice').textContent='Read replies: '+(voice?'on':'off');$('#voice').setAttribute('aria-pressed',voice);
 if(voice)readAloud(last||'Spoken replies are on.');else{silence();hint('Spoken replies off')}
};
const talk=$('#talk');
talk.onclick=async()=>{
 if(recording)return recording();
 silence();stopMic();talk.disabled=true;let stream,ctx;
 try{
 hint('Allow microphone access to dictate locally.');
 stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}});
 ctx=new AudioContext({sampleRate:16000});await ctx.resume();
 if(ctx.sampleRate!==16000)throw Error('16 kHz capture unavailable in this browser.');
 const src=ctx.createMediaStreamSource(stream),proc=ctx.createScriptProcessor(4096,1,1),pcm=new Int16Array(320000);let n=0,heardAt=0;
 proc.onaudioprocess=e=>{micEnergy=Math.min(1,Math.sqrt(e.inputBuffer.getChannelData(0).reduce((v,x)=>v+x*x,0)/4096)*9);if(quick){if(micEnergy>.085)heardAt=performance.now();if(heardAt&&performance.now()-heardAt>1200){recording?.();return}}for(const x of e.inputBuffer.getChannelData(0)){if(n===pcm.length)break;pcm[n++]=Math.max(-32768,Math.min(32767,x*32767))}};
 src.connect(proc);proc.connect(ctx.destination);
 talk.disabled=false;talk.classList.add('live');talk.textContent='■ Stop dictation';hint('Listening locally · 20 second limit');
 const timer=setTimeout(()=>recording?.(),20000);
 recording=async()=>{
 clearTimeout(timer);recording=null;talk.disabled=true;talk.classList.remove('live');talk.textContent='🎙 Dictate';
 stream.getTracks().forEach(t=>t.stop());proc.disconnect();src.disconnect();ctx.close();
 try{
 if(n<4000)throw Error('Please speak for at least a second.');
 hint('Transcribing on this PC…');let raw='';const bytes=new Uint8Array(pcm.buffer,0,n*2);
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
 const words=await api('/listen',{text:btoa(raw)});
 if(!words)throw Error('No words detected. Try again closer to the microphone.');
 if(quick){quick=false;submitVoice(words);return}box.value+=(box.value?' ':'')+words;box.focus();hint('Review the transcript, then press Send.')
 }catch(e){hint(e.message)}finally{talk.disabled=false}
 }
 }catch(e){stream?.getTracks().forEach(t=>t.stop());ctx?.close();talk.disabled=false;hint('Mic unavailable. Check browser microphone permission. '+e.message)}
};

function memories(){return JSON.parse(localStorage.facts||'[]')}
$('#speaker').value=localStorage.speaker||'0';$('#speaker').onchange=()=>localStorage.speaker=$('#speaker').value;
function editStore(facts){
 const d=document.createElement('dialog'),input=document.createElement('textarea'),label=document.createElement('p');
 label.textContent=facts?'Local memory · one fact per line. Omit secrets.':'Local preference · omit secrets.';
 input.value=facts?memories().join('\n'):localStorage.kiro||'';
 input.rows=7;input.style.width='100%';input.maxLength=495;
 d.style.cssText='background:#1b1b34;color:white;border:1px solid #46466a;border-radius:20px;width:min(400px,90vw)';
 d.append(label,input);
 for(const name of ['Cancel','Save']){
 const b=document.createElement('button');b.textContent=name;d.append(b);
 b.onclick=()=>{if(name==='Save'){
 const list=facts?input.value.split('\n').map(v=>v.trim()).filter(Boolean):memories();
 const pref=facts?localStorage.kiro||'':input.value.trim();
 if(list.join(' · ').length+pref.length>495){label.textContent='Shorten memory and preference to 495 characters total.';return}
 if(facts)localStorage.facts=JSON.stringify(list);else localStorage.kiro=pref;
 hint('Saved locally. New chat clears previous context.')
 }d.close()}
 }
 d.onclose=()=>d.remove();document.body.append(d);d.showModal()
}
$('#memory').onclick=()=>editStore(true);$('#pref').onclick=()=>editStore(false);
{
 const canvas=$('#orb'),ctx=canvas.getContext('2d'),tau=2*Math.PI,signal=new Uint8Array(256)
 let lastFrame=-1,amplitude=0,phase=0
 if(!paused&&window.gsap)gsap.from('#orb',{opacity:0,scale:.8,duration:.55,ease:'power3.out'})
 function motion(){
 $('#motion').textContent=paused?'Resume motion':'Pause motion'
 if(paused&&window.gsap)gsap.globalTimeline.getChildren().forEach(t=>{if(!t.repeat())t.progress(1)})
 }
 motion();$('#motion').onclick=()=>{paused=!paused;localStorage.pause=paused;motion()}
 if(window.gsap&&!paused)gsap.from('header,nav,#metrics,#commands,form,#soundbar',{opacity:0,y:10,duration:.42,stagger:.06})
 for(const b of document.querySelectorAll('[data-cmd]'))b.onclick=()=>{
 if(busy)return
 if(box.value.trim())return hint('Send or clear your draft first.')
 box.value=b.dataset.cmd;box.focus()
 if(!box.value.endsWith(' '))$('form').requestSubmit()
 }
 $('#retrySetup').onclick=async()=>{await api('/setup',{});update()}
 async function update(){
 if(document.hidden)return
 try{
 const s=JSON.parse(await api('/status',{}))
 $('#setupState').hidden=!s.setup?.message
 $('#setupState span').textContent=s.setup?.message||''
 $('#retrySetup').hidden=!s.setup?.failed
 $('#pet').dataset.mood=s.gpu?.temp>=82?'Cooling down · GPU '+s.gpu.temp+'°C':s.ram>89?'Memory is nearly full':s.cpu>80?'Busy CPU · '+s.cpu+'%':'Tap me to talk'
 $('#gpu').textContent=s.gpu?s.gpu.load+'%':'—'
 $('#temp').textContent=s.gpu?s.gpu.temp+' °C':'—'
 $('#video').textContent=s.gpu?'VRAM   '+(s.gpu.used/1024).toFixed(1)+' / '+(s.gpu.total/1024).toFixed(1)+' GB':'VRAM • NO SAMPLE'
 $('#connection').textContent=s.model?'QWEN3 4B · LOCAL':'MODEL OFFLINE'
 $('#connection').style.color=s.model?'':'var(--amber)'
 for(const [key,id] of [['cpu','load'],['ram','used']]){
 $('#'+key).textContent=s[key]==null?'—':s[key]+'%'
 $('#'+id).value=s[key]??0
 }
 }catch{$('#connection').textContent='SERVER OFFLINE';$('#ram').textContent=$('#cpu').textContent='—'}
 }
 update();setInterval(update,4000)
 const clock=()=>{document.getElementById('pulse').textContent='T+ '+new Date(performance.now()).toISOString().slice(11,19);$('time').textContent=new Date().toLocaleTimeString('en-GB')}
 clock();setInterval(clock,1000)
 function arc(radius,start,length,width,color,dash=[]){
 ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width
 ctx.arc(0,0,radius,start,start+length);ctx.stroke();ctx.setLineDash([])
 }
 function glow(radius,colors){
 const fill=ctx.createRadialGradient(0,0,0,0,0,radius)
 colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
 ctx.fillStyle=fill;ctx.fillRect(-radius,-radius,2*radius,2*radius)
 }
 // Concentric instrument markings surround a deformable mesh of light.
 let nextBlink=2300,blinkEnd=0,previousPose='',lastPose=0
 function draw(ms){
 if(document.hidden||ms-lastFrame<(paused?240:33))return
 const dt=Math.min(60,ms-lastFrame);lastFrame=ms
 const active=nativeListening||recording||$('#mic').textContent==='Listening'
 const state=$('#review').open?'REVIEW':document.body.dataset.action==='running'?'EXECUTING':active?'LISTENING':playing?'SPEAKING':busy?'THINKING':wakeOn?'STANDING BY':'READY'
 if($('#status').textContent!==state)$('#status').textContent=state
 $('#quiet').hidden=!playing&&$('#stop').hidden;if(!canvas.offsetWidth&&!document.body.classList.contains('petMode'))return
 let volume=recording?micEnergy:0
 if(playing&&analyser){
 analyser.getByteTimeDomainData(signal)
 volume=Math.min(1,Math.sqrt(signal.reduce((v,x)=>v+(x-128)**2,0)/256)/32)
 }
 const mini=document.body.classList.contains('petMode')
 const face=mini?$('#petFace'):$('#portrait')
 if(!face.hidden){
 if(ms>nextBlink){blinkEnd=ms+134;nextBlink=ms+2900+Math.random()*2500}
 const pose=paused?'':ms<blinkEnd?'-blink':!playing||volume<.035?'':volume>.23?'-talk':'-soft'
 if(previousPose!==pose&&ms-lastPose>68){face.src='/'+(localStorage.veyraLook==='ember'?'ember':'nova')+pose+'.png';previousPose=pose;lastPose=ms}
 face.style.transform=paused?'none':'translateY('+(Math.sin(ms*.002)*3-(active?6:0))+'px) rotate('+(active?-3:Math.sin(ms*.0012)*1.2)+'deg)'
 }
 if(mini){
 const message=state==='SPEAKING'?$('#caption').textContent:state==='READY'||state==='STANDING BY'?$('#scene').textContent||$('#pet').dataset.mood||'Tap me to talk':state
 if($('#bubble').textContent!==message)$('#bubble').textContent=message
 return
 }
 amplitude=paused?0:amplitude*.76+volume*.24
 if(!paused)phase+=dt*.00046*(busy?3:1)
 const t=phase,c=(active||document.body.dataset.action==='running')?'#ffba6d':'#64efff',ice='#c4faff',blue='#258bad'
 ctx.setTransform(1,0,0,1,420,420);ctx.clearRect(-420,-420,840,840)
 glow(398,['#107096aa','#00598288','#063b5a70','#01294300'])
 arc(351,0,tau,1,'#2b6276');arc(339,0,tau,9,'#398099',[1.5,7.38])
 arc(310,0,tau,2,'#285772');arc(263,0,tau,2,blue,[2,6.26])
 for(let i=0;i<12;i++){
 const angle=i*tau/12
 arc(341,angle,.007,24,ice)
 arc(317,angle+t*.18,.39,4,i%3?blue:c)
 arc(287,angle-t*.3,.465,10,i%4?'#164a67':'#4dd9ed',[4,3])
 arc(359,angle,.013,7,i%3?'#1b7798':'#ffbd67')
 }
 for(let j=0;j<3;j++){
 const a=t*.65+j*tau/3
 arc(302,a,.86,6,c);arc(302,a+.91,.08,6,ice);arc(302,a+1.02,.025,6,c)
 arc(248,-a,1.15,3,blue);arc(251,-a,.26,5,'#ffc16d')
 }
 if(document.body.dataset.action==='running'||busy){
 for(let i=0;i<40;i++)arc(375,t*2-i*.018,.019,5,'rgba(255,180,90,'+(1-i/40)+')')
 }
 ctx.save();ctx.globalCompositeOperation='lighter'
 // Audio energy drives both the mesh radius and the central bloom.
 const radius=171+amplitude*42+6*Math.sin(t*2)
 for(let k=0;k<44;k++){
 const off=k*tau/44
 ctx.beginPath()
 for(let j=0;j<=168;j++){
 const a=tau*j/168
 const r=radius+25*Math.sin(a*3+t+off)+14*Math.cos(a*5-2*t+.7*off)+12*Math.cos(a-off+t)
 const x=r*Math.cos(a),y=r*Math.sin(a)*(.8+.19*Math.cos(off+t*.3))
 if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y)
 }
 ctx.strokeStyle=k%7?'#188ead43':'#35d7ff86';ctx.lineWidth=k%7?1.2:2.4;ctx.stroke()
 }
 for(let i=0;i<620;i++){
 const a=i*2.39996+t*.27,r=52+180*Math.sqrt((i*73%619)/619)
 ctx.fillStyle=i%6?'#48dffe90':ice;ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r,2,2)
 }
 glow(155+amplitude*38,['#cefaff','#23caffb0','#146bba60','#004ba900'])
 for(let i=0;i<7;i++)arc(52+i*6,t*(i%2?1:-1)+i,3.9,2,c,[8+i,5])
 glow(45+amplitude*18,['#ffffff','#a2ffff','#25ddff00'])
 ctx.restore()
 }
 if(window.gsap)gsap.ticker.add(seconds=>draw(seconds*1000))
 else setInterval(()=>draw(performance.now()),50)
}

// Voice is the primary surface. The optional transcript remains available for review.
const options=$('#options')
const appearance=$('#appearance')
appearance.onchange=()=>{
 const value=appearance.value
 localStorage.veyraLook=value
 $('#portrait').hidden=value==='core'
 if(['nova','ember'].includes(value)){
 $('#portrait').src='/'+value+'.png'
 for(const pose of ['-blink','-soft','-talk']){const image=new Image();image.src='/'+value+pose+'.png'}
 }
}
appearance.value=localStorage.veyraLook||'nova';appearance.onchange()
$('#voiceSetup').append($('#speaker'),$('#test'),$('#voice'),$('#motion'),$('#memory'),$('#pref'))
$('#settings').onclick=()=>options.showModal()
$('#done').onclick=()=>options.close()
$('#history').onclick=()=>{options.close();document.body.classList.remove('focus')}
$('#back').onclick=focusCore
function showWake(on){
 wakeOn=on
 $('#listen').textContent=on?'Wake mic on · Disable':'Enable “Hey Veyra”'
 $('#listen').setAttribute('aria-pressed',String(on))
}
async function speakNow(){
 if(busy||document.querySelector('dialog[open]'))return
 if(playing||!$('#stop').hidden)silence()
 if(native){caption('Opening microphone…');native.summon();return}
 quick=true;await talk.onclick();$('#call').textContent=recording?'Finish speaking':'Speak now'
}
$('#invoke').onclick=$('#call').onclick=speakNow
$('#quiet').onclick=()=>{silence();caption('Ready')}
$('#listen').onclick=async()=>{
 if(native){native.toggle();return}
 await $('#mic').onclick();showWake(!!ears)
}
if(native){
 $('h1').style.webkitAppRegion='drag'
 $('#dismiss').hidden=$('#exit').hidden=false
 $('#dismiss').onclick=()=>{silence();native.dismiss()}
 $('#exit').onclick=()=>native.quit()
 $('#continuous').hidden=$('#share').hidden=false
 $('#continuous').onclick=()=>{if(ongoing||(!busy&&!playing)){silence();native.converse()}}
 $('#share').onclick=async()=>{
 if($('#share').getAttribute('aria-pressed')==='true'){native.release();return}
 if(!busy)caption(await native.operate('share window'))
 }
 $('#liveScreen').hidden=false
 $('#liveScreen').onclick=()=>native.screen()
 native.state((on,shortcut,live,linked,watching)=>{
 $('#liveScreen').setAttribute('aria-pressed',String(watching))
 $('#liveScreen').textContent=watching?'● Stop live screen':'Live screen'
 $('#share').hidden=watching
 ongoing=live
 $('#continuous').textContent=live?'End conversation':'Start conversation'
 $('#continuous').setAttribute('aria-pressed',String(live))
 $('#share').textContent=linked?'Stop sharing':'Share window'
 $('#share').setAttribute('aria-pressed',String(linked))
 $('#call').hidden=$('#listen').hidden=live
 showWake(on)
 $('#tip').textContent=live?'Say “Hold on” to interrupt · “Stop listening” to end':on?'Say “Hey Veyra” · Wait for the chime':shortcut?'Ctrl + Alt + Space   /   Speak from any app':'Use the tray icon · Shortcut unavailable'
 })
 native.phase(phase=>{
 if(phase==='interrupt'){silence();caption('Go ahead…');return}
 if(phase.startsWith('progress ')){caption(phase.slice(9));return}
 nativeListening=phase==='listening'
 $('#call').textContent=nativeListening?'Listening…':phase==='starting'?'Starting mic…':'Speak now'
 $('#call').setAttribute('aria-pressed',String(nativeListening))
 if(phase==='heard')return
 if(phase==='listening'||phase==='starting'){
 if(!document.querySelector('dialog[open]')&&!document.body.classList.contains('focus'))focusCore()
 if(!ongoing||phase==='starting'){silence();caption(phase==='starting'?'Opening microphone…':'Listening…')}else if($('#caption').textContent==='Opening microphone…')caption('Listening…')
 }else if(phase==='missed')caption(ongoing?'Listening again…':'No clear speech detected. Click Speak now and speak after the chime.')
 else if(phase==='failed')caption('Could not start Windows speech. Check your microphone and English (US) speech pack.')
 else caption('Ready')
 })
 native.heard((words,id)=>{
 if(id){
 const resume=()=>{
 if(!ongoing)return
 if(busy||playing||!$('#stop').hidden||document.querySelector('dialog[open]'))return setTimeout(resume,200)
 native.resume(id)
 }
 setTimeout(resume,400)
 }
 nativeListening=false
 if(playing||busy||document.querySelector('dialog[open]'))return
 $('#heardAs').value=words.slice(0,60)
 submitVoice(correct(words))
 })
 native.sync()
 $('#mic').hidden=true;$('#talk').onclick=speakNow
}else{
 $('#tip').textContent='Tap the core to speak · Desktop app required for global wake'
 new MutationObserver(()=>showWake(!!ears)).observe($('#mic'),{childList:true})
 new MutationObserver(()=>{$('#call').textContent=recording?'Finish speaking':'Speak now'}).observe(talk,{childList:true})
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
 if(ongoing){silence();native.converse();return}
 if(playing){silence();return}
 if(!document.body.classList.contains('focus'))focusCore()
 else native?.dismiss()
})


const dictionary=()=>JSON.parse(localStorage.voiceTerms||'[]')
function correct(words){
 const terms=dictionary()
 if(!terms.length)return words
 const pattern=terms.map(([key])=>key.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('|')
 return words.replace(new RegExp('(?<!\\w)('+pattern+')(?!\\w)','gi'),match=>terms.find(([key])=>key===match.toLowerCase())[1])
}
function showTerms(){$('#lexicon').textContent=dictionary().map(pair=>pair.join(' → ')).join(' · ')}
showTerms()
$('#teach').onclick=()=>{
 const key=$('#heardAs').value.trim().toLowerCase(),value=$('#meant').value.trim()
 if(!key||!value)return
 localStorage.voiceTerms=JSON.stringify([[key,value],...dictionary().filter(([k])=>k!==key)].slice(0,50).sort((a,b)=>b[0].length-a[0].length))
 $('#meant').value='';showTerms()
}
$('#unlearn').onclick=()=>{localStorage.removeItem('voiceTerms');showTerms()}
if(native){
 const compact=on=>{
 document.body.classList.toggle('petMode',on)
 $('#pet').hidden=!on
 $('#petFace').src=appearance.value==='ember'?'/ember.png':'/nova.png'
 native.compact(on)
 }
 $('#float').hidden=false
 $('#float').onclick=()=>compact(true)
 $('#expand').onclick=()=>compact(false)
 $('#petTalk').onclick=speakNow
 $('#petStop').onclick=()=>{silence();if(ongoing)native.converse();native.release()}
 native.scene(text=>{$('#scene').hidden=!text;$('#scene').textContent=text;$('#grip').textContent=text?'● LIVE SCREEN':'⠿　 V E Y R A'})
 new MutationObserver(()=>{if(document.querySelector('dialog[open]')&&!$('#pet').hidden)compact(false)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
}

if(native){
 native.identity(label=>{$('#identity').textContent=label;caption(label)})
 $('#enroll').onclick=()=>{
 if(ongoing||busy)return hint('End conversation first.')
 options.close();native.profile('enroll')
 }
 $('#eraseVoice').onclick=()=>{native.profile('clear');options.close()}
 let roaming=!paused,started=false
 async function startWalk(){
 if(!started){
 try{
 
 walker($('#walker'),native,()=>roaming&&!paused&&!busy&&!playing&&!nativeListening)
 started=true
 }catch(e){console.error(e.stack);$('#bubble').textContent='3D unavailable';return}
 }
 $('#pet').classList.add('walking')
 $('#walker').hidden=false
 $('#roam').textContent=roaming?'Park':'Walk'
 }
 $('#float').addEventListener('click',startWalk)
 $('#roam').onclick=()=>{roaming=!roaming;if(roaming&&paused)$('#motion').click();startWalk()}
}
