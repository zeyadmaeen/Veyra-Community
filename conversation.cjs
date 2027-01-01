module.exports=async function respond({text,history=[],pref='',stream=false},chat){
 const context=history.slice(-8).map(m=>(m.role==='assistant'?'Veyra':'User')+': '+String(m.content).slice(0,1600)).join('\n');
 const latest=text.slice(0,12000);
 const ask=ctx=>chat([{role:'system',content:'You are Veyra, a local voice companion. The user may be speaking through a noisy microphone. Infer the most likely meaning of minor transcription errors for ordinary questions. If unclear, ask one short clarifying question. Speak naturally in one to three short sentences unless detail was requested. Answer without markdown. The desktop handles supported commands separately. Never claim an action succeeded or data was retrieved without a tool result. Respond to the latest request only. Use earlier turns as context for follow-ups. Never repeat a previous reply unless asked. Preference: '+pref.slice(0,500)},{role:'user',content:(ctx?'Earlier conversation for reference only:\n'+ctx+'\n\n':'')+'Latest request:\n'+latest}]);
 let reply=await ask(context);
 if(!stream&&history.length&&reply.trim()===history.at(-1).content.trim())reply=await ask('');
 return reply;
}
