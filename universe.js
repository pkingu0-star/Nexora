const endpoint='https://xsjivrquhxchkuluibjh.supabase.co/functions/v1/universe'
const storageKey=endpoint?'nexoraCloud':'nexoraLocal'
const station=document.createElement('dialog'),launch=document.createElement('button')
launch.id='station';launch.textContent=endpoint?'Connecting…':'✦ Universe · Local'
document.body.append(station,launch)
station.innerHTML=`<form method="dialog"><button style="float:right">×</button></form>
<small>Mission control / 0.6</small><h2>Universe</h2><p id="pilot"></p>
<div id="actions"></div><p id="notice" role="status"></p><section></section>`
const section=station.querySelector('section'),notice=$('#notice')
if(endpoint)data.energy={}
let model={rows:[],events:[]},pilot='Pilot-'+crypto.randomUUID().slice(0,8),syncing=false
try{model=JSON.parse(localStorage[storageKey]||'null')||model;pilot=localStorage.nexoraPilot||pilot;localStorage.nexoraPilot=pilot}catch{}
function saveModel(){try{localStorage[storageKey]=JSON.stringify(model)}catch{notice.textContent='Storage unavailable'}}
function active(){return worlds[id][1]}
// Community worlds arrive after the static atlas. Restore by domain once,
 // unless the pilot has already navigated while the first request was pending.
