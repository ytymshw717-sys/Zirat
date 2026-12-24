// Serves index.html on a free local port. Chromium loses localStorage between reloads of file:// pages (even blank ones), so tests that reload must use http.
const http=require('http'),fs=require('fs'),path=require('path');
module.exports=()=>new Promise(r=>{const h=fs.readFileSync(path.resolve(__dirname,'..','index.html'));const s=http.createServer((q,a)=>{if(q.url.split('?')[0]!=='/'){a.writeHead(404);return a.end();}a.writeHead(200,{'content-type':'text/html; charset=utf-8'});a.end(h);});s.listen(0,'127.0.0.1',()=>r('http://127.0.0.1:'+s.address().port+'/'));});
