(()=>{
 const play=document.createElement('button'),d=document.createElement('dialog')
 play.textContent='Arena';play.style.color='#ffbc75'
 document.querySelector('#fly').after(play)
 d.id='duel'
 d.innerHTML=`<style>
 #duel{padding:0;inset:0;margin:auto;width:100vw;height:100dvh;max-width:none;max-height:none;background:#050917;color:white;border:0;border-radius:0;font:14px monospace}
 #duel[open]{display:grid;grid-template-rows:auto 1fr auto;place-items:center}
 #duel canvas{position:static;width:min(98vw,120vh);height:auto;max-height:72dvh;aspect-ratio:3/2;touch-action:none;cursor:crosshair;border:1px solid #39416c;background:radial-gradient(ellipse at 22% 18%,#282457,transparent 60%),#071225}
 #duel section{display:flex;width:94%;justify-content:space-between;align-items:center;gap:6px;color:#7fffe5}
 #duel article{width:95%;text-align:center;line-height:1.6}
 #duel div{color:#ffd487;overflow:auto;white-space:nowrap}
 @media(max-width:440px){footer{flex-wrap:wrap}footer button{font-size:11px!important;padding:8px 5px!important}#duel{font-size:12px}}
 </style><section><b>✦ ARENA</b><span></span><button>Exit ×</button></section>
 <canvas width="1080" height="720" aria-label="Space battle"></canvas>
 <article><div></div>WASD / arrows · Hold Space to auto-fire · Drag to fly & shoot<br>Drone +5 · Pilot hit +20 · Knockout +50</article>`
 document.body.append(d)
 const c=d.querySelector('canvas'),g=c.getContext('2d'),hud=d.querySelector('span'),board=d.querySelector('div')
 const id=crypto.randomUUID().slice(0,8),topic='realtime:nexora-duel-7',peers=new Map(),keys=new Set()
 const stars=Array.from({length:350},()=>[Math.random()*1080,Math.random()*720,Math.random()*2])
 let me,ws,ready,ref=0,beat,retry,frame,prev,round,drag,bullets,bots,fire,last,flash,winner
 const spawn=()=>({x:50+Math.random()*980,y:50+Math.random()*620})
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function send(event,payload,room=topic){
  if(ws?.readyState===1&&ws.bufferedAmount<16000)ws.send(JSON.stringify({topic:room,event,payload,ref:String(++ref)}))
 }
 function share(extra={}){
  if(ready)send('broadcast',{type:'broadcast',event:'battle',payload:{...me,round,...extra}})
 }
 function connect(){
  if(!d.open)return
  const s=ws=new WebSocket('wss://xsjivrquhxchkuluibjh.supabase.co/realtime/v1/websocket?apikey=sb_publishable_r4n_LSNEzoKgp11owC5xqQ_P65UbcmO&vsn=1.0.0')
  s.onopen=()=>{
   if(ws!==s)return
   send('phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false,key:''},postgres_changes:[],private:false}})
   beat=setInterval(()=>send('heartbeat',{},'phoenix'),20000)
  }
  s.onclose=()=>{if(ws===s){clearInterval(beat);ready=false;retry=setTimeout(connect,3500)}}
  s.onmessage=e=>{
   if(ws!==s||typeof e.data!=='string'||e.data.length>1024)return
   let m
   try{m=JSON.parse(e.data)}catch{return}
   if(m?.topic!==topic)return
   if(m.event==='phx_reply'){if(m.payload?.status==='ok')ready=true;else s.close();return}
   const p=m.payload?.payload
   if(m.event!=='broadcast'||m.payload?.event!=='battle'||p?.round!==round||p.id===id||typeof p.id!=='string'||!/^[a-f0-9]{8}$/.test(p.id))return
   const old=peers.get(p.id),now=performance.now()
   if(p.leave){peers.delete(p.id);return}
   if((!old&&peers.size>=24)||![p.x,p.y,p.a,p.hp,p.score,p.seq].every(Number.isFinite)||p.x<0||p.x>1080||p.y<0||p.y>720||p.hp<1||p.hp>5||p.score<0||p.score>30000||typeof p.nick!=='string'||p.nick.length>16||!/^#[a-f0-9]{6}$/i.test(String(p.color))||typeof p.color!=='string'||old&&p.seq<old.seq)return
   p.seen=now;p.fired=old?.fired||0;p.credit=old?.credit||0
   if(p.shot&&p.seq>(old?.seq||0)&&now-p.fired>180&&bullets.length<160){
    p.fired=now;shoot(p)
   }
   if(p.hit===id&&Number.isInteger(p.token)&&p.token>p.credit&&p.token<=me.seq&&me.seq-p.token<12){
    p.credit=p.token;me.score+=p.kill?50:20
   }
   peers.set(p.id,p)
  }
 }
 function shoot(p){bullets.push({x:p.x,y:p.y,vx:780*Math.cos(p.a),vy:780*Math.sin(p.a),owner:p.id,token:p.seq,color:p.color})}
 function reset(r){
  round=r;winner='';peers.clear();bullets=[];bots=Array.from({length:6},spawn)
  Object.assign(me,spawn(),{score:0,hp:5,seq:0,a:0,safe:true})
  flash=performance.now()+1500;fire=last=0
 }
 function circle(p,r,color,fill=false){
  g.beginPath();g.arc(p.x,p.y,r,0,Math.PI*2);g.strokeStyle=g.fillStyle=color
  if(fill)g.fill();else g.stroke()
 }
 function ship(p){
  g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=g.shadowColor=p.color;g.shadowBlur=14
  g.fill(new Path2D('M22 0 L-17 14 L-9 0 L-17 -14 Z'));g.fillStyle='#071328';g.fillRect(-6,-3,11,6);g.restore()
  if(p.safe)circle(p,26,p.color)
  g.fillStyle=p.color;g.fillText(p===me?'YOU':p.nick,p.x,p.y-27);g.fillRect(p.x-15,p.y+22,p.hp*6,3)
 }
 function tick(t){
  if(!d.open)return
  frame=requestAnimationFrame(tick)
  const now=Date.now(),r=Math.floor(now/95000),left=90000-now%95000,dt=Math.min(.032,(t-prev)/1000)
  prev=t;if(r!==round)reset(r)
  for(const [k,p] of peers)if(t-p.seen>3500)peers.delete(k)
  const pilots=[me,...peers.values()]
  if(left>0){
   me.safe=t<flash
   let x=+keys.has('d')-keys.has('a')+keys.has('arrowright')-keys.has('arrowleft')
   let y=+keys.has('s')-keys.has('w')+keys.has('arrowdown')-keys.has('arrowup')
   if(drag){x=drag.x-me.x;y=drag.y-me.y}
   const step=Math.min(1,300*dt/Math.max(1,Math.hypot(x,y)))
   me.x=Math.max(23,Math.min(1057,me.x+x*step))
   me.y=Math.max(35,Math.min(690,me.y+y*step))
   bots.forEach((b,i)=>{b.x=Math.max(18,Math.min(1062,b.x+Math.cos(t/800+i)*dt*38));b.y=Math.max(18,Math.min(702,b.y+Math.sin(t/800+i)*dt*38))})
   const targets=pilots.slice(1).filter(p=>!p.safe)
   const target=(targets.length?targets:[...bots]).sort((a,b)=>distance(a,me)-distance(b,me))[0]
   me.a=Math.atan2(target.y-me.y,target.x-me.x)
   if((drag||keys.has(' '))&&t-fire>300){
    fire=last=t;me.seq++;shoot(me);share({shot:true})
   }
   bullets=bullets.filter(b=>{
    b.x+=dt*b.vx;b.y+=dt*b.vy
    if(b.owner===id){
     if(pilots.slice(1).some(p=>!p.safe&&distance(p,b)<22))return false
     const bot=!peers.size&&bots.find(o=>distance(o,b)<21)
     if(bot){me.score+=5;Object.assign(bot,spawn());return false}
    }else if(!me.safe&&distance(b,me)<23){
     const kill=--me.hp===0
     if(kill)Object.assign(me,spawn(),{hp:5})
     me.safe=true;flash=t+(kill?1900:220);share({hit:b.owner,token:b.token,kill});return false
    }
    return b.x>=0&&b.x<=1080&&b.y>=0&&b.y<=720
   })
  }
  if(t-last>220){share();last=t}
  pilots.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
  if(me.score>0 && me.score!==me.sentScore){me.sentScore=me.score;window.dispatchEvent(new CustomEvent('nx8score',{detail:me.score}))}
  hud.textContent=(ready?'LIVE '+pilots.length:'SOLO')+' · '+Math.max(0,Math.ceil(left/1000))+'s · HP '+me.hp+' · '+me.score+' pts'
  board.textContent=pilots.map(p=>(p===me?'YOU':p.nick+'·'+p.id.slice(0,3))+'  '+p.score).join('   /   ')
  g.clearRect(0,0,1080,720);g.fillStyle='#b3ceff99'
  for(const [x,y,w] of stars)g.fillRect(x,y,w,w)
  g.lineWidth=2;g.textAlign='center';g.font='bold 16px monospace'
  if(!peers.size)for(const b of bots){circle(b,15,'#ff9558');circle(b,7,'#ff9558',true);circle(b,21,'#ff955844')}
  for(const b of bullets){g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.026,b.y-b.vy*.026);g.strokeStyle=b.color;g.lineWidth=5;g.stroke()}
  pilots.forEach(ship)
  if(left<=0){
   winner ||= pilots[0].score===pilots[1]?.score?'DRAW':'WINNER · '+pilots[0].nick+' · '+pilots[0].score
   g.fillStyle='#040619df';g.fillRect(0,280,1080,160);g.fillStyle='#ffcb86';g.font='bold 38px monospace';g.fillText(winner,540,351)
   g.font='20px monospace';g.fillText('NEXT ROUND IN '+Math.ceil((5000+left)/1000),540,400)
  }
 }
 function release(){keys.clear();drag=null}
 d.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')return d.close();if(e.key==='Enter')return;if(e.key!=='Tab')e.preventDefault();keys.add(e.key.toLowerCase())}
 d.onkeyup=e=>keys.delete(e.key.toLowerCase())
 window.addEventListener('blur',release)
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag={};c.onpointermove(e)}
 c.onpointermove=e=>{if(drag)drag={x:e.offsetX*1080/c.clientWidth,y:e.offsetY*720/c.clientHeight}}
 c.onlostpointercapture=release
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>{release();cancelAnimationFrame(frame);clearTimeout(retry);clearInterval(beat);share({leave:true});ready=false;ws?.close();ws=null}
 play.onclick=()=>{
  let profile
  try{profile=JSON.parse(localStorage.nexoraShip)}catch{}
  me={id,nick:String(profile?.nick||'Pilot '+id.slice(0,3)).slice(0,16),color:/^#[a-f0-9]{6}$/i.test(profile?.tone)?profile.tone:'#72ffea'}
  d.showModal();prev=performance.now();reset(Math.floor(Date.now()/95000));connect();frame=requestAnimationFrame(tick)
 }
})()