let resumeEntry=data.log[0]
let indexed=new Map()
function details(d=active()){return indexed.get(d)}
function integrate(){
 indexed=new Map(model.rows.map(r=>[r.domain,r]))
 const byDomain=new Map(worlds.map((w,j)=>[w[1],j]))
 for(let row of model.rows){
 let j=byDomain.get(row.domain)??-1
 if(j<0)j=worlds.push([row.domain.split('.')[0],row.domain,'Frontier','Community discovery. Check the address before leaving Nexora.',hash(row.domain)%360])-1
 if(row.hue!=null&&row.hue!==worlds[j][4]){worlds[j][4]=row.hue;cache.delete(j)}
 if(endpoint)data.energy[j]=Math.min(row.energy,12)
 }
 if(resumeEntry){
  const j=worlds.findIndex(w=>w[1]===resumeEntry.domain)
  if(j>=0&&data.log[0]===resumeEntry)id=j
  if(j>=0||data.log[0]!==resumeEntry)resumeEntry=null
 }
 show();let row=details()
 $('#visit').disabled=!!row?.dead;$('#boost').disabled=!!row?.dead||(!endpoint&&data.energy[id]>=12)
 if(row?.dead)$('#about').textContent='Black hole · Signal lost. Open Fossils for history.'
 else if(endpoint)$('#boost').textContent='✧ Energize'
}
function add(tag,text,parent=section){
 let el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
function button(text,fn,parent){
 let b=add('button',text,parent)
 b.onclick=async()=>{b.disabled=true;notice.textContent='';try{await fn()}catch(e){notice.textContent=e.message}finally{b.disabled=false}}
 return b
}
function input(label){let a=add('input','');a.placeholder=label;a.setAttribute('aria-label',label);return a}
function travel(domain){
 const target=worlds.findIndex(w=>w[1]===domain)
 if(target<0){notice.textContent='Planet not synced yet. Refresh and try again.';return}
 jump(target);station.close()
}
function logLocal(d,kind){
 model.events.unshift({domain:d,kind,at:new Date().toISOString()});saveModel();burst=performance.now()+2500
}
async function api(path='',options={}){
 let res=await fetch(endpoint+path,{signal:AbortSignal.timeout(10000),...options})
 let body=await res.json();if(!res.ok)throw Error(body.error||'Connection failed');return body
}
async function refresh(){
 if(!endpoint||syncing)return
 syncing=true
 try{
 let snap=await api()
 while(snap.rows.length%500===0&&snap.rows.length&&snap.rows.length<100000){let page=await api('?offset='+snap.rows.length);if(!page.rows.length)break;snap.rows.push(...page.rows)}
 if(model.events[0]?.id&&model.events[0].id!==snap.events[0]?.id)burst=performance.now()+3000
 model=snap;saveModel();integrate();launch.textContent='● Universe · Shared'
 if(station.open&&view==='Events')events()
 }catch{launch.textContent='Universe · Offline'}finally{syncing=false}
}
async function change(domain,action,extra={}){
 if(endpoint){
 await api('',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({domain,action,alias:pilot,...extra})})
 while(syncing)await new Promise(done=>setTimeout(done,100))
 await refresh();return
 }
 let row=details(domain),lost=false
 if(action==='add'||action==='scan'||action==='color'){
 let txt=action==='color'
 let res=await fetch('https://dns.google/resolve?type='+(txt?'TXT&name=_nexora.':'A&name=')+domain,{signal:AbortSignal.timeout(6000)})
 let result=await res.json()
 if(txt){
 let proof=await ownership(domain)
 if(!result.Answer?.some(r=>r.data.replaceAll('"','')===proof.txt))throw Error('TXT record not found yet.')
 }else if(action==='scan'&&row&&result.Status===3)lost=true
 else if(result.Status!==0||!result.Answer?.length)throw Error('No confirmed DNS signal. Try again later.')
 }
 if(!row){row={domain,explorer:pilot,discovered:new Date().toISOString()};model.rows.push(row);logLocal(domain,'Discovery')}
 if(action==='color'){row.hue=extra.hue;logLocal(domain,'Owner changed spectrum')}
 if(action==='energy')logLocal(domain,data.energy[id]===12?'Supernova':'Energy pulse')
 if(action==='scan'){
 if(lost){
 if(!row.missing_since){row.missing_since=Date.now();logLocal(domain,'Signal lost')}
 if(!row.dead&&Date.now()-row.missing_since>=86400000){row.dead=true;logLocal(domain,'Black hole')}
 }else if(row.missing_since){row.dead=false;row.missing_since=null;logLocal(domain,'Signal restored')}
 }
 integrate();saveModel()
}
async function ownership(d){
 let k='proof:'+d,secret=localStorage[k]||crypto.randomUUID();localStorage[k]=secret
 let raw=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(d+':'+secret))
 return {secret,txt:'nexora='+Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('')}
}
let view=''
function tab(name,fn){button(name,()=>{view=name;section.replaceChildren();return fn()},$('#actions'))}
function events(){
 section.replaceChildren()
 if(!model.events.length)add('p','Explore or energize a planet to start the timeline.')
 for(let e of model.events.slice(0,40))button(e.kind+' · '+e.domain+' · '+new Date(e.at).toLocaleString(),()=>travel(e.domain))
}
function discover(){
 add('p','Enter a public domain. DNS checks use Google Public DNS. A working address does not guarantee a safe site.')
 let field=input('example.org')
 button('Discover planet',async()=>{
 let d=field.value.trim().toLowerCase()
 if(d.length>253||!/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d))throw Error('Use a domain without https:// or a path.')
 await change(d,'add');travel(d)
 })
}
async function fossils(){
 let d=active(),r=details()
 add('p',d+' · '+(r?'First discovery by '+r.explorer+' · '+new Date(r.discovered).toLocaleString():'Uncharted'))
 add('p',r?.dead?'Black hole':r?.missing_since?'Signal lost. Check again after 24 hours.':'Two NXDOMAIN results 24 hours apart mark a black hole.')
 button('Check DNS',async()=>{await change(d,'scan');section.replaceChildren();await fossils();notice.textContent='Check complete'})
 for(let x of model.rows.filter(x=>x.dead))button('◉ '+x.domain,()=>travel(x.domain))
 let history=endpoint?await api('?history='+d):model.events.filter(e=>e.domain===d)
 if(view==='Fossils')for(let e of history.slice(0,100))add('p',new Date(e.at).toLocaleString()+' · '+e.kind)
}
async function owner(){
 let d=active(),proof=await ownership(d)
 if(view!=='Owner')return
 add('p','Publish this DNS TXT record at _nexora.'+d+'. Keep this browser’s storage to retain your proof.')
 let field=input('TXT');field.readOnly=true;field.value=proof.txt;field.onclick=()=>field.select()
 let slider=input('Hue');slider.type='range';slider.max=359;slider.value=worlds[id][4]
 slider.oninput=()=>slider.style.accentColor='hsl('+slider.value+' 90% 65%)';slider.oninput()
 button('Verify DNS & apply hue',async()=>{await change(d,'color',{secret:proof.secret,hue:+slider.value});station.close()})
}
// Multinomial naive Bayes with a small bilingual training set.
function guide(){
 add('p','Nexora AI · Local topic classifier. Ask for a destination in English or Albanian.')
 let field=input('Ku mund të mësoj programim?'),out=add('div','')
 button('Find my route',()=>{
 let sets={Code:'programim kod zhvillim javascript python web programming coding developer software',Science:'shkencë hapësirë yje planet astronomi fizikë space astronomy research physics',Design:'art dizajn grafik animacion modelim design graphics animation interface',Knowledge:'histori libra mësim matematikë learn books school history math education'}
 let words=s=>s.toLowerCase().match(/[\p{L}0-9]+/gu)||[],q=words(field.value)
 let corpus=Object.entries(sets).map(([k,v])=>[k,words(v+' '+worlds.filter(w=>w[2]===k).map(w=>w.join(' ')).join(' '))])
 let vocab=new Set(corpus.flatMap(e=>e[1]))
 let terms=q.filter(t=>vocab.has(t)&&t.length>2)
 let scores=corpus.map(([k,t])=>[k,terms.reduce((sum,x)=>sum+Math.log((1+t.filter(y=>y===x).length)/(vocab.size+t.length)),0)]).sort((a,b)=>b[1]-a[1])
 out.replaceChildren()
 let sector=scores[0][0]
 add('p',terms.length?'Suggested sector · '+sector:'Try space, code, art or history.',out)
 if(terms.length)for(let w of worlds.filter(w=>w[2]===sector&&!details(w[1])?.dead))button(w[0]+' · '+w[3],()=>travel(w[1]),out)
 })
}
tab('AI guide',guide);tab('Discover',discover);tab('Events',events);tab('Fossils',fossils);tab('Owner',owner)
launch.onclick=()=>{
 $('#pilot').textContent=pilot+' · '+active()+(endpoint?' · Public activity':' · Local activity only')
 station.showModal();$('#actions button').click()
}
integrate()
if(endpoint){refresh();setInterval(()=>{if(!document.hidden)refresh()},10000)}


