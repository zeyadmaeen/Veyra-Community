import * as T from './three.module.min.js'
export function walker(canvas,native,active){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setSize(380,380,false)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,30)
 camera.position.set(0,1.9,10)
 const sun=new T.DirectionalLight(0xfff1df,2.5)
 sun.position.set(4,7,6)
 scene.add(sun,new T.HemisphereLight(0xe8faff,0xb6a6fa,1.9))
 const group=(parent,x,y,z)=>{
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 const sphere=new T.SphereGeometry(1,28,20)
 function ball(parent,color,x,y,z,w,h,d){
 const mesh=new T.Mesh(sphere,new T.MeshStandardMaterial({color,roughness:.46}))
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh
 }
 const hair=0x6551c4,ink=0x191932,aqua=0x26dfcf,skin=0xffbc98
 const body=group(scene,0,0,0),head=group(body,0,2.47,0)
 ball(body,ink,0,1.28,0,.53,.66,.38)
 ball(body,aqua,0,1.73,0,.57,.15,.46)
 ball(body,aqua,0,1.31,.38,.11,.14,.04)
 ball(head,hair,0,.17,-.13,.96,.91,.83)
 ball(head,skin,0,0,.09,.87,.77,.79)
 const mouth=ball(head,ink,0,-.31,.81,.09,.025,.022)
 const limbs=[]
 for(const side of [-1,1]){
 ball(head,hair,.84*side,.68,-.23,.38,.4,.4)
 ball(head,ink,.87*side,0,0,.16,.33,.32)
 ball(head,aqua,.97*side,0,.03,.08,.24,.25)
 const eye=ball(head,ink,.32*side,-.01,.824,.119,.18,.054)
 ball(eye,aqua,0,-.34,.72,.69,.5,.39)
 ball(eye,0xffffff,-.22,.43,.88,.27,.19,.35)
 ball(head,0xf28788,.49*side,-.21,.719,.11,.038,.027)
 const arm=group(body,.47*side,1.58,0),leg=group(body,.26*side,.93,0)
 arm.rotation.z=.24*side
 ball(arm,hair,0,-.29,0,.17,.39,.18)
 ball(arm,skin,0,-.65,0,.16,.17,.16)
 ball(leg,ink,0,-.3,0,.21,.42,.23)
 const knee=group(leg,0,-.41,0)
 ball(knee,hair,0,-.18,0,.2,.26,.22)
 ball(knee,0xf3f1ff,0,-.37,.09,.24,.16,.32)
 ball(knee,aqua,0,-.45,.09,.23,.08,.31)
 limbs.push({side,arm,leg,knee,eye})
 }
 for(let i=-2;i<=2;i++){
 const fringe=ball(head,hair,i*.31,.56+.035*Math.abs(i),.69-.07*i*i,.23,.42,.2)
 fringe.rotation.z=-.53+i*.08
 }
 let dir=-1,phase=0,last=0,yaw=0
 native.direction(d=>dir=d)
 // Coordinate the gait with the window stride. Hover pauses travel.
 function frame(t){
 requestAnimationFrame(frame)
 if(!canvas.offsetWidth||t-last<32)return
 last=t
 const walk=active()&&!canvas.closest('#pet').matches(':hover')&&t%13500<9500
 if(walk){phase+=.166;native.walk(dir)}
 yaw+=((walk?dir*.97:0)-yaw)*.18
 body.rotation.y=yaw
 body.position.y=walk?.055*Math.abs(Math.sin(phase)):.018*Math.sin(t*.003)
 head.rotation.z=.035*Math.sin(t*.003)
 mouth.scale.y=document.querySelector('#status').textContent==='SPEAKING'?.06+.04*Math.sin(t*.025):.025
 for(const {side,arm,leg,knee,eye} of limbs){
 const swing=walk?side*Math.sin(phase):0
 leg.rotation.x=-swing*.46;knee.rotation.x=walk?.38*Math.max(0,side*Math.cos(phase)):0
 arm.rotation.x=swing*.52
 eye.scale.y=t%3800<130?.018:.18
 }
 renderer.render(scene,camera)
 }
 requestAnimationFrame(frame)
}