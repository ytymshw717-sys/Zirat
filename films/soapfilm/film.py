import json,sys,os,time; from chars import *
J=json.load(open('audio/film.json')); SS,EE,WW,DUR,ENV=J['S'],J['E'],J['W'],J['DUR'],J['env']; FPS=24; HERE=os.path.dirname(os.path.abspath(__file__)); GEN={}
def rg(t,a,b): return max(0,min(1,(t-a)/(b-a)))
def eo(t): return 1-(1-max(0,min(1,t)))**3
def wob(t,t0,f=13,d=4): return 0 if t<t0 else math.exp(-(t-t0)*d)*math.cos((t-t0)*f)
def pk(x,w): return math.exp(-(x/w)**2)
def tk(T,w): x=min(len(ENV[w])-2,max(0,(T+.02)*50)); i=int(x); return max(0,min(1,1.1*lerp(ENV[w][i],ENV[w][i+1],x-i)))
def bl(t,s=0): p=(t+s)%2.9; return math.sin(p/.17*pi) if p<.17 else 0
def drift(t,a=1): return V((math.sin(t*.9)*.03+math.sin(t*2.1)*.012,0,math.sin(t*1.2+1)*.025+math.sin(t*2.7)*.01))*a
def bubmat():
    m=D.materials.get('bub')
    if m: return m
    m=D.materials.new('bub'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); o=n.new('ShaderNodeOutputMaterial'); mx=n.new('ShaderNodeMixShader'); tr=n.new('ShaderNodeBsdfTransparent'); g=n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.03; lw=n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=.35
    cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.6,.9,1,1); cr.color_ramp.elements[1].color=(1,.7,.95,1); e=cr.color_ramp.elements.new(.5); e.color=(1,1,.75,1); l.new(lw.outputs['Facing'],cr.inputs[0]); l.new(cr.outputs[0],g.inputs[0])
    ma=n.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=.8; ma.inputs[2].default_value=.06; l.new(lw.outputs['Fresnel'],ma.inputs[0]); l.new(ma.outputs[0],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(g.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o.inputs[0]); return m
def bubbles(n,seed,rmin,rmax):
    R=random.Random(seed); b=sphere('b0',1,bubmat(),seg=32); L=[]
    for i in range(n): o=obj('b',b.data,smooth=False) ; L.append((o,R.random(),R.random(),R.random(),rmin+(rmax-rmin)*R.random()**2))
    b.hide_render=True; return L
def text(s,size,m,parent,loc,rot=(pi/2,0,0),ext=.01):
    c=D.curves.new('t','FONT'); c.body=s[::-1]; c.font=D.fonts.load(HERE+'/cap.ttf',check_existing=True); c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; c.bevel_depth=ext*.4; c.materials.append(m); return obj('t',c,None,parent,loc,rot)
def bath(warm=1,night=0,dish=True,tap=True):
    cm=mat('counter','efe3d6',.16,coat=.6,bump=(3,.04)); box('c',(16,5,.5),cm,loc=(0,.7,-.25),bev=.08); box('cab',(16,4.6,6),mat('cab','b9835a',.45,coat=.2,bump=(2,.2)),loc=(0,.8,-3.5)); tm=[mat('ti%d'%i,h,.12,coat=.7) for i,h in enumerate(['5fb3b3','6cbdbb','57a9ab'])]; box('gr',(18,.1,12),mat('grout','efeae2',.9),loc=(0,3.25,4),bev=0)
    tmesh={}
    R=random.Random(3)
    for i in range(-9,10):
        for j in range(12):
            k=R.randrange(3)
            if k not in tmesh: q=box('t0',(.8,.12,.8),tm[k],bev=.035,seg=3); dg=bpy.context.evaluated_depsgraph_get(); me=D.meshes.new_from_object(q.evaluated_get(dg)); D.objects.remove(q); tmesh[k]=me
            obj('t',tmesh[k],None,None,(i*.84,3.18,.5+j*.84))
    ch=mat('chrome','e8eef2',.06,metal=1)
    if tap: curve('tap',[(3.0,2.2,0),(3.0,2.2,2.6),(2.5,1.8,3.6),(1.8,1.3,3.5),(1.6,1.1,2.9)],.2,ch); cyl('tb',.36,.18,ch,loc=(3,2.2,.09)); cyl('kn',.14,.7,ch,loc=(3.5,2.2,.8),rot=(0,pi/2,0))
    gl=mat('glass','e2f7ff',.02,trans=1,ior=1.2); cyl('cup',.55,1.5,gl,loc=(-3.2,2.1,.75),bev=.06)
    for k,(h,x,rx) in enumerate([('ff8a3c',-3.3,-.12),('8a63e8',-3.0,.16)]): g=empty('br',None,(x,2.1,.15)); g.rotation_euler=(0,rx,0); curve('b',[(0,0,0),(0,0,1.3),(0,.02,2.5)],.085,mat('br%d'%k,h,.25,coat=.6),g); box('bh',(.2,.22,.55),mat('bw%d'%k,'ffffff',.7),g,(0,-.175,2.4),bev=.05)
    gm=mat('leaf','4f9a4a',.45,sss=.15,scale=.05); pt=mat('pot','e58f63',.5); cyl('pot',.42,.75,pt,loc=(-1.9,2.5,.37),r2=.55,bev=.04); R=random.Random(5)
    for i in range(16): a=R.random()*2*pi; ln=.9+R.random()*.9; curve('lf',[(-1.9,2.5,.7),(-1.9+math.cos(a)*.3*ln,2.5+math.sin(a)*.2,.8+ln*.7),(-1.9+math.cos(a)*.75*ln,2.4+math.sin(a)*.35,.75+ln*.75)],.07,gm,None,[.5,1.3,.1])
    if dish: 
        dm=mat('dish','fdf6ec',.12,coat=1); prof=[(0,.1),(1.2,.1),(1.5,.16),(1.72,.34),(1.8,.36),(1.8,.3),(1.6,.08),(1.3,0),(0,0)]; bm=bmesh.new(); vs=[bm.verts.new((x,0,z)) for x,z in prof]; es=[bm.edges.new((vs[i],vs[i+1])) for i in range(len(vs)-1)]; bmesh.ops.spin(bm,geom=vs+es,cent=(0,0,0),axis=(0,0,1),angle=2*pi,steps=72,use_duplicate=False); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.001); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=D.meshes.new('d'); bm.to_mesh(me); bm.free(); obj('dish',me,dm,None,(0,0,0),scale=(1,.62,1))
    if night: world((.12,.2,.5),.35); k=area((-5,-2,6),(0,0,.8),2,420,(.5,.68,1)); f=area((5,-5,3),(0,0,1),4,40,(.4,.5,1)); r=area((3,2.6,4),(0,0,.8),1.2,70,(1,.7,.45))
    else: world((.75,.84,1),.2); k=area((-6,-3.4,5.4),(0,0,1),2.2,1650,(1,.76,.5)); f=area((5.5,-5,3.4),(0,0,1),4,190,(.68,.83,1)); r=area((3.4,2.7,5.5),(0,0,1),1.6,330,(1,.86,.7))
    return k,f,r
