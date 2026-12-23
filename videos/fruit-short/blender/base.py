import json,sys,os,time,random,math
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE); os.chdir(ROOT); sys.path.insert(0,HERE)
from fruit import *
J=json.load(open('audio/film.json')); S,E,W,DUR,ENV=J['S'],J['E'],J['W'],J['DUR'],J['env']; FPS=24; LIMI,BERRY,PEACH=0,1,2
rg=lambda t,a,b:max(0,min(1,(t-a)/(b-a))); sm=lambda t,a,b:smooth(rg(t,a,b)); eo=lambda t:1-(1-max(0,min(1,t)))**3
wob=lambda t,t0,f=13,d=4:0 if t<t0 else math.exp(-(t-t0)*d)*math.cos((t-t0)*f)
pk=lambda x,w:math.exp(-(x/w)**2)
def talk(T,w): x=min(len(ENV[w])-2,max(0,(T+.02)*50)); i=int(x); return max(0,min(1,1.1*lerp(ENV[w][i],ENV[w][i+1],x-i)))
def blink(t,s=0): p=(t+s)%2.7; return math.sin(p/.17*pi) if p<.17 else 0
drift=lambda t,a=1:V((math.sin(t*.9)*.03+math.sin(t*2.1)*.012,0,math.sin(t*1.2+1)*.025+math.sin(t*2.7)*.01))*a
def put(b,x,y,z=0,scale=1,rz=0): b.root.scale=(scale,)*3; b.root.location=(x,y,z+(b.size.z+.45)*scale); b.root.rotation_euler=(0,0,rz)
def lathe(pr,m,parent=None,loc=(0,0,0),steps=64):
    bm=bmesh.new(); vs=[bm.verts.new((x,0,z)) for x,z in pr]; es=[bm.edges.new((vs[i],vs[i+1])) for i in range(len(vs)-1)]; bmesh.ops.spin(bm,geom=vs+es,cent=(0,0,0),axis=(0,0,1),angle=2*pi,steps=steps); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=D.meshes.new('l'); bm.to_mesh(me); bm.free(); return obj('lathe',me,m,parent,loc)
def woodmat(name,a,b,sc=(.35,3.2,3)):
    m=mat(name,a,.38,coat=.3,bump=(3,.15)); n=m.node_tree.nodes; l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=sc; ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=2.2; ns.inputs['Detail'].default_value=6; cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=lin(a); cr.color_ramp.elements[1].color=lin(b); cr.color_ramp.elements[0].position=.35; cr.color_ramp.elements[1].position=.68; l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],ns.inputs['Vector']); l.new(ns.outputs[0],cr.inputs[0]); l.new(cr.outputs[0],n['Principled BSDF'].inputs['Base Color']); return m
def heb(s,size,m,parent,loc,rot=(pi/2,0,0),ext=.01):
    c=D.curves.new('t','FONT'); c.body=s[::-1]; c.font=D.fonts.load(ROOT+'/assets/HeeboCap.ttf',check_existing=True); c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ext; c.bevel_depth=ext*.4; c.materials.append(m); return obj('t',c,None,parent,loc,rot)
class Berry(Fruit):
    """strawberry: wide shoulders, narrow tip, seeds and a leafy crown"""
    K=staticmethod(lambda z:.56+.44*smooth((z/.98+1.0)/1.25))
    def sy(s,x,z): k=Berry.K(z); return k*Fruit.sy(s,x/k,z)
