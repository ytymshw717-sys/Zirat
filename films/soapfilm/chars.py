from lib import *
def smooth(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def fuse(caps,vox,it=6):
    bm=bmesh.new()
    for p,q,ra,rb in caps:
        p=V(p);q=V(q); n=max(2,int((q-p).length/(min(ra,rb)*.45))+1)
        for i in range(n): 
            t=i/(n-1); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=ra+(rb-ra)*t,matrix=__import__('mathutils').Matrix.Translation(p.lerp(q,t)))
    me=D.meshes.new('f'); bm.to_mesh(me); bm.free(); o=obj('f',me); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; k=o.modifiers.new('s','SMOOTH'); k.iterations=it; k.factor=.6
    dg=bpy.context.evaluated_depsgraph_get(); me2=D.meshes.new_from_object(o.evaluated_get(dg)); D.objects.remove(o); return me2
def minihand(sx): 
    c=[((0,0,-.02),(0,0,.05),.105,.115)]
    for k in(-1,0,1): c.append(((k*.06,0,.08),(k*.115,-.035,.235-abs(k)*.03),.05,.045))
    c.append(((-sx*.05,-.02,.0),(-sx*.19,-.05,.1),.05,.044)); return fuse(c,.018)
def bighand(m,sx,curl,parent=None):
    """palm in XY plane, palm side = -Z, fingers toward +X*sx, wrist at origin"""
    c=[((.35*sx,-.3,0),(1.25*sx,-.42,0),.3,.27),((.35*sx,.0,.03),(1.3*sx,0,.03),.32,.3),((.35*sx,.3,0),(1.2*sx,.42,0),.3,.25),((-2.6*sx,0,.05),(.3*sx,0,.03),.42,.38)]
    for k,(y,L) in enumerate([(-.48,.95),(-.16,1.12),(.17,1.05),(.48,.8)]):
        p=V((1.25*sx,y,.02)); a=curl*.35
        for j in range(3):
            q=p+V((math.cos(a)*L*(.42-.05*j)*sx,y*.05,-math.sin(a)*L*(.42-.05*j))); c.append((p,q,.185-.018*j,.172-.018*j)); p=q; a+=curl*.75
    c+= [((.35*sx,-.4,-.05),(.8*sx,-.85,-.25),.24,.2),((.8*sx,-.85,-.25),(1.3*sx,-.95,-.42),.19,.16)]
    return obj('hand',fuse(c,.045,8),m,parent)