FL=.0
def put(s,x,y,z=0,scale=1,rz=0): s.root.scale=(scale,)*3; s.root.location=(x,y,z+(s.size.z+.45)*scale); s.root.rotation_euler=(0,0,rz)
def young(**k): return Soap('ff7fa9','2f9a6e',**k)
def grand(**k): return Soap('ead9a6','7a5226',(.86,.34,.58),old=True,**k)
def fresh(): return Soap('79d9c0','7b4fc9',lash=True)

def sBox():
    bath(dish=False,tap=False); s=young(); cb=mat('card','ffd9e4',.65); w=mat('cardw','ffffff',.7); X,Y,H=1.45,.72,1.5
    for a in [((2*X,.07,H),(0,-Y,H/2)),((2*X,.07,H),(0,Y,H/2)),((.07,2*Y,H),(-X,0,H/2)),((.07,2*Y,H),(X,0,H/2))]: box('cb',a[0],cb,loc=a[1],bev=.015)
    text('סבון',.95,mat('tx','e23b78',.35,coat=.6),None,(0,-Y-.045,H/2-.02),ext=.02); f2=empty('f2',None,(-X,0,H)); box('fl',(.05,2*Y-.1,.7),w,f2,(0,0,.35),bev=.015); f3=empty('f3',None,(X,0,H)); box('fl',(.05,2*Y-.1,.7),w,f3,(0,0,.35),bev=.015); f4=empty('f4',None,(0,Y,H)); box('fl',(2*X,.05,1.35),w,f4,(0,0,.67),bev=.015)
    for l,ft in s.legs: l.hide_render=ft.hide_render=True
    bb=bubbles(16,4,.05,.16); c=camera(50,1.6)
    def up(t,T):
        o=eo(rg(t,.12,.5)); f2.rotation_euler=(0,lerp(1.5,-1.9,eo(rg(t,.05,.4))),0); f3.rotation_euler=(0,lerp(-1.5,1.9,eo(rg(t,.05,.42))),0); f4.rotation_euler=(lerp(1.55,-.42,o)-.15*wob(t,.5,14,5)*(t>.5),0,0)
        j=eo(rg(t,.22,.6)); b=wob(t,.55,12,4); put(s,0,0,lerp(-1.4,.82,j)+.35*pk(t-.6,.16),1); q=1+.16*pk(t-.5,.12)-.12*b*(t>.55); w=t<WW[0][3]-SS[0]+.55; up2=rg(t,.5,.75)
        s.pose(mouth=max(tk(T,0),.5*(t<.5)),mood=.9,look=(.25*math.sin(t*1.6),.1),blink=bl(t,1.7),brow=.8,sq=q,tilt=.06*math.sin(t*2.6),hands=((.02,.25),(.05,lerp(.2,1.15,up2)+.1*math.sin(t*10)*up2)),hfwd=(.3,.15))
        for o,a,b_,d,r in bb: k=(t-.35)*(.5+d*.5); o.hide_render=k<0; o.location=((a-.5)*5*(.4+.6*eo(k)),(b_-.6)*2.5,1.6+k*2.6+math.sin(t*2+a*9)*.1); o.scale=(r,)*3
        z=smooth(rg(t,0,3.4)); aim(c,V((lerp(-.9,.25,z),lerp(-9.6,-8.3,z),2.7))+drift(t),(0,0,1.85),(0,-.4,2)); 
    return up
