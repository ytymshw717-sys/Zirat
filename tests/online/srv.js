// minimal PeerJS-protocol signalling server + static file server (no deps), for local tests only
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),url=require('url');
function frame(s){const b=Buffer.from(s),l=b.length;let h;if(l<126)h=Buffer.from([0x81,l]);else if(l<65536){h=Buffer.alloc(4);h[0]=0x81;h[1]=126;h.writeUInt16BE(l,2);}else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(l),2);}return Buffer.concat([h,b]);}
exports.start=function(port,root){
 const peers=new Map(); // id -> {sock,token}
 const srv=http.createServer((req,res)=>{let p=decodeURIComponent(url.parse(req.url).pathname);if(p==='/')p='/index.html';const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}
  const ext=path.extname(f);res.writeHead(200,{'content-type':{'.html':'text/html;charset=utf-8','.json':'application/json','.png':'image/png','.js':'text/javascript'}[ext]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(res);});
 srv.on('upgrade',(req,sock)=>{
  const q=url.parse(req.url,true).query,id=q.id,token=q.token;
  const acc=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
  const send=o=>{try{sock.write(frame(JSON.stringify(o)));}catch(e){}};
  const ex=peers.get(id);
  if(ex&&ex.token!==token){send({type:'ID-TAKEN',payload:{msg:'ID is taken'}});sock.end();return;}
  if(ex&&ex.token===token){try{ex.sock.destroy();}catch(e){}}  // reconnect: silent takeover
  else send({type:'OPEN'});
  const me={sock,token};peers.set(id,me);
  let buf=Buffer.alloc(0);
  sock.on('data',d=>{buf=Buffer.concat([buf,d]);
   for(;;){if(buf.length<2)return;const op=buf[0]&15;let l=buf[1]&127,o=2;if(l===126){if(buf.length<4)return;l=buf.readUInt16BE(2);o=4;}else if(l===127){if(buf.length<10)return;l=Number(buf.readBigUInt64BE(2));o=10;}
    const masked=buf[1]&128;if(buf.length<o+(masked?4:0)+l)return;let m=masked?buf.slice(o,o+4):null;o+=masked?4:0;const pl=Buffer.from(buf.slice(o,o+l));buf=buf.slice(o+l);if(m)for(let i=0;i<pl.length;i++)pl[i]^=m[i&3];
    if(op===8){sock.end();return;}if(op!==1)continue;let msg;try{msg=JSON.parse(pl.toString());}catch(e){continue;}
    if(msg.type==='HEARTBEAT')continue;const dst=msg.dst;if(!dst)continue;const t=peers.get(dst);
    if(!t){if(msg.type==='OFFER'||msg.type==='CANDIDATE')send({type:'EXPIRE',src:dst});continue;}
    msg.src=id;delete msg.dst;try{t.sock.write(frame(JSON.stringify(msg)));}catch(e){}}});
  const gone=()=>{if(peers.get(id)===me)peers.delete(id);};sock.on('close',gone);sock.on('error',gone);
 });
 return new Promise(r=>srv.listen(port,'127.0.0.1',()=>r({srv,peers,close:()=>srv.close()})));
};
