const repo='https://github.com/pkingu0-star/Nexora'
const starButton=document.createElement('button')
starButton.id='stars'
document.querySelector('header').append(starButton)
const starPanel=document.createElement('dialog')
starPanel.innerHTML='<form method="dialog"><button style="float:right">×</button></form><small>NEXORA / 0.2</small><h2>Community stars</h2><p></p><a target="_blank" rel="noopener" style="color:#80f5df" href="'+repo+'">★ Star Nexora on GitHub ↗</a><div style="max-height:40vh;overflow:auto;margin-top:18px"></div>'
document.body.append(starPanel)
let stars=[],last=0,busy=false,burst=0
try{let cached=JSON.parse(localStorage.nexoraStars);stars=cached.stars;last=cached.last}catch{}
function hash(s){let h=2166136261;for(let c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function renderStars(message){
 starButton.textContent='★ '+(last?stars.length:'…')
 starButton.title='Community stars'
 starPanel.querySelector('p').textContent=message+(last?' · '+new Date(last).toLocaleString():'')
 let box=starPanel.querySelector('div');box.replaceChildren()
 for(let s of stars){
 let a=document.createElement('a');a.textContent='✦  @'+s.login;a.href='https://github.com/'+encodeURIComponent(s.login);a.target='_blank';a.rel='noopener';a.style.cssText='display:block;color:#ffe5a0;padding:8px';box.append(a)
 }
}
async function syncStars(){
 if(busy||document.hidden)return
 busy=true
 try{
 let all=new Map()
 for(let page=1;;page++){
 let res=await fetch('https://api.github.com/repos/pkingu0-star/Nexora/stargazers?per_page=100&page='+page,{signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error()
 let batch=await res.json()
 for(let {id,login} of batch)all.set(id,{id,login})
 if(batch.length<100)break
 }
 let old=new Set(stars.map(s=>s.id))
 if([...all.keys()].some(k=>!old.has(k)))burst=performance.now()+3000
 stars=[...all.values()];last=Date.now()
 try{localStorage.nexoraStars=JSON.stringify({stars,last})}catch{}
 renderStars(stars.length?'One sun for every GitHub stargazer.':'Be the first to light up this universe.')
 }catch{renderStars(last?'Showing saved stars. GitHub is unavailable.':'GitHub unavailable. Retrying in five minutes.');if(!last)starButton.textContent='★ ?'}
 finally{busy=false}
}
function drawStars(t){
 ctx.save();ctx.fillStyle='#ffdf84';ctx.textAlign='center';ctx.font='12px system-ui'
 for(let s of stars){
 let h=hash(String(s.id)),x=W*(.08+.84*(h%10000)/10000),y=H*(.14+.047*((h>>>16)%100)/100)
 let r=4+Math.sin(h+t/520)+Math.max(0,burst-t)/350
 ctx.shadowBlur=14;ctx.shadowColor='#ffb43d'
 ctx.beginPath()
 for(let i=0;i<8;i++){let a=i*Math.PI/4,d=i%2?r*.29:r*1.6;ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}
 ctx.fill()
 if(stars.length<=4&&W>760)ctx.fillText('@'+s.login,x,y-13)
 }
 ctx.restore()
}
starButton.onclick=()=>{starPanel.showModal();if(Date.now()-last>60000)syncStars()}
renderStars(last?'Saved constellation':'Checking GitHub…')
syncStars();setInterval(syncStars,300000)
document.addEventListener('visibilitychange',()=>{if(Date.now()-last>300000)syncStars()})