def sProud():
    bath(dish=False); s=young(); put(s,0,-.2); s_=[]; sm=mat('star','fff6c8',.2,emit=6)
    for i in range(7):
        me=bm_me(lambda b:None); n=8; pts=[]; 
        for k in range(8): a=k/8*2*pi; r=.17 if k%2==0 else .04; pts.append((math.cos(a)*r,0,math.sin(a)*r))
        me.from_pydata(pts,[],[tuple(range(8))]); s_.append(obj('st',me,sm,smooth=False))
    P=[(-1.25,1.9,.0),(1.2,2.15,.35),(-1.0,.95,.7),(1.35,1.2,1.1),(-.6,2.3,1.5),(.75,.7,1.8),(1.0,2.35,2.2)]; c=camera(60,1.8); w=[x-SS[0]-CUT0 for x in WW[0][5:]]
    def up(t,T):
        pose=smooth(rg(t,w[2]-.25,w[2]+.05)); s.root.rotation_euler=(0,0,lerp(-.35,.3,smooth(rg(t,0,1.6)))-.3*pose); s.pose(mouth=tk(T,0),mood=1,look=(-.3*(t<w[2]),.05),blink=bl(t,2.3),brow=.7*pose+.2,lid=lerp(.4,.12,pose),tilt=.07*math.sin(t*2.3),hands=((-.22+.0*pose,lerp(.12,1.1,pose)),(-.22,lerp(.12,1.1,pose))),hfwd=(.1,.1),sq=1+.07*pk(t-w[2],.2))
        for o,(x,z,d) in zip(s_,P): k=max(pk(t-w[0]-d*.9,.22),0); o.location=(x,-.8,z); o.scale=(k+.001,)*3; o.rotation_euler=(0,t*1.2,0)
        z=smooth(rg(t,0,2.7)); aim(c,V((lerp(1.3,.2,z),lerp(-6.9,-6.0,z),lerp(1.0,1.5,z)))+drift(t),(0,0,1.0),(0,-.65,1.4))
    return up
def sGrand():
    bath(); s=young(limb=True); g=grand(); put(g,.55,.0,.1,1,-.28); put(s,-1.75,-1.75,0,1,-2.45); c=camera(62,1.7)
    def up(t,T):
        w=[x-SS[1] for x in WW[1]]; sg=smooth(rg(t,w[4],w[5])); g.pose(mouth=tk(T,1),mood=.45,look=(-.55,.12),blink=bl(t,1.2),lid=.36,sad=.55*sg+.15,brow=.3+.3*math.sin(t*1.3),tilt=.05*math.sin(t*1.5),hands=((.05,.35+.18*math.sin(t*2.6)),(-.05,.0)),hfwd=(.25,.05),lean=.04*math.sin(t*1.1)); s.pose(look=(0,0),tilt=.03*math.sin(t*2),hands=((0,0),(0,.05)),blink=bl(t))
        z=smooth(rg(t,0,5.4)); aim(c,V((lerp(-.7,-.35,z),lerp(-8.0,-6.6,z),lerp(2.1,1.75,z)))+drift(t),(lerp(.2,.45,z),0,.85),(.5,-.3,1.2))
    return up
def sShock():
    bath(); s=young(); put(s,0,-.3); c=camera(55,1.5)
    def up(t,T):
        k=eo(rg(t,.05,.3)); j=wob(t,.25,16,4); y=WW[2][1]-SS[2]; s.pose(mouth=max(tk(T,0),.25),mood=-.5,look=(.25+.03*math.sin(t*40),.05),lid=lerp(.12,-.12,k),low=0,brow=1.1*k,sad=.9*k,sq=1+.1*j,tilt=.03*math.sin(t*22)*(1-rg(t,0,1.5)),hands=((-.5*k,.42*k),(-.5*k,.42*k)),hfwd=(.42,.42))
        z=smooth(rg(t,0,.35))*.55+.45*smooth(rg(t,y-.15,y+.2)); aim(c,V((0,lerp(-7.6,-4.5,z),1.45))+drift(t,2),(0,0,lerp(1.0,1.12,z)),(0,-.6,1.4),.07*z)
    return up
def oilworld(col=(.10,.42,.5)):
    world(col,.75); bw=mat('deep','1a8a9a',.6); sphere('bg',14,mat('bgm','1d93a5',.9,emit=.35),loc=(0,0,0),scale=(1,1,1)); area((-4,-5,6),(0,0,0),3,900,(1,.88,.7)); area((5,-3,-2),(0,0,0),4,260,(.5,.9,1)); area((1,5,4),(0,0,0),3,700,(1,.75,.9))
