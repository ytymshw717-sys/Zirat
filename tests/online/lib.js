const {chromium}=require('playwright');const S=require('./srv.js');
exports.PORT=8080;
exports.boot=async(opts={})=>{const s=await S.start(8080,opts.root||require('path').resolve(__dirname,'../..'));
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-features=WebRtcHideLocalIpsWithMdns']});
 return {s,b,close:async()=>{await b.close();s.close();}};};
exports.page=async(env,name,o={})=>{const c=await env.b.newContext({viewport:o.port?{width:390,height:844}:{width:844,height:390},hasTouch:true,isMobile:true});
 await c.addInitScript("window.__SIG='ws://127.0.0.1:8080/peerjs';"+(o.init||''));
 const p=await c.newPage();(env.pages=env.pages||[]).push(p);p.nm=name;p.errs=[];p.on('pageerror',e=>{p.errs.push(String(e));console.log('['+name+'] PAGEERR',String(e).slice(0,160));});return p;};
exports.snap=p=>p.evaluate(()=>{const n=window.__net(),a=window.__arena?window.__arena():{};const ov=document.getElementById('ov');return {state:a.state,mode:a.mode,rm:!!n.rm,host:n.rm&&n.rm.isHost,peers:n.opeers.length,ocode:n.ocode,NGon:n.NG.on,NGcli:n.NG.cli,NGhost:n.NG.host,roomBox:!!document.getElementById('roomBox'),menuV:!!(ov&&ov.querySelector('[data-menu]')),ovHidden:ov&&ov.classList.contains('hide'),ovTxt:ov?ov.innerText.replace(/\s+/g,' ').slice(0,140):''};});
