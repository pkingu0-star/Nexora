;(()=>{
 const fly=document.createElement('button'),deck=document.createElement('dialog')
 fly.id='fly';fly.textContent='➤ Fly';$('#prev').before(fly)
 deck.id='flight'
 deck.innerHTML=`<canvas aria-label="3D flight"></canvas><div class="hud"><div><small>NEXORA / 0.5</small><strong id="call"></strong></div><button id="crew">Connecting</button><button id="land">Exit ×</button></div>
 <div id="roster" hidden></div><div id="aim">＋</div>
 <div id="nav"><small id="speed"></small><strong id="dest"></strong><button id="home">Regroup</button><button id="dock">Atlas ↗</button></div>
 <div id="throttle"><button data-key="w">▲</button><button data-key="s">▼</button></div>
 <div id="hint">Drag to steer · W/S thrust · A/D strafe · Arrows aim · Shift boost · Space brake</div>`
 document.body.append(deck)
 const q=s=>deck.querySelector(s),surface=q('canvas'),g=surface.getContext('2d')
 const uid=crypto.randomUUID().slice(0,8),name=s=>'Pilot-'+s.slice(0,5).toUpperCase()
 q('#call').textContent=name(uid)
 const remote=new Map(),topic='realtime:nexora-flight-v5'
 let previous="",socket,joined=false,ref=0,retry,beat,lastSend=0,joinRef
 let yaw=0,pitch=0,pos=[0,0,0],vel=[0,0,0],keys=new Set(),drag=null,target=null,frameId,lastTime=0,nearest=0
 const add3=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),dist=a=>Math.hypot(...a)
 function status(){q('#crew').textContent=joined?'● '+(1+remote.size)+' online ▾':'○ Solo · connecting'}
 function send(event,payload,channel=topic){
 if(socket?.readyState!==1||socket.bufferedAmount>16384)return
 const n=String(++ref)
 socket.send(JSON.stringify({topic:channel,event,payload,ref:n}));return n
 }
 function broadcast(leave=false){
 if(joined)send('broadcast',{type:'broadcast',event:'flight',payload:{uid,leave,p:[...pos,yaw,pitch]}})
 }
 function roster(){
 let el=q('#roster');el.replaceChildren()
 if(!remote.size)el.textContent='No other ships in range. Share this page and open Fly.'
 for(const [s] of remote){
 const b=document.createElement('button');b.textContent='Locate '+name(s);b.onclick=()=>{target=s;el.hidden=true};el.append(b)
 }
 }
 function connect(){
 if(!deck.open||document.hidden||socket)return
 const ws=socket=new WebSocket('wss://xsjivrquhxchkuluibjh.supabase.co/realtime/v1/websocket?apikey=sb_publishable_r4n_LSNEzoKgp11owC5xqQ_P65UbcmO&vsn=1.0.0')
 ws.onopen=()=>{
 if(ws!==socket)return
 joinRef=send('phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false,key:''},postgres_changes:[],private:false}})
 beat=setInterval(()=>send('heartbeat',{},'phoenix'),20000)
 }
 ws.onmessage=e=>{
 if(socket!==ws||typeof e.data!=='string'||e.data.length>2048)return
 try{
 const m=JSON.parse(e.data)
 if(m.topic!==topic)return
 if(m.event==='phx_reply'&&String(m.ref)===joinRef){
 if(m.payload.status!=='ok')return ws.close()
 joined=true;status();broadcast();return
 }
 if(['phx_error','phx_close'].includes(m.event))return ws.close()
 if(m.event!=='broadcast'||m.payload.event!=='flight')return
 let {uid:s,p,leave}=m.payload.payload
 if(typeof s!=='string'||!/^[a-f0-9]{8}$/.test(s)||s===uid)return
 if(leave){remote.delete(s);status();roster();return}
 if(!Array.isArray(p)||p.length!==5||!p.every(x=>Number.isFinite(x)&&Math.abs(x)<1e6))return
 let ship=remote.get(s)
 if(!ship&&remote.size>=48)return
 remote.set(s,{p,cur:ship?.cur||p.slice(),seen:performance.now()})
 if(!ship){status();roster();previous=""}
 }catch{}
 }
 ws.onclose=()=>{if(socket!==ws)return;stopNet();if(deck.open&&!document.hidden)retry=setTimeout(connect,4000)}
 }
 function stopNet(){
 clearTimeout(retry);clearInterval(beat);broadcast(true);joined=false
 let old=socket;socket=null;old?.close();remote.clear();status();roster()
 }
 const spawn=(parseInt(uid,16)%1000)/1000*6.283
 function reset(){yaw=pitch=0;pos=[Math.sin(spawn)*17,Math.cos(spawn)*8,0];vel=[0,0,0];target=null}
 const skyPoints=Array.from({length:1100},()=>{let a=Math.random()*6.283,h=Math.random()*2-1,r=Math.sqrt(1-h*h);return [Math.sin(a)*r,h,Math.cos(a)*r]})
 function world(j){
 if(!j)return [0,0,170]
 let a=j*2.4,r=175+Math.sqrt(j)*75
 return [Math.sin(a)*r,Math.sin(j*4.3)*r*.48,Math.cos(a)*r]
 }
 const radius=j=>j===0?29:15+hash(worlds[j][1])%20
 function basis(y,t){return [[Math.cos(y),0,-Math.sin(y)],[-Math.sin(y)*Math.sin(t),Math.cos(t),-Math.cos(y)*Math.sin(t)],[Math.sin(y)*Math.cos(t),Math.sin(t),Math.cos(y)*Math.cos(t)]]}
 let width,height,focal,axes,eye
 function project(v){
 let [x,y,z]=axes.map(a=>a[0]*v[0]+a[1]*v[1]+a[2]*v[2])
 return z<=.02?null:[width/2+x*focal/z,height/2-y*focal/z,z]
 }
 function craft(p,y,t,own){
 let [r,u,f]=basis(y,t)
 const nodes=[[0,0,5],[-1,0,-2],[1,0,-2],[0,1,-1],[-4,-.3,-3],[4,-.3,-3],[0,.6,2],[0,-.7,-2]]
 const points=nodes.map(([a,b,c])=>project(add3(add3(add3(add3(p,eye,-1),r,a),u,b),f,c)))
 if(points.some(x=>!x))return
 for(let [a,b,c,col] of [[0,4,1,'#748ca8'],[0,2,5,'#91b1cc'],[1,4,3,'#364e70'],[2,3,5,'#50627e'],[0,3,1,'#e0efff'],[0,2,3,'#a5b7d9'],[1,2,7,'#142039'],[1,3,2,'#354865'],[1,6,3,'#256580'],[2,3,6,'#50c7df']]){
 g.beginPath();for(let k of [a,b,c])g.lineTo(points[k][0],points[k][1]);g.closePath();g.fillStyle=col;g.fill()
 }
 g.save();g.shadowBlur=14;g.shadowColor=g.strokeStyle=own?'#70fff2':'#ffb36a';g.lineWidth=Math.max(1,0.28*focal/points[1][2]);g.beginPath()
 for(let i of [1,2,4,5]){let [x,y,z]=points[i];g.moveTo(x,y);g.lineTo(x,y+(i<3?1.2:.25)*focal/z)}
 g.stroke();g.restore()
 }
 function tick(now){
 if(!deck.open)return
 const dt=Math.min(.05,(now-lastTime)/1000);lastTime=now
 let w=innerWidth,h=innerHeight
 if(w!==width||h!==height){surface.width=width=w;surface.height=height=h;focal=Math.min(w,h)*.88}
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 if(target&&remote.has(target)){
 let [x,y,z]=add3(remote.get(target).cur.slice(0,3),pos,-1)
 yaw=Math.atan2(x,z);pitch=Math.atan2(y,Math.hypot(x,z))
 }
 yaw+=axis('arrowright','arrowleft')*dt*1.6
 pitch=Math.max(-1.55,Math.min(1.55,pitch+axis('arrowup','arrowdown')*dt*1.5))
 axes=basis(yaw,pitch)
 let power=keys.has('shift')?190:55
 let dv=add3(add3([0,0,0],axes[2],axis('w','s')),axes[0],axis('d','a'))
 vel=add3(vel,dv,dt*power).map(x=>x*Math.exp(-dt*(keys.has(' ')?10:1.05)))
 pos=add3(pos,vel,dt)
 if(dist(pos)>50000)reset()
 let near=Infinity
 for(let j=0;j<worlds.length;j++){
 let center=world(j),v=add3(pos,center,-1),length=dist(v),gap=length-radius(j)
 if(gap<near){near=gap;nearest=j}
 if(gap<6){pos=add3(center,v,(radius(j)+6)/(length||1));vel=[0,0,0]}
 }
 if(now-lastSend>220){const state=[...pos,yaw,pitch].map(x=>x.toFixed(3)).join();if(state!==previous||now-lastSend>1800){lastSend=now;previous=state;broadcast()}}
 eye=add3(add3(pos,axes[2],-19),axes[1],5)
 g.fillStyle='#040818';g.fillRect(0,0,w,h)
 g.fillStyle='#aec5ef'
 for(let v of skyPoints){let a=project(v);if(a)g.fillRect(a[0],a[1],1.35,1.35)}
 g.textAlign='center';g.font='13px system-ui'
 let objects=[]
 for(let j=0;j<worlds.length;j++){
 let a=project(add3(world(j),eye,-1));if(!a)continue
 let [x,y,z]=a,r=radius(j)*focal/z
 if(x<-r||x>w+r||y<-r||y>h+r||z<radius(j)*.6)continue
 objects.push({z,draw:()=>{
 g.shadowColor='hsl('+worlds[j][4]+' 80% 60%)';g.shadowBlur=Math.min(35,r*.5)
 if(j<16||r>35)g.drawImage(planet(j),x-r,y-r,r*2,r*2)
 else{g.fillStyle=g.shadowColor;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 g.shadowBlur=0;g.fillStyle='#d7eaff';if(r>9)g.fillText(worlds[j][0]+' · '+Math.round(z),x,y+r+19)
 }})
 }
 for(let [s,ship] of remote){
 if(now-ship.seen>6000){remote.delete(s);status();roster();continue}
 ship.cur=ship.cur.map((x,i)=>x+(ship.p[i]-x)*(1-Math.exp(-dt*10)))
 let p=ship.cur.slice(0,3),a=project(add3(p,eye,-1))
 if(!a)continue
 let [x,y,z]=a
 objects.push({z,draw:()=>{craft(p,ship.cur[3],ship.cur[4],false);g.fillStyle='#ffd298';g.fillText(name(s),x,y-12-2*focal/z)}})
 }
 objects.sort((a,b)=>b.z-a.z).forEach(o=>o.draw())
 craft(pos,yaw,pitch,true)
 q('#speed').textContent=Math.round(dist(vel))+' u/s'
 q('#dest').textContent=worlds[nearest][0]+' · '+Math.round(Math.max(0,near))+' u'
 frameId=requestAnimationFrame(tick)
 }
 deck.onkeydown=e=>{let k=e.key.toLowerCase();if(k==='escape')return;if(k.startsWith('arrow')||k===' ')e.preventDefault();if(k.startsWith('arrow'))target=null;keys.add(k)}
 deck.onkeyup=e=>keys.delete(e.key.toLowerCase())
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];target=null}
 surface.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag[0])*.005;pitch-=(e.clientY-drag[1])*.005;drag=[e.clientX,e.clientY]}}
 surface.onlostpointercapture=()=>drag=null
 for(let b of deck.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
 }
 window.addEventListener('blur',()=>keys.clear())
 document.addEventListener('visibilitychange',()=>{if(deck.open){if(document.hidden)stopNet();else connect()}})
 q('#home').onclick=reset;q('#land').onclick=()=>deck.close()
 q('#dock').onclick=()=>{deck.close();jump(nearest)}
 q('#crew').onclick=()=>{roster();q('#roster').hidden=!q('#roster').hidden}
 deck.onclose=()=>{stopNet();keys.clear();cancelAnimationFrame(frameId);q('#roster').hidden=true}
 fly.onclick=()=>{reset();deck.showModal();status();connect();lastTime=performance.now();tick(lastTime)}
})()