def germ(col='7fce3a',iris='c23a7a'):
    g=Soap(col,iris,(.6,.5,.6),limb=False,blush=0); gm=g.skin
    for i in range(18): a=i*2.4; z=-.85+i/17*1.7; r=math.sqrt(1-z*z); d=V((math.cos(a)*r,math.sin(a)*r,z)); 
    for i in range(18):
        a=i*2.4; z=-.85+i/17*1.7; r=math.sqrt(1-z*z); d=V((math.cos(a)*r,math.sin(a)*r,z))
        if d.y<-.55: continue
        p=V((d.x*.6,d.y*.5,d.z*.6)); curve('sp',[p*.95,p+d*.12,p+d*.22],.05,gm,g.sq,[1.2,.8,1.1])
    return g
def mols(n,seed,R0,face=True):
    hm=mat('head','3b8cff',.15,sss=.2,scale=.1,coat=1); tm=mat('tail','ffd24a',.3,coat=.6); hd=sphere('h0',.17,hm,seg=32); L=[]; R=random.Random(seed); i=0
    ta=curve('t0',[(0,0,-.1),(.06,0,-.32),(-.05,0,-.54),(.03,0,-.78)],.052,tm,None,[1,1,.9,.7]); hd.hide_render=ta.hide_render=True
    for i in range(n):
        z=1-2*(i+.5)/n; a=i*2.39996; r=math.sqrt(1-z*z); d=V((math.cos(a)*r,math.sin(a)*r,z))
        if face and d.y<-.62: continue
        g=empty('m'); obj('h',hd.data,None,g,smooth=False); obj('t',ta.data,None,g,smooth=False); L.append((g,d,R.random(),V((R.random()-.5,R.random()-.8,R.random()-.5))))
    return L
def sMol():
    oilworld(); gr=empty('gr'); oil=sphere('oil',1.32,mat('oil','ffb52a',.1,sss=.8,scale=.5,rad=(1,.6,.15),coat=1),gr,(0,.25,0),(1.05,1,1)); g=germ(); g.root.parent=gr; g.root.location=(0,-.92,0); M=mols(84,3,1.4); bb=bubbles(26,8,.05,.2); c=camera(50,2.0); w=[x-SS[3] for x in WW[3]]
    # opening: one hero molecule with face-free label
    def up(t,T):
        gr.location=(0,0,.08*math.sin(t*1.4)); gr.rotation_euler=(0,.05*math.sin(t*1.1),.1*math.sin(t*.8)); sc=smooth(rg(t,w[8]-.2,w[8]+.4)); g.pose(mouth=.12+.45*sc,mood=lerp(.8,-.7,sc),look=(.7*math.sin(t*2.2),.2),blink=bl(t,1),anger=.9*(1-sc),sad=sc,brow=sc,tilt=.06*math.sin(t*4))
        for i,(m,d,r,q) in enumerate(M):
            st=lerp(w[3]-.1,w[11]-.2,r) ; k=smooth(rg(t,st,st+.75)); far=(d*4.2+V((q.x*2.5,q.y*1.5,q.z*3))+V((math.sin(t*.8+i),0,math.cos(t*.7+i))) *.25); near=V((d.x*2.0*1.05,.25+d.y*1.95,d.z*2.0)); m.location=gr.location+far.lerp(near,k)+d*.05*math.sin(t*5+i)*k
            q0=V((q.x,q.y*.4,q.z+.2)).normalized(); m.rotation_mode='QUATERNION'; a=q0.to_track_quat('Z','Y'); b=d.to_track_quat('Z','Y'); m.rotation_quaternion=a.slerp(b,k)
        for o,a,b_,d,r in bb: o.location=((a-.5)*7,(b_-.3)*5+.5,((d*8+t*.7)%8)-4); o.scale=(r,)*3
        z=smooth(rg(t,0,5.6)); aim(c,V((lerp(1.6,-.5,z),lerp(-8.2,-7.8,z),lerp(.6,.2,z)))+drift(t,2),(0,0,-.35),(0,-1.4,0))
    return up
