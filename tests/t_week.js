// v134 weekly journey: 7 days one after another, one claim per day, rewards arrive, saved across reload, missing days loses nothing, hero prize on day 7, week 2 starts harder.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,x===undefined?'':JSON.stringify(x));};
const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),pg=await c.newPage();pg.on('pageerror',e=>ok('no js error',false,String(e)));
const url='file://'+path.resolve(__dirname,'..','index.html');await pg.addInitScript(()=>{if(!localStorage.getItem('heroes_arena_save'))localStorage.setItem('heroes_arena_save',JSON.stringify({best:0,gold:100,owned:[0,1,3,5],lv:{},stars:{},tr:{0:20},xp:0,dm:0,g1:1,lt1:1,ck:1,st:{k:70,w:1,g:4,c:0,s:0},ui:{s:[0],m:'survive',mp:0,d:1}}));});
const cl=a=>pg.evaluate(a=>{const e=document.querySelector('[data-a="'+a+'"]');e&&e.click();return !!e;},a),wk=()=>pg.evaluate(()=>__wk());
const boot=async()=>{await pg.goto(url+'?r='+Math.random());await pg.waitForTimeout(3300);await cl('legal');await cl('menu');await pg.waitForTimeout(400);};
await boot();let w=await wk();ok('old save: day 1, progress starts at 0',w.i===0&&w.prog===0&&w.p>=0,w);const prize=w.p;ok('menu card opens it',await cl('wk'));await pg.waitForTimeout(300);
const wide=await pg.evaluate(()=>[document.getElementById('ov').scrollWidth<=innerWidth+1,document.querySelectorAll('.wkC').length,document.querySelector('.wkB').getBoundingClientRect().bottom<=innerHeight]);ok('7 days shown, button on screen',wide[0]&&wide[1]===7&&wide[2]);
for(let d=0;d<7;d++){const s0=await pg.evaluate(()=>{const s=__arena().sv;return [s.gold,s.dm,s.owned.length,s.xp];});await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.a='wkc';document.getElementById('ov').appendChild(b);b.click();});if((await wk()).i!==d)ok('no claim before the goal is done',false);
 await pg.evaluate(()=>__wkFill());const r=(await wk()).ready;await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.a='wk';document.getElementById('ov').appendChild(b);b.click();});await cl('wkc');await pg.waitForTimeout(150);
 const s1=await pg.evaluate(()=>{const s=__arena().sv;return [s.gold,s.dm,s.owned.length,s.xp];});w=await wk();ok('day '+(d+1)+' reward',r&&w.i===d+1&&w.nd&&s1.some((v,i)=>v>s0[i]),[s0,s1]);
 if(d===2){await boot();w=await wk();ok('saved across reload, same day stays closed',w.i===3&&!!w.nd&&!w.ready);}
 if(d<6){await pg.evaluate(()=>__wkNextDay());if(await pg.evaluate(()=>!!__wk().nd)&&d<6)ok('next day opens',false);}}
ok('shown hero really given',await pg.evaluate(p=>__arena().sv.owned.includes(p),prize));await pg.evaluate(()=>__wkNextDay());w=await wk();ok('week 2, bigger goal',w.w===2&&w.i===0&&w.need>5,w);
await b.close();process.exit(bad?1:0);})();
