import bpy, math, random, bmesh
from mathutils import Vector as V, Euler
import numpy as np
D=bpy.data; pi=math.pi
def lin(h): 
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.world=D.worlds.new('w'); return s
def mat(name,col,rough=.4,sss=0,rad=(1,.35,.25),scale=.05,metal=0,trans=0,ior=1.45,coat=0,emit=0,bump=None,alpha=1,sheen=0):
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; I=b.inputs
    col=lin(col) if isinstance(col,str) else col
    I['Base Color'].default_value=col; I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['IOR'].default_value=ior
    I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=rad; I['Subsurface Scale'].default_value=scale
    I['Transmission Weight'].default_value=trans; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08; I['Alpha'].default_value=alpha; I['Sheen Weight'].default_value=sheen
    if emit: I['Emission Color'].default_value=col; I['Emission Strength'].default_value=emit
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bump[0]; t.inputs['Detail'].default_value=4; bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump[1]; bp.inputs['Distance'].default_value=.02
        tc=n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'],t.inputs['Vector']); l.new(t.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs['Normal'],I['Normal'])
    return m
def obj(name,me,m=None,parent=None,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1),smooth=True):
    o=D.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=scale
    if parent: o.parent=parent
    if m and me: me.materials.append(m)
    if smooth and me and hasattr(me,'polygons'): me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def empty(name,parent=None,loc=(0,0,0)): return obj(name,None,None,parent,loc)
def bm_me(f):
    bm=bmesh.new(); f(bm); me=D.meshes.new('m'); bm.to_mesh(me); bm.free(); return me
def sphere(name,r,m,parent=None,loc=(0,0,0),scale=(1,1,1),seg=48,rot=(0,0,0)): return obj(name,bm_me(lambda b:bmesh.ops.create_uvsphere(b,u_segments=seg,v_segments=seg*2//3,radius=r)),m,parent,loc,rot,scale)
def cyl(name,r,h,m,parent=None,loc=(0,0,0),rot=(0,0,0),r2=None,seg=64,bev=.01):
    o=obj(name,bm_me(lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)),m,parent,loc,rot)
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=3; d.limit_method='ANGLE'
    return o
def box(name,s,m,parent=None,loc=(0,0,0),rot=(0,0,0),bev=.02,seg=4,sub=0):
    def f(b): bmesh.ops.create_cube(b,size=1); bmesh.ops.scale(b,vec=s,verts=b.verts)
    o=obj(name,bm_me(f),m,parent,loc,rot)
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=seg
    return o
def curve(name,pts,r,m,parent=None,radii=None,res=12):
    c=D.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; c.resolution_u=res; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for i,p in enumerate(pts): b=s.bezier_points[i]; b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=radii[i] if radii else 1
    c.materials.append(m); return obj(name,c,None,parent)
def setcurve(o,pts,radii=None):
    for i,p in enumerate(pts): b=o.data.splines[0].bezier_points[i]; b.co=p; b.radius=radii[i] if radii else b.radius
def area(loc,look,size,power,col=(1,1,1),sy=None):
    l=D.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=obj('a',None); o2=D.objects.new('area',l); bpy.context.scene.collection.objects.link(o2); o2.location=loc; o2.rotation_euler=(V(look)-V(loc)).to_track_quat('-Z','Y').to_euler(); D.objects.remove(o); return o2
def world(col,st):
    w=bpy.context.scene.world; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=st
def camera(lens=50,f=2.8):
    c=D.cameras.new('c'); o=obj('cam',None); D.objects.remove(o); o=D.objects.new('cam',c); s=bpy.context.scene; s.collection.objects.link(o); s.camera=o; c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.dof.use_dof=True; c.dof.aperture_fstop=f*.17; return o
def aim(c,pos,look,focus=None,roll=0):
    c.location=pos; q=(V(look)-V(pos)).to_track_quat('-Z','Y'); c.rotation_euler=q.to_euler(); c.data.dof.focus_distance=(V(focus or look)-V(pos)).length
def setup(w=540,h=960,spp=24,thr=.05):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=thr; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=5; c.transparent_max_bounces=6; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.use_persistent_data=True; s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    s.render.image_settings.file_format='PNG'
def render(path): s=bpy.context.scene; s.render.filepath=path; bpy.ops.render.render(write_still=True)