def berry():
    def sh(w,S): k=Berry.K(w.z); return V((w.x*k,w.y*k,w.z-.13*math.exp(-(math.hypot(w.x,w.y)/.3)**2)*(w.z>0)))
    f=Berry('e8202e','4f9f2f',(.98,.76,.98),pw=2.45,py=2.4,shape=sh,limbcol='d81c2a',lipcol='8e0f22',browcol='4a0c10',rough=.26,bumpk=(9,.12),blcol='ff6a7a')
    sd=mat('seed','f6cf62',.35,coat=.5); base=sphere('sd',1,sd,seg=12); base.hide_render=True; n=0
    for r in range(9):
        z=-.8+r*.19; c=max(7,int(22*Berry.K(z)*math.sqrt(max(.05,1-(z/1.0)**2))))
        for i in range(c):
            a=2*pi*(i+.5*(r%2))/c; k=Berry.K(z); X=.98*k*math.sqrt(max(0,1-(abs(z)/.98)**2.45)); x=X*math.sin(a); 
            if math.cos(a)>0 and (abs(abs(x)-.33)<.3 and abs(z-.24)<.36 or abs(x)<.34 and abs(z+.36)<.24 or abs(x)<.16): continue
            y=-math.copysign(1,math.cos(a))*Fruit.sy(f,x/k,z)*k; o=obj('s',base.data,None,f.sq,(x,y*.995,z)); nv=V((x/.96,y/.58,z*.5+.25)).normalized(); o.rotation_euler=nv.to_track_quat('Y','Z').to_euler(); o.scale=(.022,.013,.036); n+=1
    gm=mat('bleaf','3f9f35',.42,sss=.12,scale=.05,coat=.25); f.leaves=[leaf(f.sq,(0,0,.86),(0,.12+.16*(i%2),i/8*2*pi+.2),gm,.66 if i%2 else .56,.2) for i in range(8)]; curve('stem',[(0,0,.84),(.02,0,1.05),(.1,0,1.2)],.05,mat('stem4','5c8f35',.6),f.sq,[1.3,1,1]); return f
def kitchen(mood=1):
    wd=woodmat('wood','8a5226','d79a5c'); box('top',(18,6,.5),wd,loc=(0,1.4,-.25),bev=.08); box('cab',(18,5.6,6),mat('cab','4f7f78',.5,coat=.2),loc=(0,1.5,-3.5)); wl=mat('wall','f0dfc4',.9)
    for a in [((5.2,.2,14),(-6.6,5.2,4)),((14,.2,14),(6.9,5.2,4)),((4.0,.2,3),(-2.0,5.2,0)),((4.0,.2,6),(-2.0,5.2,9.6))]: box('w',a[0],wl,loc=a[1],bev=0)
    wf=mat('wf','ffffff',.4,coat=.3)
    for a in [((.16,.3,5.2),(-4.0,5.1,4)),((.16,.3,5.2),(0,5.1,4)),((.12,.2,5.2),(-2,5.15,4)),((4.2,.45,.18),(-2,5.0,1.5)),((4.2,.3,.16),(-2,5.1,6.6)),((4.2,.2,.1),(-2,5.15,4.1))]: box('f',a[0],wf,loc=a[1])
    box('sky',(14,.1,14),mat('sky','bfe3ff' if mood else '6f86a8',1,emit=1.5 if mood else .9),loc=(-2,10,5),bev=0); gr=mat('tree','6fae4a' if mood else '3f5a50',.9,emit=.5 if mood else .15)
    for x,z,r_ in((-4.4,1.6,1.8),(-1.4,1.2,1.5),(.8,1.8,1.7)): sphere('tr',r_,gr,loc=(x,8.8,z),seg=24)
    cu=mat('cur','ff9f7a',.9,sss=.2,scale=.1)
    for x in(-4.3,.3):
        for k in range(5): cyl('cu',.17,5.4,cu,loc=(x+(k-2)*.2,4.85,4.1),bev=0,seg=20)
    sh=mat('shelf','8a5a34',.5); [box('sh',(5,.9,.16),sh,loc=(3.6,4.7,z)) for z in(3.6,5.6)]; R=random.Random(4)
    for z in(3.68,5.68):
        for i in range(5): h=.6+R.random()*.6; cyl('jar',.28+R.random()*.1,h,mat('j%d%d'%(i,z),['e8674f','f2c14e','5b9aa0','e9e2d0','7a9e5a','b86a9a'][R.randrange(6)],.25,coat=.8),loc=(1.8+i*.85,4.6,z+h/2),bev=.06)
    if mood: world((.95,.88,.8),.17); area((-5.5,-3.4,5.6),(0,0,1),2.2,980,(1,.80,.56)); area((5.5,-5,3.4),(0,0,1),4,150,(.8,.87,1)); area((-2,4.6,4.6),(0,0,1),3,420,(1,.88,.66))
    else: world((.5,.62,.9),.26); area((-5,-3.6,5),(0,0,1),2.6,640,(.74,.85,1)); area((5,-4.4,3),(0,0,1),2.4,300,(1,.74,.5)); area((-2,4.6,4.6),(0,0,1),3,320,(.6,.76,1))
