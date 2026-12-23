"""python blender/scenes.py stills 1.2,4 outdir 360 8 [w]   |   python blender/scenes.py run 0 99999
   Each shot builds its set once and returns up(t,T): t = seconds in the shot, T = seconds in the film. Everything is a function of time."""
from base import *
CUT=[0,S[1]-.14,S[2]-.22,S[3]-.32,S[4]-.12,S[5]-.14,E[6]+.18]
def sMock():
    kitchen(0); L=lemon(); B=berry(); P=peach(); c=camera(50,2.0)
    def up(t,T):
        k=eo(rg(t,-.25,.55)); la=sm(t,E[0]-.55,E[0]-.3); pt=sm(t,S[0]+.25,S[0]+.5); y=talk(T,BERRY)
        put(B,lerp(2.3,.84,k),-.55,.1*abs(math.sin(t*10))*(t<.55)+.06*abs(math.sin(t*17))*la,.98,-.5); B.pose(mouth=max(y,.55*la*(.6+.4*math.sin(t*17))),mood=lerp(.45,.9,la),anger=.55*(1-la),brow=.35,lid=.26,look=(-.7,.02),blink=max(blink(t,1.2),.75*la),step=t*11 if t<.55 else 0,hands=((lerp(-.1,.22,pt),lerp(.1,.55,pt)+.06*math.sin(t*9)),(-.18,.34)),hfwd=(.45,.1),tilt=-.06+.05*math.sin(t*4.2)+.05*math.sin(t*17)*la,lean=-.04*la)
        d=sm(t,S[0]+.7,S[0]+1.3); put(L,-1.0,-.15,0,.92,.42); L.pose(mood=lerp(.1,-.7,d),sad=lerp(.4,1,d),brow=lerp(.6,.15,d),lid=lerp(.02,.34,d),look=(lerp(.7,.1,d),lerp(.05,-.4,d)),blink=blink(t,.5),hands=((-.12,0),(-.2,lerp(.2,.02,d))),hfwd=(.15,.25),lean=.06*d,sq=1-.03*d,tilt=.02*math.sin(t*1.8))
        put(P,-.1,2.1,0,.85,.05); P.pose(mouth=.25*d,mood=-.2,sad=.4,brow=.9*d+.1,lid=lerp(.12,-.05,d),look=(lerp(-.2,.4,d),0),blink=blink(t,2),hands=((-.2,.3*d),(-.2,.3*d)),hfwd=(.3,.3))
        z=sm(t,0,CUT[1]); aim(c,V((lerp(-.5,.3,z),lerp(-10.8,-9.7,z),1.95))+drift(t),(-.02,0,1.2),(.1,-.9,1.4))
    return up
def sLonely():
    kitchen(0); L=lemon(); B=berry(); c=camera(62,1.5); tr=mat('tear','8fd0ff',.03,coat=1,emit=.25,alpha=.6); te=sphere('te',.055,tr,L.sq,seg=24)
    def up(t,T):
        w=S[1]-CUT[1]; h=sm(t,E[1]-CUT[1]-.95,E[1]-CUT[1]-.5); put(L,0,-.4,0,1,.12); L.pose(mouth=talk(T,LIMI)*.9,mood=-.65+.25*h,sad=1,brow=.2+.35*h,lid=lerp(.36,.2,h),look=(lerp(-.35,.3,h),lerp(-.42,.12,h)),blink=blink(t,1.5),hands=((-.42,.2),(-.42,.2+.03*math.sin(t*6))),hfwd=(.38,.38),lean=.06*(1-h),tilt=.05*math.sin(t*1.6),sq=1+.012*math.sin(t*2.6))
        put(B,2.3,2.2,0,.95,-.7); B.pose(mood=.7,anger=.4,look=(-.6,0),lid=.25,hands=((-.3,.3),(-.3,.3)),hfwd=(.3,.3),tilt=.05*math.sin(t*5))
        q=rg(t,w+.35,w+1.75); x=.37; z=lerp(.02,-.62,q*q); te.location=(x,-L.sy(x*1.1,z)-.06,z); v=smooth(q*6); te.scale=(v,v*.6,v*1.35); te.hide_render=q<=0 or q>=1
        z=sm(t,0,3); aim(c,V((lerp(.6,.15,z),lerp(-7.7,-6.4,z),1.8))+drift(t,.7),(0,0,1.12),(0,-1.05,1.5))
    return up