def sFlush():
    oilworld((.12,.5,.62)); L=[]
    for k,(col,ir,x,z,sc,dl) in enumerate([('7fce3a','c23a7a',0,.3,1,0),('b06be0','2a9a5a',-1.25,2.35,.66,.12),('ff9a3c','2a6ad0',1.2,-1.75,.66,.22)]):
        gr=empty('gr'); sphere('oil',1.32,mat('oil','ffb52a',.1,sss=.8,scale=.5,rad=(1,.6,.15),coat=1) if k==0 else D.materials['oil'],gr,(0,.25,0)); g=germ(col,ir); g.root.parent=gr; g.root.location=(0,-.92,0); M=mols(64,3+k,1.4)
        for i,(m,d,r,q) in enumerate(M): m.parent=gr; m.location=(d.x*2.0,.25+d.y*1.95,d.z*2.0); m.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        L.append((gr,g,x,z,sc*.8,dl))
    bb=bubbles(90,18,.04,.26); c=camera(50,2.2); f=WW[4][3]-SS[4]
    def up(t,T):
        fl=max(0,t-f+.25); a=fl*fl*3.2
        for gr,g,x,z,sc,dl in L: v=max(0,fl-dl); s=v*v*1.45; gr.location=(x+s*1.1+.1*math.sin(t*3+x),0,z+.1*math.sin(t*2+x)-s*.55); gr.scale=(sc,)*3; gr.rotation_euler=(.12*math.sin(t*2+x),s*.55+.08*math.sin(t*3+z),.1*math.sin(t+x)); g.pose(mouth=.35+.6*smooth(rg(fl,0,.3)),mood=-.8,sad=1,brow=1,lid=-.05,look=(.6*math.sin(t*5+x),.1),tilt=.08*math.sin(t*17))
        for o,p,b_,d,r in bb: k=((p*12+t*1.2+a*3.2)%12)-6; o.location=(k,(b_-.5)*5,(d-.5)*9-k*.4+.2*math.sin(t*2+p*20)); o.scale=(r*(1+.6*min(1,fl)),r,r)
        aim(c,V((-.3+.15*math.sin(t),-10.2,.4))+drift(t,3+4*min(1,fl)),(0,0,0),(0,-1,0),.05*math.sin(t*2)*min(1,fl))
    return up
def sHands():
    k,f,r=bath(dish=False); s=young(limb=False); s.root.location=(0,-.3,2.0); s.root.scale=(.86,)*3; sk=mat('hskin','e79a6c',.42,sss=.6,scale=.35,rad=(1,.35,.2),coat=.15,bump=(9,.08)); A=bighand(sk,1,.55); B=bighand(sk,-1,.62); fm=mat('foam','ffffff',.45,emit=.18,sss=.6,scale=.2,rad=(1,1,1)); f0=sphere('f0',1,fm,seg=24); f0.hide_render=True; R=random.Random(9); F=[]
    for i in range(330):
        top=i%3; x=(R.random()-.5)*2.5; F.append((obj('f',f0.data if i%5 else bubmesh(),None,smooth=False),x,(R.random()-.62)*.95,R.random()*.36,.03+R.random()**3*.15,R.random(),top))
    bb=bubbles(22,5,.06,.26); wt=cyl('water',.17,6,mat('wtr','d8f4ff',.03,alpha=.42,coat=1),loc=(1.6,1.1,0),bev=0,seg=32); c=camera(55,1.8); w=[x-SS[5] for x in WW[5]]
    def up(t,T):
        rb=math.sin(t*9.5)*.3; s.root.location=(.05*math.sin(t*9.5+1),-.3,2.0+.04*math.sin(t*5)); s.root.rotation_euler=(0,.05*math.sin(t*4.7),.08*math.sin(t*2)); A.location=(-1.85-rb*.35,-.15,1.08); A.rotation_euler=(pi+.1,-.02,.12); B.location=(1.75+rb,-.05,2.95+.05*math.sin(t*9.5)); B.rotation_euler=(-.27,.06,-.1); s.pose(mouth=tk(T,0),mood=.9,blink=bl(t,1),brow=.5+.3*math.sin(t*3),look=(.35*math.sin(t*1.8),-.1),sq=1+.04*math.sin(t*9.5))
        g=smooth(rg(t,-.4,2.6))
        for o,x,y,h,r_,p,top in F: sz=r_*(.35+.65*smooth(rg(g,p*.6,p*.6+.4))); o.scale=(sz,)*3; o.location=(x+rb*(.5 if top else -.2)+s.root.location.x,-.35+y,(2.62+h if top else 1.36+h*.5)+.02*math.sin(t*8+p*20))
        for o,a,b_,d,r_ in bb: q=(t*.32+a)%1; o.location=((b_-.5)*4.6+.2*math.sin(t*1.6+a*9),-.9+d*2.2,1.5+q*4.6); o.scale=(r_*smooth(q*5),)*3
        z=smooth(rg(t,0,5)); aim(c,V((lerp(-.9,.6,z),lerp(-8.2,-7.4,z),lerp(2.9,2.3,z)))+drift(t,2),(0,0,1.75),(0,-.7,2))
    return up
def bubmesh():
    b=D.objects.get('b00') or sphere('b00',1,bubmat(),seg=24); b.hide_render=True; return b.data
