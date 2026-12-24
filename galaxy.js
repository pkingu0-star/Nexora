;(()=>{
 const modal=document.createElement('dialog')
 modal.id='galaxy'
 modal.innerHTML=`<form method="dialog"><button aria-label="Close map">×</button></form>
 <small>NEXORA / 0.5</small><h2>Galaxy map</h2>
 <div class="tools"><input type="search" placeholder="Find a planet or sector" aria-label="Filter map"><button id="saved">♡ Saved</button><button id="pulse">Activity</button></div>
 <div id="chart"><div id="orbits"><div id="core"></div></div><div id="readout"><small id="mapLabel"></small><h3></h3><p></p><div id="controls"><button class="bright">Jump →</button><button id="pin">♡ Save</button></div><div id="feed"></div></div></div>
 <div id="paging"><button aria-label="Previous page">←</button><span></span><button aria-label="Next page">→</button></div>`
 document.body.append(modal)
 const q=s=>modal.querySelector(s),field=q('input'),disc=q('#orbits')
 let favorites=new Set(),selected=id,page=0,only=false,activity=false,stamp=''
 try{favorites=new Set(JSON.parse(localStorage.nexoraPins||'[]'))}catch{}
 const launchMap=document.createElement('button')
 launchMap.id='mapOpen';launchMap.textContent='◎ Map';launchMap.title='Galaxy map (M)'
 $('#log').before(launchMap)
 function inspect(){
 let [name,domain,sector,desc]=worlds[selected],row=details(domain)
 q('#mapLabel').textContent=sector+' · '+(row?.dead?'Black hole':(row?.energy||0)+' energy')
 q('h3').textContent=name
 q('#readout p').textContent=domain+' — '+desc
 q('#pin').textContent=favorites.has(domain)?'♥ Saved':'♡ Save'
 q('#pin').setAttribute('aria-pressed',favorites.has(domain))
 for(let dot of disc.querySelectorAll('button'))dot.setAttribute('aria-pressed',+dot.value===selected)
 }
 function paint(){
 const terms=field.value.trim().toLowerCase()
 let ids=worlds.map((_,j)=>j).filter(j=>(!only||favorites.has(worlds[j][1]))&&worlds[j].slice(0,3).join(' ').toLowerCase().includes(terms))
 let count=Math.max(1,Math.ceil(ids.length/16));page=Math.min(page,count-1)
 const shown=ids.slice(page*16,page*16+16)
 if(!shown.includes(selected))selected=shown[0]??id
 disc.querySelectorAll('button').forEach(b=>b.remove())
 q('#core').textContent=ids.length?ids.length+'\nworlds':'No match'
 q('#readout').hidden=!shown.length
 q('#saved').setAttribute('aria-pressed',only)
 q('#pulse').setAttribute('aria-pressed',activity)
 shown.forEach((j,k)=>{
 const [name,d,,,hue]=worlds[j],r=details(d),inner=k<6
 const a=2*Math.PI*(inner?k/6:(k-6)/10)-Math.PI/2
 const b=document.createElement('button')
 b.className='orb';b.value=j;b.title=d
 b.style.left=50+(inner?22:41)*Math.cos(a)+'%'
 b.style.top=50+(inner?22:41)*Math.sin(a)+'%'
 b.style.setProperty('--tint','hsl('+hue+' 83% 69%)')
 b.classList.toggle('dark',!!r?.dead)
 b.textContent=(favorites.has(d)?'♥ ':'')+name
 b.onclick=()=>{selected=j;inspect()}
 disc.append(b)
 })
 inspect()
 q('#paging').hidden=count===1
 q('#paging span').textContent=(page+1)+' / '+count
 const feed=q('#feed');feed.replaceChildren();feed.hidden=!activity
 if(activity){
 add('small','Recent events',feed)
 for(const e of model.events.slice(0,12)){
 let j=worlds.findIndex(w=>w[1]===e.domain);if(j<0)continue
 const b=add('button',e.kind+' · '+e.domain+' · '+new Date(e.at).toLocaleTimeString(),feed)
 b.onclick=()=>{only=false;field.value='';selected=j;page=Math.floor(j/16);paint()}
 }
 if(!model.events.length)add('p','No recorded events yet.',feed)
 }
 }
 q('#pin').onclick=()=>{
 let d=worlds[selected][1]
 if(favorites.has(d))favorites.delete(d);else favorites.add(d)
 try{localStorage.nexoraPins=JSON.stringify([...favorites])}catch{q('#saved').title='Session only'}
 paint()
 }
 q('#controls button').onclick=()=>{modal.close();jump(selected)}
 q('#saved').onclick=()=>{only=!only;page=0;paint()}
 q('#pulse').onclick=()=>{activity=!activity;paint()}
 field.oninput=()=>{page=0;paint()}
 q('#paging button').onclick=()=>{page=Math.max(0,page-1);paint()}
 q('#paging button:last-child').onclick=()=>{page++;paint()}
 launchMap.onclick=()=>{only=false;field.value='';selected=id;page=Math.floor(id/16);paint();modal.showModal()}
 document.addEventListener('keydown',e=>{if(e.key==='m'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]'))launchMap.click()})
 setInterval(()=>{let next=worlds.length+'-'+model.events[0]?.id;if(modal.open&&next!==stamp){stamp=next;paint()}},1500)
})()

