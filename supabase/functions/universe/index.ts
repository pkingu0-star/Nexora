// Deploy with --no-verify-jwt. Only this function may mutate the atlas.
const base=Deno.env.get('SUPABASE_URL')+'/rest/v1/'
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET, POST, OPTIONS'}
async function db(path:string, payload?:object){
 const r=await fetch(base+path,{headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},method:payload?'POST':'GET',body:JSON.stringify(payload)})
 if(!r.ok)throw Error('Database busy or rate limit reached')
 return payload?true:r.json()
}
async function digest(s:string){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
}
Deno.serve(async req=>{
 const reply=(x:unknown,status=200)=>Response.json(x,{headers:cors,status})
 if(req.method==='OPTIONS')return new Response(null,{headers:cors})
 try{
 if(req.method==='GET'){
  const params=new URL(req.url).searchParams
  const offset=Math.max(0,parseInt(params.get('offset')||'0')||0)
  const site=params.get('history')
  if(site && /^[a-z0-9.-]{1,253}$/.test(site))return reply(await db('nexora_events?domain=eq.'+site+'&order=id.desc&limit=100&offset='+offset))
  const rows=await db('nexora_worlds?order=discovered,domain&limit=500&offset='+offset)
  return reply({rows,events:offset?[]:await db('nexora_events?order=id.desc&limit=40')})
 }
 if(req.method!=='POST'||Number(req.headers.get('content-length'))>2048)return reply({},400)
 const {domain:d,action,secret,hue,alias}=await req.json()
 if(typeof d!=='string'||d.length>253||!/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d)||!['add','energy','color','scan'].includes(action))return reply({error:'Invalid domain or action'},400)
 let op=action
 if(action==='color'){
 if(!Number.isInteger(hue)||hue<0||hue>359||!/^[-a-f0-9]{36}$/.test(secret))return reply({},400)
 const proof='nexora='+await digest(d+':'+secret)
 const records=await Deno.resolveDns('_nexora.'+d,'TXT')
 if(!records.some(r=>r.join('')===proof))return reply({error:'DNS proof missing'},403)
 }
 if(action==='scan'||action==='add'||action==='energy'){
 const result=await fetch('https://dns.google/resolve?type=A&name='+encodeURIComponent(d),{signal:AbortSignal.timeout(5000)}).then(r=>r.json())
 if(result.Status===3&&action==='scan'){
 if(!(await db('nexora_worlds?domain=eq.'+d)).length)return reply({error:'Unknown planet'},400)
 op='missing'
 }else if(result.Status!==0||!result.Answer?.length)return reply({error:'No confirmed DNS signal'},400)
 else if(action==='scan')op='online'
 }
 const client_id=await digest(key+new Date().toISOString().slice(0,10)+(req.headers.get('x-forwarded-for')||'').split(',').pop())
 await db('rpc/nexora_change',{d,op,visitor:/^Pilot-[a-f0-9]{8}$/.test(alias)?alias:'Anonymous',color:op==='color'?hue:null,client_id})
 return reply({ok:true})
 }catch{return reply({error:'Check DNS proof, rate limit or connectivity.'},400)}
})