def sShrink():
    k,f,r=bath(); s=young(); c=camera(58,1.7); w=[x-SS[6] for x in WW[6]]; bb=bubbles(18,6,.05,.15); a0,a1,a2=w[4],w[5],w[6]
    def up(t,T):
        sz=1; 
        for a,v in((a0,.22),(a1,.2),(a2,.2)): sz-=v*(smooth(rg(t,a,a+.28))+.12*wob(t,a+.25,14,5))
        ph=t*1.15; d=.5+.5*math.cos(ph*2*pi*.5*1.35); dd=smooth(d); k.data.energy=lerp(120,1500,dd); k.data.color=(lerp(.45,1,dd),lerp(.6,.72+.1*d,dd),lerp(1,.5,dd)); k.location=(-6+3*math.sin(ph*2.1),-3.2,lerp(3.5,6.5,dd)); f.data.energy=lerp(60,190,dd); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=lerp(.12,.32,dd)
        put(s,0,-.05,.1,sz*.98); h=sum(pk(t-a-.1,.16) for a in(a0,a1,a2)); s.pose(mouth=tk(T,0),mood=lerp(.4,-.5,rg(t,a0,a2)),sad=rg(t,.5,2),brow=.3+.6*h,look=(-.1,-.45*h),lid=.15,blink=bl(t,.8),hands=((-.05,.1+.6*h),(-.05,.1+.6*h)),hfwd=(.3,.3),sq=1-.14*h,tilt=.04*math.sin(t*3))
        for o,a,b_,d_,r_ in bb: q=(t*.5+a)%1; o.location=((b_-.5)*3.2,-.6+d_*1.4,.4+q*3); o.scale=(r_*smooth(q*4)*(1-q*.4)*(.3+h),)*3
        z=smooth(rg(t,0,4)); aim(c,V((lerp(.8,-.3,z),lerp(-7.9,-6.0,z),lerp(2.2,1.7,z)))+drift(t),(0,0,lerp(1.0,.55,z)),(0,-.4,.8))
    return up
SM=.36
def sSad():
    bath(night=1); s=young(); put(s,0,-.1,.1,SM,.1); c=camera(80,2.0); tr=mat('tear','cfefff',.02,trans=1,ior=1.33,coat=1); te=[sphere('tr',.05,tr,s.sq,seg=24) for i in range(2)]; bpy.context.scene.view_settings.exposure=.5
    def up(t,T):
        s.pose(mouth=tk(T,0)*.75,mood=-.8,sad=1,brow=.45,lid=.34,look=(-.15,-.35*smooth(rg(t,1.2,1.8))-.05),blink=bl(t,2.1),hands=((-.42,-.02),(-.42,-.02)),hfwd=(.32,.32),lean=.05+.05*smooth(rg(t,1,2)),sq=1-.05*smooth(rg(t,1.2,2.2))+.012*math.sin(t*3),tilt=.03*math.sin(t))
        for i,o in enumerate(te): q=rg(t,.55+i*1.0,1.75+i*1.0); x=(-1,1)[i]*.36; o.location=(x*(1+.12*q),-s.size.y-.075-.03*math.sin(q*3)+.04*q,lerp(.03,-.62,q*q)); v=smooth(q*6); o.scale=(v,v*.6,v*1.3); o.hide_render=q<=0 or q>=1
        z=smooth(rg(t,0,2.7)); aim(c,V((lerp(-.5,-.15,z),lerp(-5.3,-4.2,z),.95))+drift(t,.5),(0,0,lerp(.42,.44,z)),(0,-.3,.55))
    return up
def sNew():
    bath(); s=young(); n=fresh(); c=camera(58,1.8); w=[x-SS[8] for x in WW[8]]; bb=bubbles(16,14,.04,.14); jn=w[4]-.12
    def up(t,T):
        i=eo(rg(t,-.1,.5)); put(n,lerp(3.6,.72,i),.2,.1,1,-.22); b=wob(t,.45,11,4); j=smooth(rg(t,jn,jn+.5)); look=smooth(rg(t,.15,.4)); n.pose(mouth=tk(T,2),mood=1,blink=bl(t,1.1),brow=.7,look=(lerp(-.75,-.2,j),lerp(-.45,.6,j)),sq=1-.09*b-.1*pk(t-jn-.52,.12),tilt=.05*math.sin(t*2.2),hands=((.12,lerp(.0,.45,smooth(rg(t,w[2]-.2,w[2]+.2)))+.1*math.sin(t*7)*(1-j)),(0,.25)),hfwd=(.5,.1),step=t*13 if t<.5 else 0)
        a=V((-.95,-.35,.1+(.74+.45)*SM)); top=V((.45,.2,1.19+.74+.27*1)); p=a.lerp(top,j); p.z+=math.sin(j*pi)*1.0; s.root.scale=(SM,)*3; s.root.location=p; s.root.rotation_euler=(0,-.0+math.sin(j*pi)*.0,lerp(.5*look,-.1,j)+j*2*pi*0); h=.6*wob(t,jn+.5,13,4) if t>jn+.5 else 0
        s.pose(mouth=.35*look*(.5+.5*j)+.35*(j>.1),mood=lerp(-.6,1,smooth(rg(t,.3,.9))),sad=1-smooth(rg(t,.3,1.1)),brow=.8,look=(.6*look*(1-j),.55*look*(1-j)),blink=bl(t,.5),hands=((.05,lerp(.1,1.1,j)),(.05,lerp(.1,1.1,j))),sq=1-.25*h+.18*math.sin(j*pi))
        for o,a_,b_,d,r in bb: q=max(0,t-jn-.45)*(.7+d*.6); o.hide_render=q<=0; an=a_*2*pi; o.location=(.45+math.cos(an)*1.3*eo(q),.1+math.sin(an)*.8*eo(q),2.0+q*1.6*(.3+b_)); o.scale=(r,)*3
        z=smooth(rg(t,jn-.2,jn+.7)); aim(c,V((lerp(.05,.4,z),lerp(-9.7,-8.6,z),lerp(1.7,2.2,z)))+drift(t),(lerp(.17,.4,z),0,lerp(.95,1.45,z)),(.3,-.4,1.2))
    return up
