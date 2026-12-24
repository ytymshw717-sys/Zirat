// v133: list screens in landscape: backdrop marker, back button on screen and working, tap targets >= 40px high, nothing wider than the screen; portrait keeps the old layout.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;
await Promise.all([[844,390],[667,375],[390,844]].map(async([w,h])=>{const land=w>h,c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),pg=await c.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
await pg.addInitScript(()=>localStorage.setItem('heroes_arena_save',JSON.stringify({best:900,gold:900,owned:[0,1,2],lv:{},stars:{},tr:{0:40},xp:300,g1:1,lt1:1,ck:1,dm:60,ui:{s:[0],m:'survive',mp:0,d:1}})));
await pg.goto('file://'+path.resolve(__dirname,'..','index.html'));await pg.waitForTimeout(3500);
const go=a=>pg.evaluate(a=>{const o=document.getElementById('ov'),e=document.createElement('button');e.dataset.a=a;o.appendChild(e);e.click();},a);
await go('legal');await go('menu');await pg.waitForTimeout(500);
for(const a of ['shop','maps','heroes','skins:0','tr','board']){await go(a);await pg.waitForTimeout(700);
const r=await pg.evaluate(()=>{const o=document.getElementById('ov'),k=[...o.querySelectorAll('button.c[data-a="menu"]')].pop(),q=k&&k.getBoundingClientRect(),W=innerWidth,H=innerHeight;
return {pg:!!o.querySelector('.pg'),jr:!!o.querySelector('.jrS'),back:!!q&&q.top>=0&&q.bottom<=H&&q.left>=0&&q.right<=W,hit:!!q&&k.contains(document.elementFromPoint((q.left+q.right)/2,(q.top+q.bottom)/2)),wide:o.scrollWidth>W+1,small:[...o.querySelectorAll('.trR .c,.pgG .c:last-child,[data-a^=sbuy],[data-a^=seq]')].filter(e=>e.getBoundingClientRect().height<40).length};});
let ok=(r.pg===land||(land&&a==='board'&&r.jr))&&!r.wide&&!errs.length&&(!land||(r.back&&r.hit&&!r.small));
if(land&&ok){await pg.evaluate(()=>[...document.querySelectorAll('#ov button.c[data-a="menu"]')].pop().click());await pg.waitForTimeout(400);if(!await pg.evaluate(()=>document.getElementById('ov').classList.contains('mainM')||!document.querySelector('#ov .pg'))){ok=false;r.noBack=1;}}
if(!ok)bad++;console.log(ok?'PASS':'FAIL',w+'x'+h,a,ok?'':JSON.stringify(r)+errs.join());}
await pg.setViewportSize({width:w,height:h});await c.close();}));await b.close();process.exit(bad?1:0);})();