def garden():
    """sunny garden with a lemonade stand"""
    sphere('hill',30,mat('grass','7fbf4a',.95,bump=(60,.5)),loc=(0,6,-30),seg=128); R=random.Random(2); gb=mat('blade','6fb23e',.8,sss=.2,scale=.03); bl=bm_me(lambda b:bmesh.ops.create_cone(b,cap_ends=False,segments=4,radius1=.02,radius2=.002,depth=.2))
    bl.materials.append(gb)
    for i in range(900): x=(R.random()-.5)*9; y=-2.6+R.random()*6; o=obj('g',bl,None,None,(x,y,.06-((x*x+(y-6)**2)/60)),((R.random()-.5)*.7,(R.random()-.5)*.7,R.random()*6)); o.scale=(1,1,.6+R.random()*.8)
    pl=woodmat('plank','b98a5a','e2bd8a',(3,.4,3)); [box('p',(1.02,4.4,.12),pl,loc=(-3.2+i*1.07,.1,-.05+.0*i),bev=.03) for i in range(7)]
    wh=mat('fence','ffffff',.6); [(box('f',(.42,.1,1.9),wh,loc=(-6+i*.62,6.2,.6),bev=.04)) for i in range(20)]; [box('r',(13,.08,.16),wh,loc=(0,6.3,z),bev=.02) for z in(.4,1.1)]
    for i in range(9): x=-7+i*1.75; sphere('bush',1.3+.5*R.random(),mat('bush%d'%i,('4f9a3a','62ad45','458c38')[i%3],.9,bump=(5,1)),loc=(x,8+R.random(),1.3+R.random()*.5),seg=32)
    fc=[mat('fl%d'%i,c,.6,sss=.3) for i,c in enumerate(('ff7ab0','ffffff','ffd23a'))]; [sphere('fl',.07+.03*R.random(),fc[i%3],loc=((R.random()-.5)*9,3.2+R.random()*2,.12+.2*R.random()),seg=12) for i in range(46)]
    sk=D.materials.new('sk'); sk.use_nodes=True; n=sk.node_tree.nodes; l=sk.node_tree.links; n.clear(); o=n.new('ShaderNodeOutputMaterial'); em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=1.25; cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=lin('e6f5ff'); cr.color_ramp.elements[1].color=lin('5fb4f2'); g=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Generated'],sp.inputs[0]); l.new(sp.outputs[2],cr.inputs[0]); l.new(cr.outputs[0],em.inputs[0]); l.new(em.outputs[0],o.inputs[0]); box('sky',(60,.1,26),sk,loc=(0,26,9),bev=0)
    cl=mat('cloud','ffffff',1,emit=.9); [sphere('c',r,cl,loc=(x,24,z),scale=(1.5,.4,.8),seg=24) for x,z,r in((-5,11,1.3),(-3.6,11.4,1.6),(-2,10.9,1.2),(5,13.5,1.2),(6.3,13.9,1.5),(7.6,13.4,1))]
    B=empty('stand',None,(0,2.6,0)); wd=woodmat('st','c98a4a','efbf7e'); box('ct',(5.2,1.3,.18),wd,B,(0,0,1.75),bev=.05); [box('pn',(.98,.12,1.65),wd,B,(-2+i*1.0,-.45,.85),bev=.03) for i in range(5)]
    for x in(-2.45,2.45): box('po',(.16,.16,5),wd,B,(x,-.4,2.5),bev=.03)
    ye,wt=mat('aw1','ffd52e',.7,sss=.1),mat('aw2','fffdf3',.7,sss=.1); 
    for i in range(10): x=-2.61+i*.58; m=ye if i%2 else wt; box('aw',(.58,1.9,.06),m,B,(x,-.55,4.85),(.38,0,0),bev=0); cyl('sc',.29,.05,m,B,(x,-1.44,4.44),(pi/2,0,0),bev=0,seg=32)
    box('sg',(3.5,.1,.86),mat('sign','fff6dc',.6),B,(0,-1.5,3.72),bev=.06); heb('לימונדה',.62,mat('sgt','e07a10',.5),B,(0,-1.57,3.7))
    ly=mat('lem','ffd21c',.35,coat=.4,sss=.2,scale=.1,bump=(20,.4)); [sphere('l',.24,ly,B,(x,-.1,z),(1.2,1,1),24,(0,R.random()*3,R.random()*3)) for x,z in((-1.9,2.08),(-1.4,2.08),(-1.65,2.46),(-2.2,2.4))]
    G=bubmat(.45,.02,'jug'); lq=mat('lq','ffdc3a',.12,coat=.6,sss=.3,scale=.1,emit=.35); J_=empty('jug',B,(1.6,-.1,1.84)); lathe([(0,.02),(.4,.02),(.42,.1),(.4,.9),(.44,1.05),(.4,1.05),(.36,.9),(.37,.1),(0,.08)],G,J_); lathe([(0,.1),(.35,.1),(.35,.75),(0,.75)],lq,J_)
    world((.75,.88,1),.55); area((-6,-5,8),(0,0,1),1.6,1500,(1,.86,.62)); area((5,-5,3),(0,0,1),4,170,(.85,.92,1)); area((3,5,7),(0,0,1.2),2.5,700,(1,.92,.7))
