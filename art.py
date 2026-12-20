import bpy as b, math, random
from mathutils import Vector
from math import pi
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.cycles.max_bounces=5
s.render.resolution_percentage=100
s.render.resolution_x=880;s.render.resolution_y=880
s.world=b.data.worlds.new('Sky');s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.48,.44,.4,1)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def mat(c,m=0,r=.48,texture=False):
 t=b.data.materials.new(str(c));t.use_nodes=True
 n=t.node_tree.nodes;bs=n.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Metallic'].default_value=m;bs.inputs['Roughness'].default_value=r
 if texture:
  bs.inputs['Sheen Weight'].default_value=.19
  noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=165
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.62;bump.inputs['Distance'].default_value=.009
  t.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);t.node_tree.links.new(bump.outputs[0],bs.inputs['Normal'])
 return t
def block(loc,dim,r,t,angle=0):
 b.ops.mesh.primitive_cube_add(location=loc)
 o=b.context.object;o.dimensions=dim;b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 a=o.modifiers.new('round','BEVEL');a.width=r;a.segments=12;o.rotation_euler.x=angle
 o.data.materials.append(t);o.modifiers.new('smooth','WEIGHTED_NORMAL')
 for p in o.data.polygons:p.use_smooth=True
 return o
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def light(loc,e,size,c=(1,1,1)):
 b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;o.data.energy=e;o.data.shape='DISK';o.data.size=size;o.data.color=c;aim(o,(0,0,0));return o
def render(f):
 s.render.filepath='//'+f+'.png'
 import os
 s.render.filepath=os.path.abspath(f+'.png')
 b.ops.render.render(write_still=True)
b.ops.object.camera_add(location=(3.4,-6.2,3.3));cam=b.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=4.1;aim(cam,(0,0,1))
light((-3,-4,6),650,4);light((2,3,4),400,3)
cloth=mat((.78,.081,.009),0,.75,True)
block((0,0,-.1),(200,200,.2),0,mat((.72,.648,.55)))
for z in range(2):
 block((0,-.08,.44+.52*z),(1.76,1.98,.53),.243,cloth,-.055)
for side in [-1,1]:
 block((side*1.09,0,.89),(.56,2.01,1.51),.278,cloth,-.075)
block((0,.79,1.27),(2.44,.66,1.78),.329,cloth,-.2)
block((0,.39,1.62),(1.8,.54,1.04),.266,cloth,-.21)
block((0,.03,.12),(2.35,1.68,.22),.095,mat((.027,.014,.009)))
render('ember')
cloth.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.08,.13,.072,1)
render('moss')
for o in list(s.objects):
 if o.type!='CAMERA':b.data.objects.remove(o,do_unlink=True)
cam.location=(4,-7,4);cam.data.ortho_scale=5.5;aim(cam,(0,0,0))
bg.inputs[0].default_value=(.016,.028,.05,1)
light((-2,-3,5),750,4,(.75,.85,1));light((4,2,-1),820,2,(.28,.54,1));light((-1,3,1),730,1.3,(1,1,1));light((-3,0,-1),400,2,(.32,.48,.95))
al=mat((.6,.67,.73),.94,.24);metal=mat((.08,.124,.17),.92,.255)
def cyl(r,h,z,t,x=0,y=0):
 b.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h,location=(x,y,z))
 o=b.context.object;o.data.materials.append(t);a=o.modifiers.new('round','BEVEL');a.width=.013;a.segments=4;o.modifiers.new('smooth','WEIGHTED_NORMAL')
for i in range(4):
 z=i*.56-.84
 cyl(1.39,.24,z,al)
 cyl(1.437,.049,z-.072,metal)
 cyl(1.17,.26,z-.19,metal);cyl(.92,.55,z,metal)
 for j in range(32):
  t=2*pi*j/32;x,y=math.cos(t)*1.245,math.sin(t)*1.245
  cyl(.088,.015,z+.12,metal,x,y)
  cyl(.054,.26,z+.15,al,x,y)
  cyl(.064,.05,z+.26,metal,x,y)
cyl(1.02,.19,1.03,metal);cyl(.82,.24,1.06,al);cyl(.53,.1,1.18,metal);cyl(.37,.36,1.29,al);cyl(.22,.04,1.47,metal)
for o in list(s.objects):
 if o.type=='MESH':
  from mathutils import Matrix
  o.matrix_world=Matrix.Rotation(-.49,4,'Y') @ o.matrix_world
s.render.resolution_x=1100;s.render.resolution_y=1040;cam.data.ortho_scale=4.75
render('axis')