def stuck(s,g=None):
    s.root.parent=GEN['n'].sq; s.root.scale=(SM,)*3; s.root.location=(-.3,-.03,.74+.24)
    if g: g.root.parent=GEN['n'].sq; g.root.scale=(SM*.95,)*3; g.root.location=(.52,-.03,.74+.17)
def sLife():
    bath(tap=True); n=fresh(); GEN['n']=n; s=young(); stuck(s); c=camera(58,1.7); w=[x-SS[9] for x in WW[9]]; bb=bubbles(26,24,.05,.2)
    def up(t,T):
        put(n,0,-.1,.1,1,.12*math.sin(t*1.2)); no=smooth(rg(t,w[4]-.15,w[4]+.1)); n.pose(mouth=.25*(1-no)+.1,mood=1,blink=bl(t,.7),brow=.5,look=(-.15,.75*(1-.6*no)),tilt=.05*math.sin(t*2.4),hands=((0,.3+.12*math.sin(t*4)),(0,.3-.12*math.sin(t*4))),sq=1+.02*math.sin(t*4.8)); s.pose(mouth=tk(T,0),mood=.9,blink=bl(t,1.6),brow=.8,anger=.35*no,look=(.1,-.1),hands=((.05,lerp(1.15,.5,no)+.1*math.sin(t*8)),(.05,lerp(1.15,1.05,no)+.1*math.sin(t*8+1)+.12*math.sin(t*16)*no)),tilt=.08*math.sin(t*3.2))
        for o,a,b_,d,r in bb: q=(t*.22+a)%1; o.location=((b_-.5)*5,.2+d*2.2,.2+q*4.8); o.scale=(r*smooth(q*5),)*3
        z=smooth(rg(t,w[4]-.3,w[4]+.4)); aim(c,V((lerp(.7,-.35,z)-.15*t*.2,lerp(-9.0,-6.4,z),lerp(1.9,2.4,z)))+drift(t),(lerp(0,-.12,z),0,lerp(1.4,1.95,z)),(-.2,-.4,lerp(1.5,2.2,z)))
    return up
def sGramps():
    bath(tap=True); n=fresh(); GEN['n']=n; s=young(); g=grand(); stuck(s,g); c=camera(60,1.7)
    def up(t,T):
        put(n,0,-.1,.1,1,-.08); k=eo(rg(t,.0,.3)); g.root.location.z=lerp(.3,.91,k)+.05*wob(t,.28,13,4); g.root.rotation_euler=(0,.05*math.sin(t*3),-.1); g.pose(mouth=tk(T,1),mood=.8,blink=bl(t,1.9),brow=.7,lid=.25,look=(-.45*(t>.7),0),hands=((0,.2),(.05,1.1+.15*math.sin(t*9))))
        s.root.rotation_euler=(0,0,.25*k); s.pose(mouth=.5*k,mood=.9,brow=1,look=(.75*k,0),hands=((.05,.9*k),(0,.5)),blink=bl(t,2),sq=1+.12*pk(t-.22,.12)); n.pose(mood=1,mouth=.2,look=(.3,.8),brow=.7,blink=bl(t,1.3),hands=((0,.25),(0,.25)),tilt=.03*math.sin(t*3)); aim(c,V((.3-.08*t,-6.2+.15*t,2.3))+drift(t),(.12,0,1.85),(.2,-.4,2.2))
    return up
