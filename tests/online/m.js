const L=require('./lib.js');
const URL0='http://127.0.0.1:8080/index.html';
const clk=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(e){e.click();return true;}return false;},sel);
const RAF="window.__raf=0;(function(){const o=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>o(t=>{window.__raf++;f(t)});})();";
const results=[];let env,code=0;
const ok=(name,cond,info)=>{results.push([name,!!cond]);console.log((cond?'  PASS ':'  FAIL ')+name+(cond?'':'   <= '+JSON.stringify(info)));};
const sleep=(p,ms)=>p.waitForTimeout(ms);
async function hostOpen(c,o={}){const h=await L.page(env,'host',{init:RAF+(o.init||'')});await h.goto(URL0);await sleep(h,4500);await clk(h,'[data-a="menu"]');await sleep(h,600);await h.evaluate(c=>window.__net().host(c),c);await h.waitForFunction(()=>window.__net().rm,null,{timeout:30000});return h;}
async function guestOpen(link,o={}){const g=await L.page(env,'guest',{port:o.port,init:RAF+(o.init||'')});await g.goto(link);return g;}
const linkOf=(h,c)=>h.evaluate(c=>window.__net().link(c),c);
const waitRm=(g,ms)=>g.waitForFunction(()=>window.__net&&window.__net().rm,null,{timeout:ms}).then(()=>true,()=>false);
async function toMenuAndPlay(g){await g.waitForFunction(()=>!document.getElementById('introL')&&!document.querySelector('#ov [data-sp]'),null,{timeout:60000}).catch(()=>{});await sleep(g,500);for(let i=0;i<4;i++){if(await g.evaluate(()=>!!document.querySelector('[data-a="play"]')))break;await clk(g,'[data-a="menu"]');await sleep(g,1000);}await g.waitForSelector('[data-a="play"]',{state:'attached',timeout:60000});await clk(g,'[data-a="play"]');await g.waitForFunction(()=>window.__arena().state==='play',null,{timeout:60000});}
const st=g=>g.evaluate(()=>{const a=window.__arena(),n=window.__net(),ov=document.getElementById('ov');return {state:a.state,rm:!!n.rm,cli:n.NG.cli,host:n.NG.host,ps:a.ps.length,raf:window.__raf,roomBox:!!document.getElementById('roomBox'),menuV:!!(ov&&ov.querySelector('[data-menu]')),chip:(document.getElementById('netChip')||{}).textContent||'',inv:!!document.getElementById('ngInv'),ovHidden:ov.classList.contains('hide')};});
const waitPeers=(h)=>h.waitForFunction(()=>window.__net().opeers.length>=1,null,{timeout:30000}).then(()=>true,()=>false);
async function waitHostPs(h,n,ms){const t=Date.now();while(Date.now()-t<ms){if((await h.evaluate(()=>window.__arena().ps.length))===n)return true;await sleep(h,300);}return false;}
async function streamCheck(g,h,label){const lq=()=>g.evaluate(()=>window.__net().NG.lq|0);const a=await lq();await sleep(g,2000);const b=await lq();ok(label+': snapshots keep flowing',b>a+5,{a,b});
 const en=await Promise.all([g,h].map(p=>p.evaluate(()=>window.__arena().enemies.length)));ok(label+': enemy count tracks host',Math.abs(en[0]-en[1])<=3,en);
 const hx=()=>h.evaluate(()=>{const p=window.__arena().ps.find(p=>p.net);return p?Math.round(p.x):null;}),gx=()=>g.evaluate(()=>Math.round(window.__arena().ps[0].x));
 const h0=await hx(),g0=await gx();await g.keyboard.down('ArrowRight');await sleep(g,1500);await g.keyboard.up('ArrowRight');await sleep(g,800);const h1=await hx(),g1=await gx();
 ok(label+': guest input moves hero on host',Math.abs(h1-h0)>20&&Math.abs(g1-g0)>20,{h0,h1,g0,g1});}
