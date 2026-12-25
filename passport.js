(()=>{
 const d=document.createElement('dialog'),open=document.createElement('button')
 open.id='pass8';open.textContent='✦ Passport';d.id='cosmos8'
 document.body.append(open,d)
 d.innerHTML=`<style>
 #pass8{position:fixed;top:calc(4% + 57px);right:4%;color:#f6cbff;border-color:#bc77fa80;background:#221637de}
 #cosmos8{width:min(850px,96vw);max-height:92dvh;overflow:auto;background:radial-gradient(ellipse at 25% 25%,#202452,#0a1022 70%);border:1px solid #7588bb66;color:#eff9ff}
 #cosmos8 canvas{position:static;display:block;width:100%;height:auto;touch-action:pan-y;pointer-events:auto}
 #cosmos8 section{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:18px;margin:0}
 #cosmos8 section>div{display:block;min-width:0}
 #cosmos8 #body8>button{margin:8px 5px 0 0}
 #cosmos8 nav{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}
 #cosmos8 button,#cosmos8 select,#cosmos8 input{padding:9px 12px;font-size:14px;border-radius:11px}
 #cosmos8 select{background:#111934;color:white;max-width:100%}
 #cosmos8 h2{margin:8px 0;letter-spacing:-1px}
 #cosmos8 p,#cosmos8 label{display:block;font-size:14px;margin:8px 0;line-height:1.5;color:#c7d1eb}
 #cosmos8 output{display:block;color:#f9d596;font-size:13px;min-height:18px}
 #cosmos8 .row8{border-bottom:1px solid #778aba33;display:flex;align-items:center;justify-content:space-between;gap:7px;padding:6px 0;font-size:14px}
 #cosmos8 .row8 button{border:0;background:none;color:#8ae8ff;text-align:left}
 #cosmos8 article{max-height:350px;overflow:auto}
 #cosmos8 button:disabled{opacity:.6}
 @media(max-width:990px){#pass8{left:4%;right:auto;top:max(10%,65px);padding:7px;font-size:12px}#station{top:max(10%,65px)}}
 @media(max-width:640px){#cosmos8{padding:14px}#cosmos8 section{display:block}#cosmos8 canvas{max-height:224px;object-fit:contain}#cosmos8 button{font-size:12px;padding:8px}header{flex-wrap:wrap}#cosmos8 article{max-height:235px}}
 </style><button style="float:right" aria-label="Close passport">×</button><small>NEXORA / 0.8</small>
 <h2>Every human leaves a star.</h2><nav></nav><output role="status"></output>
 <section><div><canvas width="660" height="570" aria-label="Rotating world"></canvas><p id="caption8"></p></div><div id="body8"></div></section>`
 const q=s=>d.querySelector(s),box=q('#body8'),cv=q('canvas'),g=cv.getContext('2d'),notice=q('output')
 const regions={AL:[41,20],XK:[43,21],MK:[42,22],ME:[43,19],GR:[39,22],IT:[42,13],DE:[51,10],CH:[47,8],AT:[48,14],GB:[54,-2],IE:[53,-8],FR:[47,2],ES:[40,-4],PT:[39,-8],NL:[52,5],BE:[51,4],DK:[56,10],HR:[45,16],BA:[44,18],RS:[44,21],SI:[46,15],BG:[43,25],RO:[46,25],HU:[47,19],CZ:[50,15],PL:[52,20],SK:[49,19],UA:[49,32],NO:[62,10],SE:[62,16],FI:[64,26],IS:[65,-19],TR:[39,35],RU:[58,90],US:[39,-98],CA:[55,-106],MX:[23,-102],BR:[-10,-53],AR:[-35,-64],CO:[4,-74],CL:[-32,-71],PE:[-10,-76],VE:[7,-66],CU:[22,-79],MA:[32,-6],EG:[27,30],TN:[34,9],DZ:[28,2],NG:[9,8],KE:[0,38],GH:[8,-2],ZA:[-30,25],ET:[9,40],IL:[31,35],SA:[24,45],AE:[24,54],IR:[32,54],IN:[21,78],PK:[30,70],BD:[24,90],CN:[35,105],JP:[37,138],KR:[36,128],ID:[-3,115],PH:[12,122],TH:[15,101],SG:[1,104],VN:[16,107],MY:[4,102],AU:[-25,134],NZ:[-42,173]}
 const names=new Intl.DisplayNames(['en'],{type:'region'})
 let token,shared=location.hash.slice(7),tab=0,mine=null,focus,db={pilots:[],leaders:[]},busy=false,angle=-.35,frame,drag,preview,sky=[]
 if(!/^#pilot=[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(location.hash))shared=''
 try{token=localStorage.nx8key}catch{}
 const title=p=>p.alias||'Star '+p.star.slice(0,5)
 const seen=new Set(data.log.map(x=>x.domain).filter(Boolean))
 function el(tag,text,parent=box){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n
 }
 function btn(t,fn,parent=box){const b=el('button',t,parent);b.onclick=fn;return b}
 function message(t){notice.textContent=t}
 async function sync(op,extra={}){
  if(busy)return false
  busy=true
  try{
   if(op==='join'&&!token){const key=crypto.randomUUID();localStorage.nx8key=key;token=key}
   const res=await fetch('https://xsjivrquhxchkuluibjh.supabase.co/rest/v1/rpc/nx8',{
    method:'POST',headers:{apikey:'sb_publishable_r4n_LSNEzoKgp11owC5xqQ_P65UbcmO','Content-Type':'application/json'},
    body:JSON.stringify({token:token||crypto.randomUUID(),op,target:shared||null,...extra}),signal:AbortSignal.timeout(9500)})
   if(!res.ok)throw Error()
   const oldDay=db.today,oldMine=mine
   db=await res.json();mine=db.me?.star?db.me:null
   sky=db.pilots.map(p=>({p,h:hash(p.star)}))
   open.textContent='✦ Passport'+(mine&&mine.claimed!==db.today?' •':'')
   if(op==='join'&&!mine)throw Error()
   // Refresh the open passport only when visible fields change. Keep drafts intact.
   if(d.open&&tab===0&&(oldDay!==db.today||oldMine?.best!==mine?.best||
      oldMine?.claimed!==mine?.claimed||oldMine?.star!==mine?.star))render(0)
   return true
  }catch{message('Sync unavailable. Allow browser storage and try again shortly.');return false}
  finally{busy=false}
 }
 async function update(op,x){
  if(busy)return message('Syncing… Please retry in a moment.')
  message('Syncing…')
  if(await sync(op,x)){message(op==='claim'?'Daily reward collected · +25 stardust':op==='join'?'Your star is live.':'Saved to your star.');render(0)}
 }
 function share(p){
  const url=location.origin+location.pathname+'#pilot='+p.star
  navigator.clipboard.writeText(url).then(()=>message('Share link copied.'),()=>prompt('Copy this link',url))
 }
 function civil(p){
  const age=Math.max(0,Math.floor((Date.now()-Date.parse(p.born))/86400000))
  const level=Math.floor(Math.sqrt(age+p.days*2+Math.floor(p.best/100)))
  return [level,['Microbes','Ocean clans','Sky cities','Orbital guild','Starfarers'][Math.min(level,4)],100+level*level*845+age*17]
 }
 function render(i,p){
  tab=i;focus=p||mine;preview=null;box.replaceChildren()
  q('nav').replaceChildren()
  ;['Passport','Create planet','Earth live','Global top','Stars'].forEach((t,j)=>{
   btn(t,()=>{message('');render(j)},q('nav')).className=i===j?'bright':''
  })
  q('#caption8').textContent=''
  if(i===2||i===3||i===4){
   const online=db.pilots.filter(x=>x.online)
   const list=i===2?online:i===3?db.leaders:db.pilots
   el('small',i===2?'ONLINE NOW · '+online.length:i===3?'ARENA / PERSONAL BESTS':'PUBLIC STARS · '+(db.total||0))
   el('p',i===2?'Drag to rotate. Only pilots who choose a country appear on the globe.':i===3?'Best round per browser profile · community scores are unverified.':'Explore a star or visit its planet. Showing up to 300 pilots.')
   const a=el('article','')
   list.forEach((r,j)=>{
    const row=el('div','',a);row.className='row8'
    btn((i===3?(j+1)+'. ':'')+title(r),async()=>{
     shared=r.star
     if(!db.pilots.some(x=>x.star===shared))await sync('view')
     const x=db.pilots.find(x=>x.star===r.star)
     if(x)render(5,x)
    },row)
    el('span',i===3?r.best+' pts':i===2?(regions[r.region]?names.of(r.region):'Hidden'):r.planet||'✦',row)
   })
   if(!list.length)el('p',i===3?'Play Arena after claiming a star to set the first score.':'No pilots here yet.',a)
   q('#caption8').textContent='Earth live · approximate country markers · refreshes every 30s'
   return
  }
  if(!focus){
   el('small','COSMIC PASSPORT')
   el('h2','Light your first star')
   el('p','Claim a lasting star and start a civilization. Your public profile includes your star, visit time, rewards and best Arena score. Name and country are optional.')
   el('p','One profile per browser. Clearing site data loses edit access. You can still explore without joining.')
   btn('✦ Claim my star',()=>update('join')).className='bright'
   return
  }
  if(i===1){
   preview={...mine}
   const field=(t,v,max)=>{const l=el('label',t),n=el('input','',l);n.value=v;n.maxLength=max;return n}
   const n=field('Public pilot name · optional',mine.alias,16),w=field('Planet name',mine.planet,18)
   const hue=field('Atmosphere',mine.hue,3);hue.type='range';hue.max=359;hue.min=0;hue.value=mine.hue;hue.oninput=()=>preview.hue=+hue.value
   const sel=el('select','',el('label','Country on live globe  '))
   sel.add(new Option('Hidden',''))
   for(const c of Object.keys(regions).sort((a,b)=>names.of(a).localeCompare(names.of(b))))sel.add(new Option(names.of(c),c))
   sel.value=mine.region||''
   btn('Save planet',()=>{
    if(![n,w].every(v=>/^[\p{L}\p{N} _-]*$/u.test(v.value)))return message('Use letters, numbers, spaces, _ or -.')
    update('save',{label:n.value,world:w.value,color:+hue.value,country:sel.value})
   }).className='bright'
   return
  }
  const [level,stage,pop]=civil(focus)
  el('small',(i===5?'Visiting':'Pilot')+' / '+title(focus))
  el('h2',focus.planet||'Uncharted world')
  el('p',stage+' · '+pop.toLocaleString()+' life forms · Level '+level)
   el('p','This species evolves with time, rewards and Arena milestones.')
  el('p','✦ '+focus.days*25+' stardust   ·   Arena best '+focus.best)
  if(i===0){
   data.log.forEach(x=>{if(x.domain)seen.add(x.domain)})
   el('p','Stamps · Starborn'+(mine.planet?' / Creator':'')+(seen.size>=3?' / Voyager':'')+(mine.best>=100?' / Ace':'')+(mine.days>=7?' / Veteran':''))
   const claimed=mine.claimed===db.today
   btn(claimed?'✓ Claimed today':'+25 Daily reward',()=>update('claim')).disabled=claimed
  }
  btn('Share my universe ↗',()=>share(focus))
  q('#caption8').textContent='Star '+focus.star.slice(0,8)+' · Born '+focus.born.slice(0,10)+' · UTC'
 }
 const coast=[[-168,65,-142,70,-115,68,-80,72,-58,52,-81,28,-98,19,-83,9,-110,22,-124,42,-130,55],[-80,10,-64,11,-35,-7,-48,-27,-67,-56,-76,-34,-81,-6],[-17,34,10,37,33,31,51,10,32,-33,18,-35,9,-4,-16,10],[-9,36,-8,55,14,59,24,71,66,68,109,75,174,65,140,44,118,23,105,7,90,24,78,7,67,25,50,27,34,42,15,38],[113,-22,134,-12,152,-21,149,-37,117,-34],[-55,60,-70,79,-27,83,-22,67]]
 const land=[]
 for(let y=-56;y<84;y+=3)for(let x=-180;x<180;x+=3)for(const poly of coast){
  let inside=false
  for(let j=0,h=poly.length-2;j<poly.length;h=j,j+=2){
   if((poly[j+1]>y)!==(poly[h+1]>y)&&x<(poly[h]-poly[j])*(y-poly[j+1])/(poly[h+1]-poly[j+1])+poly[j])inside=!inside
  }
  if(inside)land.push([y,x])
 }
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function paint(t){
  if(!d.open)return
  frame=requestAnimationFrame(paint)
  const earth=[2,3,4].includes(tab),p=preview||focus,h=earth?204:p?.hue??263
  g.clearRect(0,0,660,570);g.save();g.translate(330,285)
  const grad=g.createRadialGradient(-90,-115,0,0,0,220)
  ;['85%','47%','13%','6%'].forEach((l,i)=>grad.addColorStop([0,.48,.9,1][i],'hsl('+h+' 80% '+l+')'))
  g.shadowColor='hsl('+h+' 85% 60%)';g.shadowBlur=45;dot(0,0,220,grad);g.shadowBlur=0
  if(earth){
   if(!drag)angle+=.002
   const project=([lat,lon],r,c)=>{
    const a=lon*Math.PI/180+angle,b=lat*Math.PI/180
    if(Math.cos(a)>0)dot(219*Math.sin(a)*Math.cos(b),-219*Math.sin(b),r,c)
   }
   land.forEach(v=>project(v,3.5,'#8affdbba'))
   for(const x of db.pilots)if(x.online&&regions[x.region]){project(regions[x.region],13+Math.sin(t/210)*4,'#ffae5280');project(regions[x.region],7,'#fff59f')}
  }else{
   g.save();g.clip()
   const seed=hash(p?.star||'nexora')
   for(let i=0;i<36;i++){
    g.fillStyle='hsla('+((h+i*3)%360)+' 94% 75% / .13)'
    g.beginPath();g.ellipse(Math.sin(i*seed+t/2300)*135,i*15-260,210,8+(seed+i*19)%22,-.25,0,7);g.fill()
   }
   if(p)for(let i=0;i<civil(p)[0]*18+4&&i<500;i++)dot(180*Math.sin(i*seed+t/5400),175*Math.cos(i*93),2,'#fff3b9')
   g.restore();g.beginPath();g.ellipse(0,0,318,65,-.32,0,Math.PI);g.strokeStyle='#ffffff88';g.lineWidth=9;g.stroke()
   dot(Math.cos(t/2400)*280,Math.sin(t/2400)*241,16,'#ffeacc')
  }
  g.restore()
 }
 cv.onpointerdown=e=>{drag={x:e.clientX};cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{if(drag){angle+=(e.clientX-drag.x)*.012;drag.x=e.clientX}}
 cv.onlostpointercapture=()=>drag=null
 function launchPassport(){if(!d.open){d.showModal();render(0);paint(performance.now())}}
 q('button').onclick=()=>d.close();d.onclose=()=>cancelAnimationFrame(frame)
 open.onclick=()=>{message('');launchPassport();if(!mine)sync('view').then(ok=>{if(ok&&d.open&&tab===0)render(0)})}
 const original=window.drawStars
 window.drawStars=t=>{
  original(t);ctx.save()
  for(const {p,h} of sky){
   const x=W*(.06+.88*(h%1000)/1000),y=H*(.22+.53*((h>>>10)%1000)/1000)
   ctx.fillStyle='hsl('+p.hue+' 95% 79%)';ctx.font='18px sans-serif';ctx.fillText('✦',x,y)
   if(p.alias&&sky.length<12&&W>700){ctx.font='12px sans-serif';ctx.fillText(p.alias,x+17,y)}
  }
  ctx.restore()
 }
 let pendingStar=shared
 async function pulse(){
  if(document.hidden)return
  if(await sync(token?'pulse':'view')){
   if(pendingStar){
    const p=db.pilots.find(r=>r.star===pendingStar)
    pendingStar=''
    launchPassport()
    if(p){message('');render(5,p)}
    else message('Shared star unavailable.')
   }else if(d.open&&[2,3,4].includes(tab))render(tab)
  }
 }
 let best=0
 addEventListener('nx8score',e=>{if(mine)best=Math.max(best,e.detail)})
 setInterval(async()=>{if(mine&&best>mine.best&&!busy)await sync('score',{score:best})},4000)
 setInterval(pulse,30000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pendingStar)pulse()})
 pulse()
})()
