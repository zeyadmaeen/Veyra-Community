const {contextBridge,ipcRenderer}=require('electron')
const on=key=>cb=>ipcRenderer.on(key,(_, ...args)=>cb(...args))
contextBridge.exposeInMainWorld('companion',{
 walk:d=>ipcRenderer.send('stride',d),profile:action=>ipcRenderer.send('profile',action),identity:on('identity'),direction:on('direction'),
 compact:on=>ipcRenderer.send('compact',on),scene:on('scene'),
 resize:()=>ipcRenderer.send('reveal'),summon:()=>ipcRenderer.send('summon'),
 toggle:()=>ipcRenderer.send('wakeToggle'),sync:()=>ipcRenderer.send('syncMic'),
 dismiss:()=>ipcRenderer.send('dismiss'),quit:()=>ipcRenderer.send('quit'),
 forgetTopic:()=>ipcRenderer.send('forgetTopic'),screen:()=>ipcRenderer.send('liveScreen'),playback:on=>ipcRenderer.send('playback',on),
 converse:()=>ipcRenderer.send('converse'),release:()=>ipcRenderer.send('release'),
 resume:id=>ipcRenderer.send('resumeTurn',id),operate:(text,infer=false)=>ipcRenderer.invoke('operate',text,infer),
 phase:on('phase'),heard:on('words'),state:on('micState')
})