const tests={
async t1_link_lands_in_lobby(){const c='ta'+Date.now()%1e5;const h=await hostOpen(c);const g=await guestOpen(await linkOf(h,c));
 const j=await waitRm(g,40000);ok('guest joined via link',j);await g.waitForFunction(()=>!!document.querySelector('#ov [data-main]'),null,{timeout:30000}).catch(()=>{});await sleep(g,800);let s=await st(g);
 /* the loading screen has no chip: wait for the menu behind it */await g.waitForFunction(()=>!document.querySelector('#ov [data-sp]')&&/מחובר לחבר/.test((document.getElementById('netChip')||{}).textContent||''),null,{timeout:10000}).catch(()=>{});s=await st(g);
 ok('guest is in LOBBY (menu), not room screen',s.state==='menu'&&s.menuV&&!s.roomBox,s);ok('chip shows connected',/מחובר לחבר/.test(s.chip),s);
 ok('host sees guest',(await h.evaluate(()=>window.__net().opeers.length))===1);
 ok('no page errors',!g.errs.length&&!h.errs.length,[g.errs,h.errs]);},
async t2_solo_not_kicked_by_late_join(){const c='tb'+Date.now()%1e5;const h=await L.page(env,'host',{init:RAF});await h.goto(URL0);await sleep(h,4500);await clk(h,'[data-a="menu"]');await sleep(h,600);
 const g=await guestOpen('http://127.0.0.1:8080/index.html?v=94#room-'+c);await sleep(g,7000);await toMenuAndPlay(g);const s0=await st(g);ok('no local opening inside a room',await g.evaluate(()=>!window.__ms()&&!document.getElementById('msO')));ok('guest solo running',s0.state==='play'&&s0.ovHidden,s0);
 await h.evaluate(c=>window.__net().host(c),c);
 for(let i=0;i<8;i++){await sleep(g,2000);}
 const s1=await st(g);ok('guest joined room in background',s1.rm,s1);ok('guest still playing solo (not thrown to menu)',s1.state==='play'&&s1.ovHidden&&s1.raf>s0.raf,{s0,s1});
 ok('no page errors',!g.errs.length&&!h.errs.length,[g.errs,h.errs]);},
async t3_invite_accept(){const c='tc'+Date.now()%1e5;const h=await hostOpen(c);const g=await guestOpen(await linkOf(h,c));await waitRm(g,40000);await sleep(g,1500);await toMenuAndPlay(g);
 await sleep(h,1500);await waitPeers(h);await clk(h,'[data-a="ngo:co"]');await sleep(g,3500);const s=await st(g);
 ok('guest keeps own game + sees invite',s.state==='play'&&s.cli===0&&s.inv,s);
 await g.screenshot({path:'invite_land.png'});await g.tap('#ngInv .ngY');await sleep(g,3000);const s2=await st(g);
 ok('accept -> joined host match (cli=1, 2 heroes)',s2.state==='play'&&s2.cli===1&&s2.ps>=2&&!s2.inv,s2);
 ok('no page errors',!g.errs.length&&!h.errs.length,[g.errs,h.errs]);},
async t4_invite_decline(){const c='td'+Date.now()%1e5;const h=await hostOpen(c);const g=await guestOpen(await linkOf(h,c));await waitRm(g,40000);await sleep(g,1500);await toMenuAndPlay(g);
 await sleep(h,1500);await waitPeers(h);await clk(h,'[data-a="ngo:co"]');await sleep(g,3000);ok('host has 2 heroes at first',(await h.evaluate(()=>window.__arena().ps.length))===2);
 await g.tap('#ngInv .ngN');ok('decline: host drops idle hero',await waitHostPs(h,1,4000));
 const s=await st(g);ok('decline: guest still in own game',s.state==='play'&&s.cli===0&&!s.inv,s);},
async t5_invite_ignore_expires(){const c='te'+Date.now()%1e5;const h=await hostOpen(c);const g=await guestOpen(await linkOf(h,c));await waitRm(g,40000);await sleep(g,1500);await toMenuAndPlay(g);
 await sleep(h,1500);await waitPeers(h);await clk(h,'[data-a="ngo:co"]');await sleep(g,2500);ok('invite visible',(await st(g)).inv);
 await sleep(g,14500);const s=await st(g);ok('invite expired, guest still own game',!s.inv&&s.state==='play'&&s.cli===0,s);ok('expiry: host drops idle hero',await waitHostPs(h,1,4000));},
async t6_menu_guest_auto_enters(){const c='tf'+Date.now()%1e5;const h=await hostOpen(c);const g=await guestOpen(await linkOf(h,c));await waitRm(g,40000);await sleep(g,12000);
 await waitPeers(h);await clk(h,'[data-a="ngo:co"]');await sleep(g,4000);const s=await st(g);ok('guest on menu (12s idle) is taken into host match',s.state==='play'&&s.cli===1,s);await streamCheck(g,h,'direct');
 const hp=await h.evaluate(()=>window.__arena().ps.map(p=>!!p.net));ok('host has 1 local + 1 net hero',hp.length===2&&hp[1],hp);
 await sleep(h,1500);await h.evaluate(()=>{window.__net().rm.leave();});await sleep(g,4000);const s2=await st(g);
 ok('host leaves mid-match: guest lands in lobby, no crash',s2.state==='menu'&&!s2.cli,s2);ok('no page errors',!g.errs.length&&!h.errs.length,[g.errs,h.errs]);},
async t7_relay_only(){const c='tg'+Date.now()%1e5;const h=await hostOpen(c,{init:'window.__NODIRECT=1;'});const g=await guestOpen(await linkOf(h,c),{init:'window.__NODIRECT=1;window.__NETRELAY=1;'});
 ok('relay-only join',await waitRm(g,40000));await sleep(g,1500);await waitPeers(h);await clk(h,'[data-a="ngo:co"]');await sleep(g,5000);const s=await st(g);ok('relay-only guest in host match',s.state==='play'&&s.cli===1,s);await streamCheck(g,h,'relay');},
async t8_portrait_and_retry(){const c='th'+Date.now()%1e5;const h=await L.page(env,'host',{init:RAF});await h.goto(URL0);await sleep(h,4500);await clk(h,'[data-a="menu"]');await sleep(h,600);
 const g=await guestOpen('http://127.0.0.1:8080/index.html?v=94#room-'+c,{port:true,init:'window.__NETWAIT=6000;'});await sleep(g,12000);let s=await st(g);
 ok('host absent: guest stays in lobby w/ waiting chip',s.state==='menu'&&!s.roomBox&&/מחכה|מצטרף/.test(s.chip),s);
 await h.evaluate(c=>window.__net().host(c),c);ok('host appears later: guest auto-joins (retry)',await waitRm(g,60000));await g.waitForFunction(()=>!!document.querySelector('#ov [data-main]'),null,{timeout:30000}).catch(()=>{});await sleep(g,800);s=await st(g);ok('portrait lobby + connected chip',s.menuV&&!s.roomBox&&/מחובר לחבר/.test(s.chip),s);},
async t10_dead_link_then_own_room(){const dead='td'+Date.now()%1e5;const g=await guestOpen('http://127.0.0.1:8080/index.html?v=94#room-'+dead,{init:RAF});await sleep(g,9000);
 await g.waitForFunction(()=>!document.getElementById('introL')&&!!document.querySelector('#ov [data-main]'),null,{timeout:40000}).catch(()=>{});
 await clk(g,'[data-a="online"]');await sleep(g,800);await g.waitForSelector('[data-a="onew"]',{timeout:20000});await clk(g,'[data-a="onew"]');
 const j=await waitRm(g,40000);ok('user-created room works while a dead link was pending',j);
 const s=await g.evaluate(()=>({host:window.__net().rm&&window.__net().rm.isHost,code:window.__net().ocode,hash:location.hash}));
 ok('it is a NEW room (not the dead code) and we are host',s.host===true&&s.code!==dead,s);ok('dead link removed from address bar',!/room-/.test(s.hash),s);
 await sleep(g,6000);const s2=await g.evaluate(()=>({host:window.__net().rm&&window.__net().rm.isHost,code:window.__net().ocode}));ok('still hosting own room later (no retry hijack)',s2.host===true&&s2.code===s.code,s2);},
async t9_hashchange_and_bad(){const c='ti'+Date.now()%1e5;const h=await hostOpen(c);const g=await L.page(env,'guest',{init:RAF});await g.goto(URL0);await sleep(g,6000);
 await g.evaluate(c=>{location.hash='#room-'+c;},c);ok('2nd link tapped while page open joins',await waitRm(g,40000));
 const b=await L.page(env,'bad',{init:RAF});await b.goto(URL0+'#room-!!');await sleep(b,9000);const t=await b.evaluate(()=>document.getElementById('ov').innerText);ok('malformed link shows clear message',/לא תקין/.test(t),t.slice(0,120));},
};
(async()=>{env=await L.boot();const only=process.argv[2];
 for(const [n,f] of Object.entries(tests)){if(only&&!n.startsWith(only))continue;console.log('\n# '+n);env.pages=[];try{await f();}catch(e){ok(n+' (exception)',false,String(e).slice(0,200));}ok(n+': zero pageerrors on every page',env.pages.every(p=>!p.errs.length),env.pages.map(p=>p.errs));}
 await env.close();const bad=results.filter(r=>!r[1]).length;console.log('\n==== '+(results.length-bad)+'/'+results.length+' passed');process.exit(bad?1:0);})();