class Soap:
    """front faces -Y, z up. half size about 1 x .42 x .72"""
    def __init__(s,col='ff8fb4',iris='2f8f6b',size=(1,.42,.74),old=False,scale=1,lash=False,limb=True,blush=1):
        s.root=empty('soap'); s.root.scale=(scale,)*3; s.sq=empty('sq',s.root); s.size=V(size); s.old=old
        s.skin=mat('skin',col,.3,sss=.75,scale=.28,rad=(1,.45,.4),coat=.45,bump=(5,.18)); X,Y,Z=size
        s.lim=mat('limb',col,.32,sss=.45,scale=.07,rad=(1,.45,.4),coat=.4); lc=lin(col); s.lidm=mat('lidm',[x*k for x,k in zip(lc,(.93,.74,.78,1))] if not old else [x*.8 for x in lc[:3]]+[1],.38,coat=.3)
        nt=s.skin.node_tree; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='bl'; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=lc; mx.inputs[7].default_value=[lerp(a,b,.62) for a,b in zip(lc,lin('ff2f5e'))] if not old else [lerp(a,b,.4) for a,b in zip(lc,lin('e58a5a'))]; nt.links.new(at.outputs[0],mx.inputs[0]); nt.links.new(mx.outputs[2],nt.nodes['Principled BSDF'].inputs['Base Color'])
        n=5; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=128,v_segments=84,radius=1); 
        for v in bm.verts:
            d=v.co.normalized(); pw=3.6; k=(abs(d.x)**pw+abs(d.y)**2.6+abs(d.z)**pw)**(-1/pw); q=d*k; w=V((q.x*X,q.y*Y,q.z*Z))
            # nose bump + eye sockets + soft waist
            fr=max(0,-d.y); nz=math.exp(-((w.x/.13)**2+((w.z+.02)/.12)**2)); w.y-=.15*nz*(1 if fr>.3 else 0)
            for sx in (-1,1): w.y+=.09*math.exp(-(((w.x-sx*.33)/.24)**2+((w.z-.2)/.22)**2))*(1 if fr>.3 else 0)
            for sx in (-1,1): w.y-=.06*math.exp(-(((w.x-sx*.5)/.2)**2+((w.z+.12)/.16)**2))*(1 if fr>.3 else 0)
            v.co=w
        me=D.meshes.new('b'); bm.to_mesh(me); bm.free(); ca=me.color_attributes.new('bl','FLOAT_COLOR','POINT')
        for i,v in enumerate(me.vertices): w=v.co; q=0 if w.y>0 else sum(math.exp(-((w.x-q_*.63*X)**2/.026+(w.z+.13)**2/.014)) for q_ in(-1,1))+.35*math.exp(-(w.x**2/.012+(w.z+.03)**2/.01)); q=min(1,q*blush); ca.data[i].color=(q,q,q,1)
        s.body=obj('body',me,s.skin,s.sq)
        s.basis=np.array([v.co[:] for v in me.vertices],dtype=np.float32)
        ew=mat('ew','f7f4f0',.08,sss=.2,scale=.05,coat=1); dk=mat('pup','050304',.05,coat=1); ir=mat('iris',iris,.15,coat=1); s.dk=mat('brow','5b2033' if not old else 'e9e4dc',.6)
        hl=mat('hl','ffffff',.1,emit=3); s.eyes=[]; s.lids=[]; s.brows=[]
        for sx in (-1,1):
            g=empty('eg',s.sq,(sx*.33,-Y+.0,.2)); r=.205; g.rotation_euler=(0,0,sx*.1); e=empty('e',g); sphere('w',r,ew,e); ig=sphere('i',r*.60,ir,e,(0,-r*.72,0),(1,.52,1)); sphere('p',r*.35,dk,e,(0,-r*.94,0),(1,.36,1)); sphere('h',r*.12,hl,e,(-r*.2,-r*1.03,r*.24),(1,.35,1),16); sphere('h2',r*.06,hl,e,(r*.2,-r*1.03,-r*.18),(1,.35,1),16)
            s.eyes.append(e)
            def half(b,up):
                bmesh.ops.create_uvsphere(b,u_segments=48,v_segments=32,radius=r*1.12); bmesh.ops.delete(b,geom=[v for v in b.verts if (v.co.z<-.001 if up else v.co.z>.001)],context='VERTS')
            L=[]
            for up in (1,0):
                lo=obj('lid',bm_me(lambda b:half(b,up)),s.lidm,g); so=lo.modifiers.new('s','SOLIDIFY'); so.thickness=.018; so.offset=1; L.append(lo)
            s.lids.append(L); s.brows.append(curve('brow',[(0,0,0)]*3,.042,s.dk,s.sq,[.55,1.1,.5]))
            if lash:
                for k in range(4): q=-.75+k*.42; q=q if sx<0 else -q; d=V((math.sin(q)*.95,-.55,.62)).normalized(); obj_=curve('la',[d*r*1.1,d*r*1.32+V((0,-.02,.0)),d*r*1.5+V((math.sin(q)*.03,-.02,.045))],.013,dk,L[0],[1.3,1,.4])
        s.hole=obj('mouth',s.mouthmesh(),mat('mi','3a0610',.5),s.sq); s.lip=curve('lip',[(0,0,0)]*9,.026,mat('lip','c2456c' if not old else '9a8468',.35,sss=.4,scale=.05,coat=.5),s.sq); s.lip.data.splines[0].use_cyclic_u=True
        s.teeth=sphere('teeth',1,mat('tt','fbf7ee',.15,coat=1),s.sq); s.tong=sphere('tong',1,mat('to','f0607a',.3,sss=.5,scale=.05,coat=.5),s.sq)
        s.arms=[];s.legs=[]
        if limb:
            for sx in (-1,1):
                a=curve('arm',[(0,0,0)]*4,.075,s.lim,s.root,[1.15,1,.9,.95]); h=obj('hand',minihand(sx),s.lim,s.root); s.arms.append((a,h))
                l=curve('leg',[(0,0,0)]*3,.085,s.lim,s.root,[1.1,1,1]); ft=sphere('foot',.17,s.lim,s.root,scale=(.85,1.3,.55)); s.legs.append((l,ft))
        s.pose()
    def mouthmesh(s):
        me=D.meshes.new('mm'); N=24; me.from_pydata([(0,0,0)]*(N+1),[],[(N,(i+1)%N,i) for i in range(N)]); return me
    def pose(s,mouth=0,mood=.6,wide=0,look=(0,0),lid=.12,low=.05,blink=0,brow=0,sad=0,anger=0,tilt=0,hands=((.0,.0),(.0,.0)),hfwd=(0,0),sq=1,bend=0,lean=0,step=0,hipz=0,hrot=(0,0)):
        X,Y,Z=s.size; s.sq.scale=(1/math.sqrt(sq),1/math.sqrt(sq),sq); s.sq.rotation_euler=(lean,tilt,0)
        for i,sx in enumerate((-1,1)):
            s.eyes[i].rotation_euler=(-look[1]*.45*-1*-1,0,look[0]*.5) if 0 else (-look[1]*.45,0,look[0]*.5)
            up=lerp(-.95+lid*1.1,.42,blink); lo=lerp(.95-low*.9,-.15*-1,blink)
            s.lids[i][0].rotation_euler=(up,sx*(.22*sad-.3*anger),0); s.lids[i][1].rotation_euler=(-0+lo-.35,0,0)
            bz=.52+brow*.09; cx=sx*.34; inn=.1*sad-.1*anger; out=-.07*sad+.06*anger
            setcurve(s.brows[i],[(cx-sx*.16,-Y-.06,bz+inn),(cx,-Y-.085,bz+.05+inn*.35),(cx+sx*.18,-Y-.03,bz+out-.02)])
        # mouth: closed loop. mood>0 smile
        o=max(0,min(1,mouth)); W=lerp(.2,.17,o)*(1+wide*.35); H=.015+.17*o; cz=-.33; N=24; pts=[]
        for k in range(N):
            a=k/N*2*pi; x=math.cos(a)*W; zz=math.sin(a)*H*(.55 if math.sin(a)>0 else 1.0); zz+=mood*.09*((x/W)**2-.4); pts.append((x,-Y-.018-.02*(1-(x/W)**2),cz+zz))
        me=s.hole.data; c=[q for p in pts for q in p]+[0,-Y+.0,cz-.03*mood]; me.vertices.foreach_set('co',c); me.update()
        L=[pts[int(k*N/9)] for k in range(9)]; setcurve(s.lip,[(p[0]*1.04,p[1]-.004,p[2]) for p in L])
        s.teeth.location=(0,-Y+.0,cz+H*.42-mood*.03); s.teeth.scale=(W*.72,.028,max(.001,H*.2)); s.tong.location=(0,-Y+.0,cz-H*.62-mood*.03); s.tong.scale=(W*.6,.03,max(.001,H*.38)); s.teeth.hide_render=o<.18; s.tong.hide_render=o<.12
        if s.arms:
            for i,sx in enumerate((-1,1)):
                hx,hz=hands[i]; sh=V((sx*X*.93,-.05,-.12)); hd=V((sx*(X+.28+hx),-.14-hfwd[i],-.5+hz)); mid=(sh+hd)/2+V((sx*.1,.05,-.08)); a,h=s.arms[i]; setcurve(a,[sh-V((sx*.1,0,0)),sh.lerp(mid,.55)+V((sx*.04,0,0)),mid,hd]); h.location=hd; d=(hd-mid).normalized(); h.rotation_euler=(d.to_track_quat('Z','Y').to_euler()); 
                l,ft=s.legs[i]; st=max(0,math.sin(step+i*pi))*.16; hip=V((sx*.36,0,-Z*sq+.12)); fz=-Z-.36+st+hipz; setcurve(l,[hip,V((sx*.38,-.03,(hip.z+fz)/2)),V((sx*.38,0,fz+.05))]); ft.location=(sx*.38,-.09,fz)