def glass():
    """tall glass of lemonade with a straw; returns (root, liquid)"""
    g=empty('glass'); lathe([(0,.0),(.3,.0),(.33,.04),(.4,1.15),(.375,1.16),(.31,.08),(0,.07)],bubmat(.45,.02,'gls'),g); lq=lathe([(0,.0),(.3,.0),(.365,1.0),(0,1.0)],mat('lemonade','ffd82e',.1,coat=.6,sss=.35,scale=.1,emit=.5),g,(0,0,.08)); curve('straw',[(.05,.05,.12),(-.02,-.02,1.1),(-.06,-.06,1.42),(-.2,-.2,1.5)],.035,mat('straw','ff4a6a',.35,coat=.5),g)
    s=cyl('slice',.24,.05,mat('sl','ffe25a',.4,sss=.3),g,(.36,0,1.12),(pi/2,0,0)); return g,lq
def stars(n,par=None,seed=3):
    sg=mat('star','fff2b0',.2,emit=7); o=[]
    for i in range(n): me=D.meshes.new('s'); me.from_pydata([(math.cos(k/8*2*pi)*(.17 if k%2==0 else .04),0,math.sin(k/8*2*pi)*(.17 if k%2==0 else .04)) for k in range(8)],[],[tuple(range(8))]); o.append(obj('st',me,sg,par,smooth=False))
    return o
def bubmat(a=.8,b=.08,name='bub'):
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); o=n.new('ShaderNodeOutputMaterial'); mx=n.new('ShaderNodeMixShader'); tr=n.new('ShaderNodeBsdfTransparent'); g=n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.03; lw=n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=.35; ma=n.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=a; ma.inputs[2].default_value=b; l.new(lw.outputs['Fresnel'],ma.inputs[0]); l.new(ma.outputs[0],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(g.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o.inputs[0]); return m
