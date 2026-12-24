;(()=>{
 const fly=document.createElement('button'),deck=document.createElement('dialog')
 fly.id='fly';fly.textContent='➤ Fly';$('#prev').before(fly)
 deck.id='flight'
 deck.innerHTML=`<canvas aria-label="3D flight"></canvas><div class="hud"><div><small>NEXORA / 0.6</small><strong id="call"></strong></div><button id="custom6">Ship</button><button id="openRadio">Chat</button><button id="crew">Connecting</button><button id="land">Exit ×</button></div>
 <div id="roster" hidden></div><div id="aim">＋</div>
 <div id="nav"><small id="speed"></small><strong id="dest"></strong><button id="home">Regroup</button><button id="dock">Atlas ↗</button></div>
 <div id="throttle"><button data-key="w">▲</button><button data-key="s">▼</button></div>
 <div id="hint">Drag to steer · W/S thrust · A/D strafe · Arrows aim · Shift boost · Space brake</div>`
 document.body.append(deck)
 const q=s=>deck.querySelector(s),surface=q('canvas'),g=surface.getContext('2d')
 const uid=crypto.randomUUID().slice(0,8)
 const shades=['#63ffec','#ff9660','#e584ff','#92b6ff','#ff658d','#ffe073']
 const shapes=['Delta','Falcon','Comet']
 function profile(v){
  const nick=typeof v?.nick==='string'?v.nick.trim():''
  return {nick:/^[\p{L}\p{N}_ -]{1,16}$/u.test(nick)?nick:'Pilot',tone:shades.includes(v?.tone)?v.tone:shades[0],shape:shapes.includes(v?.shape)?v.shape:shapes[0]}
 }
 let me=profile()
 try{me=profile(JSON.parse(localStorage.nexoraShip))}catch{}
 const name=s=>((s===uid?me:remote.get(s)?.look)?.nick||'Pilot')+' · '+s.slice(0,4).toUpperCase()
 deck.insertAdjacentHTML('beforeend',`
 <form class="console6" id="hangar" hidden><small>Shipyard / 06</small><h2>Personalizo anijen</h2>
 <label>Emri i pilotit<input id="nickname" maxlength="16" autocomplete="off" required></label>
 <label>Modeli<select id="shape6"><option>Delta</option><option>Falcon</option><option>Comet</option></select></label>
 <div id="paints"></div><p id="help6">Emri dhe anija shihen nga të gjithë. Zgjidh një pseudonim.</p>
 <button class="bright">Ruaj & fluturo</button> <button type="button" id="cancel6">Mbyll</button></form>
 <div class="console6" id="radio" hidden><button id="hideRadio" aria-label="Mbyll chat">×</button><small>Chat live</small>
 <p>Publik · Pa historik të ruajtur</p><div id="lines" role="log" aria-live="polite"></div>
 <form id="speak"><input aria-label="Mesazhi" placeholder="Shkruaj këtu…" maxlength="160" autocomplete="off" required><button>Dërgo</button></form><div id="warning6" role="status"></div></div>
 <div class="console6" id="arrival" hidden><small id="signal6"></small><h2></h2><p></p><button class="bright" id="enter6">Po, hyr</button> <button id="skip6">Vazhdo fluturimin</button></div>`)
 const panel6=q('#hangar'),chat=q('#radio'),arrival=q('#arrival'),lines=q('#lines'),msg=q('#speak input')
 let tone=me.tone,unread=0,lastChat=0,visited=-1,landing=-1
 const muted=new Set()
 q('#call').textContent=name(uid)
 function tint(){
  for(const b of q('#paints').children)b.setAttribute('aria-pressed',b.value===tone)
 }
 for(const [i,c] of shades.entries()){
  const b=document.createElement('button');b.type='button';b.value=c;b.style.background=c;b.setAttribute('aria-label',['Mint','Orange','Purple','Blue','Pink','Gold'][i]);b.onclick=()=>{tone=c;tint()};q('#paints').append(b)
 }
 function configure(){
  if(!arrival.hidden)return;keys.clear();chat.hidden=q('#roster').hidden=true
  panel6.hidden=false;q('#nickname').value=me.nick;q('#shape6').value=me.shape;tone=me.tone;tint()
  q('#nickname').select()
 }
 q('#custom6').onclick=configure
 q('#cancel6').onclick=()=>panel6.hidden=true
 panel6.onsubmit=e=>{
  e.preventDefault()
  let nick=q('#nickname').value.trim(),shape=q('#shape6').value
  if(!nick||profile({nick}).nick!==nick){q('#help6').textContent='Përdor 1–16 shkronja, numra, hapësira, - ose _.';return}
  me=profile({nick,shape,tone});try{localStorage.nexoraShip=JSON.stringify(me)}catch{}
  q('#call').textContent=name(uid);panel6.hidden=true;broadcast()
 }
 function clean(txt){return typeof txt==='string'?txt.replace(/[\p{Cc}\p{Cf}]/gu,' ').trim().slice(0,160):''}
 function line6(s,text){
  const row=document.createElement('div'),who=document.createElement('button')
  who.type='button';who.textContent=name(s);who.style.color=(s===uid?me:remote.get(s).look).tone
  if(s!==uid){
   who.title='Mute / Unmute'
   who.onclick=()=>{if(muted.has(s))muted.delete(s);else muted.add(s);who.textContent=name(s)+(muted.has(s)?' · muted':'')}
  }
  row.append(who,document.createTextNode(text));lines.append(row)
  if(lines.childElementCount>50)lines.firstChild.remove()
  lines.scrollTop=lines.scrollHeight
  if(chat.hidden)q('#openRadio').textContent='Chat '+(++unread)
 }
 q('#openRadio').onclick=()=>{
  if(!arrival.hidden)return;chat.hidden=!chat.hidden;keys.clear();panel6.hidden=q('#roster').hidden=true;unread=0;q('#openRadio').textContent='Chat'
  if(!chat.hidden){lines.scrollTop=lines.scrollHeight;msg.focus()}
 }
 q('#hideRadio').onclick=()=>chat.hidden=true
 q('#speak').onsubmit=e=>{
  e.preventDefault();let text=clean(msg.value),now=Date.now()
  if(!text)return
  if(!joined||now-lastChat<1500){q('#warning6').textContent=joined?'Prit pak para mesazhit tjetër.':'Duke u lidhur…';return}
  broadcast()
  if(!send('broadcast',{type:'broadcast',event:'chat',payload:{uid,text}}))return
  lastChat=now;line6(uid,text);msg.value='';q('#warning6').textContent='';msg.focus()
 }
 function receiveChat(body){
  const s=body?.uid,peer=remote.get(s),text=clean(body?.text),now=Date.now()
  if(!peer||!text||muted.has(s)||now-(peer.lastChat||0)<1200)return
  peer.lastChat=now;line6(s,text)
 }
 function approach(gap){
  if(gap>42)visited=-1
  if(gap>28||visited===nearest||!arrival.hidden||!panel6.hidden||!chat.hidden||details(worlds[nearest][1])?.dead)return
  landing=visited=nearest;vel=[0,0,0];keys.clear();arrival.hidden=false;q('#roster').hidden=true
  q('#signal6').textContent='Në orbitë · '+worlds[landing][1]
  q('#arrival h2').textContent='Do të hysh në planetin '+worlds[landing][0]+'?'
  q('#arrival p').textContent='Hap faqen e planetit në atlas. Për të vizituar adresën e jashtme zgjidh Visit site.'
 }
 q('#enter6').onclick=()=>{deck.close();jump(landing)}
 q('#skip6').onclick=()=>arrival.hidden=true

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
 if(joined)send('broadcast',{type:'broadcast',event:'flight',payload:{uid,leave,look:me,p:[...pos,yaw,pitch]}})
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
 if(m.event==='broadcast'&&m.payload?.event==='chat')return receiveChat(m.payload.payload)
 if(m.event!=='broadcast'||m.payload.event!=='flight')return
 let {uid:s,p,leave,look}=m.payload.payload
 if(typeof s!=='string'||!/^[a-f0-9]{8}$/.test(s)||s===uid)return
 if(leave){remote.delete(s);status();roster();return}
 if(!Array.isArray(p)||p.length!==5||!p.every(x=>Number.isFinite(x)&&Math.abs(x)<1e6))return
 let ship=remote.get(s)
 if(!ship&&remote.size>=48)return
 let spec=profile(look),renamed=ship?.look.nick!==spec.nick
 remote.set(s,{p,look:spec,lastChat:ship?.lastChat,cur:ship?.cur||p.slice(),seen:performance.now()})
 if(!ship||renamed){status();roster();previous=""}
 }catch{}
 }
 ws.onclose=()=>{if(socket!==ws)return;stopNet();if(deck.open&&!document.hidden)retry=setTimeout(connect,4000)}
 }
 function stopNet(){
 clearTimeout(retry);clearInterval(beat);broadcast(true);joined=false
 let old=socket;socket=null;old?.close();remote.clear();status();roster()
 }
 const spawn=(parseInt(uid,16)%1000)/1000*6.283
 function reset(){visited=-1;arrival.hidden=true;yaw=pitch=0;pos=[Math.sin(spawn)*17,Math.cos(spawn)*8,0];vel=[0,0,0];target=null}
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
 function craft(p,y,t,spec){
 let [r,u,f]=basis(y,t)
 const nodes=[[0,0,5],[-1,0,-2],[1,0,-2],[0,1,-1],[-4,-.3,-3],[4,-.3,-3],[0,.6,2],[0,-.7,-2]]
 if(spec.shape==='Falcon'){nodes[4]=[-5,.8,1];nodes[5]=[5,.8,1];nodes[3][1]=1.6}
 if(spec.shape==='Comet'){nodes[0][2]=8;nodes[4]=[-2.3,1,-4];nodes[5]=[2.3,1,-4]}
 const points=nodes.map(([a,b,c])=>project(add3(add3(add3(add3(p,eye,-1),r,a),u,b),f,c)))
 if(points.some(x=>!x))return
 for(let [a,b,c,col] of [[0,4,1,'#748ca8'],[0,2,5,'#91b1cc'],[1,4,3,'#364e70'],[2,3,5,'#50627e'],[0,3,1,'#e0efff'],[0,2,3,'#a5b7d9'],[1,2,7,'#142039'],[1,3,2,'#354865'],[1,6,3,'#256580'],[2,3,6,'#50c7df']]){
 g.beginPath();for(let k of [a,b,c])g.lineTo(points[k][0],points[k][1]);g.closePath();g.fillStyle=b===4||c===5||b===6||c===6?spec.tone:col;g.fill()
 }
 g.save();g.shadowBlur=14;g.shadowColor=g.strokeStyle=spec.tone;g.lineWidth=Math.max(1,0.28*focal/points[1][2]);g.beginPath()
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
 let power=keys.has('shift')?190:55;if(!arrival.hidden||!panel6.hidden){keys.clear();vel=[0,0,0]}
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
 approach(near);if(now-lastSend>220){const state=[...pos,yaw,pitch].map(x=>x.toFixed(3)).join();if(state!==previous||now-lastSend>1800){lastSend=now;previous=state;broadcast()}}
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
 objects.push({z,draw:()=>{craft(p,ship.cur[3],ship.cur[4],ship.look);g.fillStyle=ship.look.tone;g.fillText(name(s),x,y-12-2*focal/z)}})
 }
 objects.sort((a,b)=>b.z-a.z).forEach(o=>o.draw())
 craft(pos,yaw,pitch,me)
 q('#speed').textContent=Math.round(dist(vel))+' u/s'
 q('#dest').textContent=worlds[nearest][0]+' · '+Math.round(Math.max(0,near))+' u'
 frameId=requestAnimationFrame(tick)
 }
 deck.onkeydown=e=>{
 if(!arrival.hidden||!chat.hidden||!panel6.hidden){
 if(e.key==='Escape'){e.preventDefault();arrival.hidden=chat.hidden=panel6.hidden=true}
 return
 }
 if(e.key.toLowerCase()==='t'){e.preventDefault();q('#openRadio').click();return}
 let k=e.key.toLowerCase();if(k==='escape')return;if(k.startsWith('arrow')||k===' ')e.preventDefault();if(k.startsWith('arrow'))target=null;keys.add(k)}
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
 q('#crew').onclick=()=>{if(!arrival.hidden)return;panel6.hidden=chat.hidden=true;roster();q('#roster').hidden=!q('#roster').hidden}
 deck.onclose=()=>{panel6.hidden=chat.hidden=arrival.hidden=true;lines.replaceChildren();msg.value="";unread=0;q("#openRadio").textContent="Chat";stopNet();keys.clear();cancelAnimationFrame(frameId);q('#roster').hidden=true}
 fly.onclick=()=>{reset();deck.showModal();status();connect();lastTime=performance.now();if(me.nick==="Pilot")configure();tick(lastTime)}
})()