def sDefend():
    kitchen(0); P=peach(); L=lemon(); B=berry(); c=camera(54,1.7)
    def up(t,T):
        w=S[2]-CUT[2]; j=rg(t,0,.32); hp=.8*math.sin(pi*j); ld=wob(t,.32,15,5); st=sm(t,w+.75,w+.95); arms=sm(t,.3,.55)
        put(P,lerp(-1.9,.05,smooth(j)),-.75,hp,1,lerp(.3,.28,j)); P.pose(mouth=talk(T,PEACH),mood=lerp(-.35,.15,st),anger=.8-.25*st,brow=.25+.5*st,lid=lerp(.22,.1,st),look=(.55,.05),blink=blink(t,1.9),hands=((lerp(0,-.05,arms),lerp(0,.12,arms)),(lerp(0,.12,st),lerp(.15,.8,st)+.07*math.sin(t*9)*st)),hfwd=(.1,.35),sq=1-.13*ld*(t>.32)+.08*(0<j<1),tilt=.05*math.sin(t*3.2),lean=-.02)
        put(L,-1.25,.75,0,.9,.4); L.pose(mood=lerp(-.4,.5,st),sad=1-.6*st,brow=.8,lid=.02,look=(.4,.1),mouth=.15+.1*st,blink=blink(t,.8),hands=((-.25,.25),(-.25,.3)),hfwd=(.3,.3))
        put(B,lerp(1.25,1.55,eo(rg(t,.3,.6))),.55,0,.92,-.55); B.pose(mouth=.35*pk(t-.5,.3)+.12,mood=-.25,brow=1,lid=lerp(.1,-.12,sm(t,.2,.4)),look=(-.6,.05),blink=blink(t,1.1)*(t>.8),hands=((-.2,.5),(-.15,.5)),hfwd=(.45,.3),lean=-.13*sm(t,.25,.45),tilt=.04*math.sin(t*2.5))
        z=sm(t,.1,2.8); aim(c,V((lerp(-.5,.35,z),lerp(-10.2,-9.0,z),1.9))+drift(t,1.4)+V((0,0,.05*ld*(t>.32))),(.05,0,1.2),(.05,-1.1,1.4))
    return up
def sSip():
    garden(); B=berry(); L=lemon(); P=peach(); G,lq=glass(); c=camera(50,2.2); q=E[3]+.12
    def up(t,T):
        w=S[3]-CUT[3]; g=sm(T,q-.2,q+.05); d=rg(T,q+.05,q+.8); sr=sm(T,q+.82,q+.92); sip=g*(1-sr)
        put(B,.5,-.75,.0,.98,-.34); jt=sr*math.sin(t*41)*.03; B.pose(mouth=max(talk(T,BERRY),.16*sip,.12*sr),mood=lerp(-.1,-1,sr),wide=lerp(-.35*sip,.5,sr),anger=lerp(.25,.7,sr),brow=lerp(.5,-.1,sr),lid=lerp(.3,.35,sr),look=(-.45,lerp(.05,-.5,g)),blink=max(blink(t,1.7)*(1-sr),.82*sr),hands=((-.42,.3),(lerp(-.05,-.3,sr),lerp(.1,.75,sr))),hfwd=(.55,.2),lean=.06*sip,sq=1+.05*math.sin(d*pi*6)*sip-.12*sr,tilt=lerp(-.03,.1,sr)+jt)
        G.location=(-.38+.02*math.sin(t*2),-1.62,lerp(.42,.56,sip)); G.rotation_euler=(-.08*sip,.12-.05*sip,.0); G.scale=(.72,)*3; lq.scale=(1,1,lerp(1,.35,smooth(d)))
        put(L,-1.35,.35,0,.88,.35); L.pose(mood=lerp(.0,-.2,sr),sad=.7,brow=.9,lid=0,mouth=.12+.25*sr,look=(.6,0),blink=blink(t,.9),hands=((-.3,.42),(-.3,.42)),hfwd=(.35,.35),tilt=.03*math.sin(t*5))
        put(P,1.75,1.15,0,.85,-.35); P.pose(mood=.5,brow=.6,lid=.12,mouth=.1,look=(-.5,0),blink=blink(t,2.2),hands=((-.2,.3),(-.1,.1)),hfwd=(.3,.1),tilt=.04*math.sin(t*2.6))
        a=sm(t,0,.9); z=sm(T,q-.4,q+1.2); aim(c,V((lerp(-1.6,.0,a),lerp(-12.4,-11.2,a)+2.4*z,lerp(2.7,2.1,a)))+drift(t),(lerp(0,.18,z),0,lerp(1.75,1.35,z)),(.3,-1.2,1.4))
    return up
