import bpy as b, math, os
from mathutils import Vector
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=12
s.cycles.use_denoising=True
s.render.resolution_x=s.render.resolution_y=640
s.render.resolution_percentage=100
s.render.film_transparent=True
s.world.color=(.3,.33,.44)
def mat(hex):
 m=b.data.materials.new(hex)
 m.diffuse_color=tuple((int(hex[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 m.use_nodes=True
 m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
 return m
def ball(p,r,m,a=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,location=p)
 o=b.context.object;o.scale=r;o.rotation_euler.y=a;o.data.materials.append(m)
 b.ops.object.shade_smooth()
def line(pts,d,m):
 c=b.data.curves.new('ink','CURVE');c.dimensions='3D';c.bevel_depth=d;c.bevel_resolution=4
 sp=c.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for k,p in zip(sp.bezier_points,pts): k.co=p[:3];k.handle_left_type=k.handle_right_type='AUTO';k.radius=p[3] if len(p)>3 else 1
 o=b.data.objects.new('stroke',c);s.collection.objects.link(o);o.data.materials.append(m)
for frame in range(8):
 v=frame//4
 pose=frame%4
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
 hair,accent,skin,ink,white,blush,coat=map(mat,(['6753af','35e5d1','ffcca8'] if not v else ['ff8267','ffda6f','cb835e'])+['201932','fffafa','ef827e','243357'])
 ball((0,.1,.24),(1.07,.88,1.15),hair)
 ball((0,0,.09),(.94,.83,.94),skin)
 ball((0,.06,-1.25),(.91,.58,.55),coat)
 ball((0,0,-.81),(.31,.31,.34),skin)
 for i in [-1,1]:
  def P(x,y,z):return (i*x,y,z)
  if not v:ball(P(.94,.39,.8),(.4,.42,.44),hair)
  else:ball(P(.88,.35,-.12),(.37,.47,.97),hair,-i*.16)
  ball(P(.95,-.08,.04),(.19,.33,.37),ink)
  ball(P(1.04,-.13,.05),(.13,.3,.29),accent)
  if pose==3:
   line([P(.15,-.855,.02)+(.15,),P(.36,-.88,-.045),P(.61,-.78,.04)+(.2,)],.032,ink)
  else:
   ball(P(.37,-.767,.02),(.229,.082,.258),white)
   ball(P(.36,-.826,.027),(.165,.057,.239),ink)
   ball(P(.36,-.871,-.035),(.132,.032,.154),accent)
   ball(P(.36,-.894,.025),(.082,.03,.135),ink)
   ball(P(.31,-.927,.125),(.05,.022,.059),white)
   ball(P(.419,-.908,-.078),(.022,.02,.025),white)
   line([P(.14,-.848,.12),P(.34,-.878,.275),P(.56,-.832,.205),P(.67,-.78,.24)+(.06,)],.035,ink)
  line([P(.2,-.806,.36),P(.38,-.789,.417),P(.57,-.747,.38)+(.1,)],.02,ink)
  ball(P(.55,-.636,-.238),(.126,.038,.046),blush)
  ball(P(.38,-.36,-.942),(.48,.25,.18),coat,-i*.36)
  line([P(.06,-.625,-1.11),P(.4,-.61,-.97),P(.71,-.50,-.79)],.032,accent)
  line([P(.55,-.31,1.02)+(.25,),P(.847,-.54,.61),P(.87,-.55,-.37)+(.02,)],.17,hair)
 for n in range(-3,4):
  x=n*.218
  line([(x*.32,.01,1.33,.18),(x*.83,-.57,1.06,1.07),(x,-.807,.71,1),(x+(.22 if not v else -.16),-.864,.31+.14*abs(n),.01)],.212,hair)
 if pose in (1,2):
  ball((0,-.761,-.377),(.119,.044,.055 if pose==1 else .106),mat('46182b'))
  ball((0,-.793,-.396 if pose==1 else -.42),(.076,.015,.027 if pose==1 else .046),mat('e97583'))
 else:line([(-.124,-.763,-.356,.4),(0,-.79,-.397),(.124,-.763,-.356,.4)],.018,ink)
 ball((0,-.621,-1.12),(.103,.055,.114),accent)
 for k in range(2):ball((.7,-.835,.63+.13*k),(.137,.04,.039),accent,-.42)
 for p,w,color in [((-3,-4,5),570,(1,.84,.79)),((3,-3,2),360,(.58,.79,1)),((0,2,4),750,(.45,.82,1))]:
  b.ops.object.light_add(type='AREA',location=p);l=b.context.object;l.data.energy=w;l.data.size=4;l.data.color=color;l.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
 b.ops.object.camera_add(location=(0,-8,0),rotation=(math.pi/2,0,0));s.camera=b.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=3.28
 s.render.filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'web',('nova','ember')[v]+['','-soft','-talk','-blink'][pose]+'.png')
 b.ops.render.render(write_still=True)