def sLike():
    bath(tap=True); n=fresh(); GEN['n']=n; s=young(); g=grand(); stuck(s,g); w=[x-SS[11] for x in WW[11]]; c=camera(50,2.0); hp=[]
    for i in range(64): a=i/64*2*pi; hp.append((16*math.sin(a)**3/17,0,(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/17))
    hm=mat('heart','ff1a40',.15,coat=1); bm=bmesh.new(); f=bm.faces.new([bm.verts.new((q[0]*.8,-.13,q[2]*.8)) for q in hp]); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,.26,0),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); hme=D.meshes.new('h'); bm.to_mesh(hme); bm.free(); o=obj('o',hme); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.035; m=o.modifiers.new('s','SMOOTH'); m.iterations=14; m.factor=.7; cu=D.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); D.objects.remove(o); cu.materials.append(hm)
    H=empty('H'); h=obj('h',cu,None,H); P=empty('P'); obj('pill',fuse([((-.56,0,0),(.56,0,0),.34,.34)],.025,14),mat('pill','ff1a40',.18,coat=1),P,scale=(1,.45,1)); wt=mat('wt','ffffff',.3,emit=.6); T1=text('עקבו',.46,wt,P,(.17,-.175,-.01)); pl=[box('pl',(.26,.03,.07),wt,P,(-.6,-.175,0),bev=0),box('pl',(.07,.03,.26),wt,P,(-.6,-.175,0),bev=0)]
    sm=[obj('hs',cu) for i in range(16)]; R=random.Random(4); q_=[(R.random(),R.random(),R.random()) for i in sm]; bb=bubbles(34,31,.05,.24)
    def up(t,T):
        put(n,0,-.1,.1,1); par=smooth(rg(t,w[2]+.5,w[2]+.9)); hop=par*abs(math.sin(t*6.3))*.16; n.root.location.z+=hop; g1=pk(t-w[2]-.08,.16); g2=pk(t-w[3]-.1,.16); n.pose(mouth=.25+.35*par,mood=1,brow=.7,blink=bl(t,.6),look=(-.5*(w[1]-.2<t<w[2]+.4)+.5*(w[3]-.2<t<w[3]+.5),.35),hands=((.05,.45+.75*max(g1,par)),(.05,.45+.75*max(g2,par))),tilt=.06*math.sin(t*3.1),sq=1-.05*math.sin(t*12.6)*par)
        s.pose(mouth=tk(T,0),mood=1,brow=.8,blink=bl(t,1.2),look=(-.2,.1),hands=((.05,1.1+.1*math.sin(t*9)),(.0,.6+.5*par)),tilt=.08*math.sin(t*3.6)); g.pose(mouth=.35*par*(.6+.4*math.sin(t*9)),mood=.9,lid=.25,brow=.6,blink=bl(t,2.2),look=(-.1,.1),hands=((0,.5+.5*par),(.05,1.05+.1*math.sin(t*8+1))),tilt=.07*math.sin(t*3.3+1))
        a=eo(rg(t,w[1]-.15,w[1]+.15)); p=eo(rg(t,w[2]+.3,w[2]+.6)); H.location=(-.98,-.5,3.3+.05*math.sin(t*2.4)); H.scale=(.001+.72*a*(1+.3*wob(t,w[2]+.05,14,4)),)*3; H.rotation_euler=(0,.07*math.sin(t*2),.3*math.sin(t*1.7)); P.location=(.86,-.5,3.3+.05*math.sin(t*2.4+2)); P.scale=(.001+.86*p*(1+.22*wob(t,w[3]+.05,14,4)),)*3; P.rotation_euler=(0,.04*math.sin(t*2.1),.2*math.sin(t*1.6+1))
        for o,(x,y,z) in zip(sm,q_): v=t-w[2]-.05-x*.6; o.hide_render=v<=0; k=.16*smooth(v*5)*(1-smooth(rg(v,1.6,2.3))); o.scale=(k+.0001,)*3; o.location=(-.98+(y-.5)*3.2*eo(v),-.3+z*.8,3.4+v*1.1*(.6+z)); o.rotation_euler=(0,.4*math.sin(v*3+x*9),.6*math.sin(v*2.4+y*9))
        for o,x,y,z_,r in bb: v=((t*.25+x)%1); o.location=((y-.5)*5.4,-.4+z_*2.6,.1+v*5.6); o.scale=(r*smooth(v*5)*(.4+.6*par),)*3
        z=smooth(rg(t,0,1)); aim(c,V((.2*math.sin(t*.6),lerp(-9.0,-9.9,z),lerp(2.4,2.2,z)))+drift(t),(0,0,lerp(1.6,1.75,z)),(0,-.5,1.8))
    return up
CUT0=WW[0][5]-SS[0]-.1; M7=SS[7]-.2
SHOTS=[(0,sBox,SS[0]*0),(SS[0]+CUT0,sProud,None),(SS[1]-.08,sGrand,None),(SS[2]-.05,sShock,None),(SS[3]-.08,sMol,None),(SS[4]-.05,sFlush,None),(SS[5]-.2,sHands,None),(SS[6]-.25,sShrink,None),(SS[7]-.25,sSad,None),(SS[8]-.12,sNew,None),(SS[9]-.12,sLife,None),(SS[10]-.05,sGramps,None),(SS[11]-.1,sLike,None)]
BASE=[SS[0],SS[0]+CUT0]+SS[1:]
def idx(T): return max(i for i,s in enumerate(SHOTS) if T>=s[0]-1e-6)
def run(frames,out,w,h,spp,b=4):
    cur=-1; os.makedirs(out,exist_ok=True)
    for n in frames:
        p=f'{out}/{n:05d}.png'
        if os.path.exists(p): continue
        T=n/FPS; i=idx(T)
        if i!=cur:
            reset(); setup(w,h,spp,.08); s=bpy.context.scene; c=s.cycles; c.max_bounces=b; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=4; c.transparent_max_bounces=8; c.use_light_tree=False; s.render.image_settings.compression=15; up=SHOTS[i][1](); cur=i
        up(T-BASE[i],T); t0=time.time(); render(p+'.tmp.png'); os.rename(p+'.tmp.png',p); print('F',n,'shot',i,round(time.time()-t0,2),flush=True)
if __name__=='__main__':
    a=sys.argv; N=int(DUR*FPS)
    if a[1]=='stills': run([round(float(x)*FPS) for x in a[2].split(',')],a[3],int(a[4]),int(a[4])*16//9,int(a[5]))
    else: run(range(int(a[2]),min(N,int(a[3]))),'frames',540,960,10)