def sWow():
    garden(); B=berry(); c=camera(60,1.6); ST=stars(12); P=[(-1.2,2.2),(1.25,2.35),(-1.3,1.15),(1.3,1.25),(-.6,2.75),(.65,2.7),(-1.4,1.7),(1.4,1.8),(0,2.9),(-1.0,.6),(1.1,.6),(.3,2.55)]
    def up(t,T):
        w=S[4]-CUT[4]; b=sm(t,.02,.18); sp=sm(T,E[4]-1.0,E[4]-.35); h=abs(math.sin(t*7))*.2*b
        put(B,0,-.4,h,1,lerp(.12,0,b)+.16*math.sin(t*2.6)); B.pose(mouth=max(talk(T,BERRY),.35*(T>E[4]-.05)),mood=1,brow=1.15,lid=-.1,wide=.15,look=(.12*math.sin(t*3),.12),blink=blink(t,2.4)*(t>.6),hands=((.06,1.05+.14*math.sin(t*12)),(.06,1.05+.14*math.sin(t*12+1.2))),hfwd=(.15,.15),sq=1+.09*math.sin(t*14+.5)*b,tilt=.09*math.sin(t*4.4))
        for i,(o,(x,z)) in enumerate(zip(ST,P)): k=pk((t*1.35+i*.31)%1.5-.4,.2); o.location=(x*1.05,-.9,z); o.scale=(k*1.25+.001,)*3; o.rotation_euler=(0,t*1.4+i,0)
        z=eo(rg(t,0,.35)); z2=sm(t,.3,2.6); aim(c,V((lerp(.5,-.4,z2),lerp(-10,-8.2,z)-.3*z2,1.85))+drift(t,1.6),(0,0,1.42),(0,-.8,1.5),.03*math.sin(t*2.2))
    return up
def sSorry():
    garden(); B=berry(); L=lemon(); P=peach(); c=camera(54,1.8)
    def up(t,T):
        a=sm(T,S[5]+.45,S[5]+.8); y=sm(T,S[6]-.08,S[6]+.12); ds=sm(T,W[6][2][1]-.1,W[6][2][1]+.25); sh=sm(T,W[6][3][1]+.1,W[6][3][1]+.35); u=lambda x:x
        put(B,.88,-.45,0,.95,-.42); B.pose(mouth=max(talk(T,BERRY),.3*sh),mood=lerp(lerp(-.45,.75,sm(T,E[5]-.6,E[5]-.2)),-.35,sh),sad=lerp(.95,.35,y),brow=lerp(.5,1.2,sh),lid=lerp(lerp(.26,.08,y),-.12,sh),look=(-.6,lerp(-.12,.06,y)),blink=blink(t,1.1),hands=((lerp(-.42,.12,sm(T,E[5]-.85,E[5]-.55)),lerp(.2,.42,sm(T,E[5]-.85,E[5]-.55))),(-.4,.2)),hfwd=(.5,.42),lean=lerp(.07,-.05,max(y*.5,sh)),tilt=.04*math.sin(t*2.2))
        put(L,-.86,-.45,.13*pk(T-S[6]-.12,.13),.95,lerp(.42,.34,ds)); L.pose(mouth=talk(T,LIMI),mood=lerp(-.1,1,y),sad=.6*(1-y),brow=lerp(.6,.9,y)-.35*ds,anger=.0+.35*ds,lid=lerp(.06,.26,ds),look=(lerp(.6,.55,ds),.05),blink=blink(t,1.9),hands=((lerp(-.1,-.15,ds),lerp(.05,.32,ds)),(lerp(-.15,.12,y),lerp(.15,.42,y)+.45*ds+.07*math.sin(t*10)*ds)),hfwd=(.15,.5),tilt=.05*math.sin(t*2.7),sq=1+.06*pk(T-S[6]-.05,.12))
        put(P,.05,1.35,0,.85,0); P.pose(mood=.8,brow=.6,look=(.15*math.sin(t),0),blink=blink(t,.4),mouth=.18*y+.2*sh,hands=((-.32,.42),(-.32,.42)),hfwd=(.35,.35),tilt=.05*math.sin(t*2.4))
        z=sm(t,.2,5.5); aim(c,V((lerp(.8,-.6,z),lerp(-11.2,-9.9,z),2.0))+drift(t),(0,0,1.38),(0,-1.0,1.45))
    return up
