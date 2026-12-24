const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d')
const worlds=[
['GitHub','github.com','Code','Discover open source projects and the people building them.',172],
['NASA','nasa.gov','Science','Explore space missions and images from orbit.',26],
['Figma','figma.com','Design','Build interfaces and prototypes together.',279],
['Wikipedia','wikipedia.org','Knowledge','Dive into the free encyclopedia.',211],
['CodePen','codepen.io','Code','Experiment with interactive web sketches.',342],
['Blender','blender.org','Design','Create open source 3D worlds.',38],
['arXiv','arxiv.org','Science','Read research from across the sciences.',193],
['MDN','developer.mozilla.org','Code','Explore the building blocks of the web.',235],
['Behance','behance.net','Design','Browse creative portfolios.',315],
['ESA','esa.int','Science','Follow European space missions.',154],
['Archive','archive.org','Knowledge','Travel through the history of the web.',22],
['Rust','rust-lang.org','Code','Learn systems programming.',4],
['Three.js','threejs.org','Code','Create graphics in the browser.',250],
['Khan Academy','khanacademy.org','Knowledge','Learn with free lessons and exercises.',168],
['CERN','home.cern','Science','Explore particle physics.',207],
['Dribbble','dribbble.com','Design','Discover visual design inspiration.',330]]
let data={energy:{},log:[]},id=0
try{data=JSON.parse(localStorage.nexora||'null')||data;id=data.log[0]?.id??0;if(!worlds[id])id=0}catch{}
function record(action){
 data.log.unshift({id,domain:worlds[id][1],action,time:Date.now()});data.log.length=Math.min(100,data.log.length)
 try{localStorage.nexora=JSON.stringify(data)}catch{$('#log').textContent='Log (session)'}
}
function show(){
 let [name,url,type,desc]=worlds[id],n=data.energy[id]||0
 $('h1').textContent=name;$('#sector').textContent='✦ '+type+' sector'
 $('#info').textContent=url;$('#about').textContent=desc
 $('#power').textContent=['Seed','Active','Ringed','Stellar'][Math.floor(n/4)]+' · '+n+'/12 energy'
 $('#meter').innerHTML=Array.from({length:12},(_,j)=>'<i style="background:'+(j<n?'#77f2de':'')+'"></i>').join('')
 $('#boost').disabled=n===12;$('#boost').textContent=n===12?'✦ Fully evolved':'✧ Energize'
 $('aside').textContent='Planet '+String(id+1).padStart(2,'0')+' / '+worlds.length
}
let start=0,rotation=0
function jump(j){if(!worlds[(j+worlds.length)%worlds.length])return;id=(j+worlds.length)%worlds.length;start=performance.now();record('Arrived');integrate();if(!details())change(active(),'add').catch(()=>{});$('dialog').close()}
function feed(action){if(details()?.dead)return;if(endpoint){change(active(),"energy").catch(()=>launch.textContent="Sync failed");record(action);return}data.energy[id]=Math.min(12,(data.energy[id]||0)+1);record(action);show();change(active(),"energy")}
$('#boost').onclick=()=>feed('Energized')
$('#visit').onclick=()=>{if(id>=16&&!confirm('Open unverified community site https://'+active()+' in a new tab?'))return;feed('Visited');window.open('https://'+worlds[id][1],'_blank','noopener,noreferrer')}
$('#prev').onclick=()=>jump(id-1);$('#next').onclick=()=>jump(id+1)
$('#warp').onclick=()=>jump(id+1+Math.floor(Math.random()*(worlds.length-1)))
onkeydown=e=>{if(!document.querySelector('dialog[open]')){if(e.key==='ArrowLeft')jump(id-1);if(e.key==='ArrowRight')jump(id+1)}}
function panel(history){
 let field=$('input'),list=$('#list')
 $('h2').textContent=history?'Flight log':'Explore planets'
 field.hidden=history;field.value=''
 field.oninput=()=>{
 list.replaceChildren()
 for(let item of history?data.log:worlds.map((_,id)=>({id}))){
 let w=worlds[item.id];if(!w||item.domain&&w[1]!==item.domain)continue
 if(!w.slice(0,4).join(' ').toLowerCase().includes(field.value.toLowerCase()))continue
 let b=document.createElement('button')
 b.textContent=w[0]+' · '+(history?item.action+' '+new Date(item.time).toLocaleString():w[2])
 b.onclick=()=>jump(item.id);list.append(b)
 }
 if(!list.children.length)list.textContent=history?'Your first jump will appear here.':'No planets found.'
 }
 field.oninput();$('dialog').showModal();if(!history)field.focus()
}
$('#search').onclick=()=>panel(false);$('#log').onclick=()=>panel(true);$('#close').onclick=()=>$('dialog').close()
show()
// Project a turbulent surface onto the visible hemisphere.
const cache=new Map()
function planet(j){
 if(typeof details==='function'&&details(worlds[j][1])?.dead){
 const hole=document.createElement('canvas');hole.width=hole.height=320
 const g=hole.getContext('2d');g.fillStyle='black';g.strokeStyle='#ffad5c';g.lineWidth=7;g.beginPath();g.arc(160,160,155,0,7);g.fill();g.stroke();return hole
 }
 if(cache.size>24)cache.delete(cache.keys().next().value)
 if(cache.has(j))return cache.get(j)
 const c=document.createElement('canvas');c.width=c.height=640
 const g=c.getContext('2d'),im=g.createImageData(640,640)
 let seed=hash(worlds[j][1]),rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const table=Float32Array.from({length:65536},rand)
 function noise(x,y){
 let a=Math.floor(x),b=Math.floor(y),k=a+b*256
 x-=a;y-=b;x*=x*(3-2*x);y*=y*(3-2*y)
 return (table[k&65535]*(1-x)+table[k+1&65535]*x)*(1-y)+(table[k+256&65535]*(1-x)+table[k+257&65535]*x)*y
 }
 let rgb=[0,120,240].map(h=>Math.max(0,Math.min(1,2*Math.cos((worlds[j][4]-h)*Math.PI/180)+1)))
 for(let p=0;p<640*640;p++){
 let x=(p%640-319.5)/320,y=((p/640|0)-319.5)/320,z=Math.sqrt(1-x*x-y*y)
 if(!z)continue
 let u=x*3+z,v=y*4+x*1.6+z*.6+j,t=noise(u,v),f=0
 for(let s=1;s<160;s*=2)f+=(noise((u+t)*s,(v+t*.75)*s)-.5)/s**.72
 let band=Math.sin(23*(v+f*.84)),cloud=Math.max(0,f+.17*band+.11*rand())
 let light=Math.max(0,-.69*x-.6*y+.35*z),rim=(1-z)**3
 for(let a=0;a<3;a++)im.data[p*4+a]=[5,9,26][a]+(rgb[a]*150+25)*(light*(.48+cloud*1.6+.16*band)+rim*1.3)+light*cloud*165+rim*50
 im.data[p*4+3]=255
 }
 g.putImageData(im,0,0);cache.set(j,c);return c
}
let W,H,X,Y,R,spots=[],sky=document.createElement('canvas')
function resize(){
 W=innerWidth;H=innerHeight;let d=Math.min(devicePixelRatio,2)
 canvas.width=W*d;canvas.height=H*d;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.scale(d,d)
 sky.width=W;sky.height=H;let g=sky.getContext('2d')
 X=W*(W>760?.625:.5);Y=H*(W>760?.49:.325);R=Math.min(W*.18,H*(W>760?.244:.124))
 g.fillStyle='#040612';g.fillRect(0,0,W,H)
 for(let i=0;i<120;i++){
 let x=Math.random()*W,y=H*.83-x*.45+Math.random()*H*.36,r=W*(.06+Math.random()*.22)
 let grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,i%2?'#5530b619':'#26499419');grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let i=0;i<W*H/350;i++){
 g.fillStyle='rgba(205,226,255,'+Math.random()*.8+')';let x=Math.random()*W,y=Math.random()*H,s=Math.random()**6*1.8+.5
 g.fillRect(x,y,s,s);if(i%80===0){g.fillRect(x-3,y,7,1);g.fillRect(x,y-3,1,7)}
 }
}
onresize=resize;resize()
function frame(now){if(document.querySelector("#flight[open]")){requestAnimationFrame(frame);return}
 ctx.drawImage(sky,0,0);spots=[];drawStars(now)
 let n=data.energy[id]||0,r=R*(.93+n*.012)*Math.min(1,.52+(now-start)/700)
 let color='hsl('+worlds[id][4]+' 90% 68%)'
 function globe(j,x,y,s){
 ctx.shadowBlur=Math.min(65,s*.55);ctx.shadowColor='hsl('+worlds[j][4]+' 80% 52%)'
 ctx.drawImage(planet(j),x-s,y-s,s*2,s*2);ctx.shadowBlur=0
 }
 for(let [dx,dy,size,k] of W>760?[[-.205,-.26,.172,1],[.205,-.275,.21,2],[.245,.14,.14,3],[-.18,.235,.12,4],[.115,.276,.094,5]]:[[-.33,-.09,.22,1],[.33,.08,.21,2]]){
 let x=X+dx*W,y=Y+dy*H+4*Math.sin(now/1800+k),j=(id+k)%worlds.length,s=R*size
 ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo(x,Y,x,y);ctx.strokeStyle='#acd6ff42';ctx.setLineDash([3,6]);ctx.stroke();ctx.setLineDash([])
 globe(j,x,y,s);ctx.fillStyle='#d5e1f8';ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillText(worlds[j][0],x,y+s+19)
 spots.push({x,y,j,s:s+21})
 }
 ctx.save();ctx.translate(X,Y);ctx.rotate(-.34)
 function rings(front){
 for(let i=0;i<(n>=8?42:3);i++){
 let a=r*(1.32+i*.008+(i===2?.24:0))
 ctx.beginPath();ctx.ellipse(0,0,a,a*.216,0,front?0:Math.PI,front?Math.PI:2*Math.PI)
 ctx.strokeStyle=color;ctx.globalAlpha=i<3?.47:.14+.2*Math.sin(i)**2;ctx.lineWidth=i<3?1:2;ctx.stroke()
 }
 ctx.globalAlpha=1
 }
 rings(false);ctx.save();ctx.rotate(.34+rotation);globe(id,0,0,r);ctx.restore();rings(true)
 for(let i=0;i<1+Math.floor(n/4);i++){
 let a=now/4100+i*1.65
 if(Math.sin(a)<0&&Math.abs(Math.cos(a))<.75)continue
 ctx.fillStyle='#fff';ctx.shadowColor=color;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(Math.cos(a)*r*1.56,Math.sin(a)*r*.337,4,0,7);ctx.fill()
 }
 ctx.restore();requestAnimationFrame(frame)
}
let drag
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(drag!=null){rotation+=(e.clientX-drag)/R;drag=e.clientX}
 canvas.style.cursor=spots.some(p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<p.s)?'pointer':'grab'
}
canvas.onpointerup=e=>{drag=null;let p=spots.find(p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<p.s);if(p)jump(p.j)}
requestAnimationFrame(frame)