def sDishes():
    kitchen(1); B=berry(); L=lemon(); P=peach(); c=camera(50,2.0); pm=mat('plate','ffffff',.12,coat=1); pr=[(0,.03),(.38,.03),(.62,.1),(.64,.13),(.38,.075),(0,.07)]; R=random.Random(5)
    for k in range(9): o=lathe(pr,pm,None,(1.55+.04*math.sin(k*2),-.2,.02+k*.085)); o.rotation_euler=(.02*math.sin(k),.03*math.cos(k*3),k)
    held=lathe(pr,pm,None); sp=box('sponge',(.42,.2,.28),mat('sponge','ffd23a',.9,bump=(30,1)),bev=.05); bm=bubmat(); foam=mat('foam','ffffff',.5,sss=.6,scale=.05); bb=sphere('b',1,bm,seg=24); bb.hide_render=True; BU=[(obj('b',bb.data),R.random(),R.random(),R.random(),.05+.13*R.random()**2) for i in range(34)]; [sphere('fo',.09+.13*R.random(),foam,loc=((R.random()-.5)*1.7,-1.15+R.random()*.35,.05),seg=16) for i in range(26)]
    F=[sphere('ff',.05+.06*R.random(),foam,B.sq,(x,-B.sy(x,z)-.02,z),seg=16) for x,z in((-.62,.52),(-.55,.6),(-.68,.42),(.6,.35))]
    def up(t,T):
        s=math.sin(t*12); put(B,.0,-.45,.03*abs(s),1,.0); B.pose(mouth=.22+.12*math.sin(t*5),mood=lerp(-.5,.7,sm(t,1.1,1.6)),sad=lerp(.8,.2,sm(t,1.1,1.6)),brow=.7,lid=.12,look=(lerp(0,0,1),lerp(-.4,.08,sm(t,1.0,1.4))),blink=blink(t,1.4),hands=((-.5,.28),(-.58+.06*s,.36+.05*math.cos(t*12))),hfwd=(.72,.86),tilt=.05*math.sin(t*6),sq=1+.02*s)
        held.location=(-.1,-1.55,.86); held.rotation_euler=(1.35,.08*s,.1); held.scale=(.8,)*3; sp.location=(.18+.2*s,-1.72,.92+.12*math.cos(t*12)); sp.rotation_euler=(.3,.3*s,0)
        k=lambda p:abs(math.sin(t*5.6+p)); put(L,-1.12,.75,.12*k(0),.88,.3); L.pose(mouth=.4+.25*math.sin(t*13),mood=1,brow=.7,lid=.15,blink=max(blink(t,.6),.6*sm(t,.2,.5)*(1-sm(t,1.3,1.6))),look=(.4,-.05),hands=((.02,.95+.1*math.sin(t*9)),(-.3,.35)),hfwd=(.1,.3),tilt=.07*math.sin(t*5))
        put(P,1.12,.95,.12*k(1.3),.86,-.3); P.pose(mouth=.35+.25*math.sin(t*12+1),mood=1,brow=.7,lid=.12,blink=blink(t,1.9),look=(-.35,-.05),hands=((-.3,.35),(.02,.95+.1*math.sin(t*9+1))),hfwd=(.3,.1),tilt=.07*math.sin(t*5+1.5))
        for o,a,b,d,r in BU: v=(t*.42+a)%1; o.location=((b-.5)*3.2+.15*math.sin(t*2+a*9),-1.5+d*1.6,.3+v*3.6); q=r*min(1,v*6)*(v<.96); o.scale=(q+.0001,)*3
        z=sm(t,0,3.2); aim(c,V((lerp(.5,-.3,z),lerp(-10.2,-11.2,z),2.15))+drift(t),(0,0,lerp(1.25,1.55,z)),(0,-1.1,1.4))
    return up
SHOTS=[sMock,sLonely,sDefend,sSip,sWow,sSorry,sDishes]
def run(frames,out,w,h,spp,b=4):
    cur=-1; os.makedirs(out,exist_ok=True)
    for n in frames:
        p=f'{out}/{n:05d}.png'
        if os.path.exists(p): continue
        T=n/FPS; i=max(k for k,c in enumerate(CUT) if T>=c-1e-6)
        if i!=cur:
            reset(); setup(w,h,spp,.08); s=bpy.context.scene; c=s.cycles; c.max_bounces=b+1; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=5; c.transparent_max_bounces=8; c.use_light_tree=False; s.render.image_settings.compression=15; up=SHOTS[i](); cur=i
        up(T-CUT[i],T); t0=time.time(); render(p+'.tmp.png'); os.rename(p+'.tmp.png',p); print('F',n,'shot',i,round(time.time()-t0,2),flush=True)
if __name__=='__main__':
    a=sys.argv; N=round(DUR*FPS)
    if a[1]=='stills': run([round(float(x)*FPS) for x in a[2].split(',')],a[3],int(a[4]),int(a[4])*16//9,int(a[5]))
    else: run(range(int(a[2]),min(N,int(a[3]))),'frames',648,1152,10)
