const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=process.argv[2]||'.'
const results=[]
function test(name,expect,actual){
 results.push({name,expect,actual,pass:actual===expect})
}
function env(storage={}){
 const timers={},events={},nodes=new Map()
 const gfx=new Proxy({},{get:(_,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}})
 class El{
  constructor(){this.style={setProperty(){}};this.children=[];this.textContent='';this.value='';this.open=false}
  querySelector(key){return get(key)}
  querySelectorAll(){return []}
  append(...x){this.children.push(...x);for(const el of x)if(el.id)nodes.set('#'+el.id,el)}
  replaceChildren(){this.children=[]}
  setAttribute(){} before(){} after(){} focus(){} close(){this.open=false} showModal(){this.open=true}
  click(){return this.onclick?.()} getContext(){return gfx}
 }
 function get(k){if(!nodes.has(k))nodes.set(k,new El);return nodes.get(k)}
 let ctx=vm.createContext({localStorage:storage,crypto,console,setTimeout,location:{hash:''},AbortSignal,performance,innerWidth:900,innerHeight:700,devicePixelRatio:1,requestAnimationFrame(){},cancelAnimationFrame(){},setInterval(f,n){timers[n]=f},addEventListener(t,f){events[t]=f},document:{createElement:()=>new El,querySelector:get,body:get('body'),addEventListener(){},hidden:false},fetch:async()=>Response.json({rows:[],events:[]})})
 ctx.window=ctx
 const run=code=>vm.runInContext(code,ctx)
 return {ctx,run,get,timers,events,load:file=>run(fs.readFileSync(path.join(root,file+'.js'),'utf8'))}
}
const settle=()=>new Promise(r=>setImmediate(r))
async function main(){
 let world={domain:'example.org',energy:1}
 let a=env({nexora:JSON.stringify({energy:{},log:[{id:16,domain:world.domain}]}),nexoraCloud:JSON.stringify({rows:[world],events:[]})})
 a.ctx.fetch=async()=>Response.json({rows:[world],events:[]})
 a.load('atlas');a.run('function hash(){return 1}');a.load('universe');await settle()
 test('Community planet exists after sync',16,a.run('worlds.findIndex(w=>w[1]==="example.org")'))
 test('Reopen last visited community planet','example.org',a.run('active()'))
 a.run('jump(16)');test('Explicit community jump','example.org',a.run('active()'))
 a.run('jump(0);jump(-1)');test('Wrap to last world','example.org',a.run('active()'))
 a.run('jump(0); jump(1)');test('Normal atlas navigation','nasa.gov',a.run('active()'))
 a.ctx.fetch=async(url,opt)=>{if(opt.method==='POST')return Response.json({ok:true});throw Error('temporary outage')}
 await a.run('change("unavailable.example","add")')
 a.run('travel("unavailable.example")');test('Missing destination after failed refresh keeps current world','nasa.gov',a.run('active()'))
 const later=env({nexora:JSON.stringify({energy:{},log:[{id:16,domain:world.domain}]})})
 later.ctx.fetch=async()=>Response.json({rows:[world],events:[]})
 later.load('atlas');later.run('function hash(){return 1}');later.load('universe')
 later.run('jump(1)');await settle()
 test('Manual navigation wins over late restoration','nasa.gov',later.run('active()'))
 let b=env()
 b.ctx.fetch=async()=>Response.json([{id:11,login:'one'},{id:11,login:'one'}]);b.load('stars');await settle()
 test('Duplicate stars counted once','★ 1',b.get('#stars').textContent)
 b.ctx.fetch=async()=>{throw Error('offline')};await b.run('syncStars()')
 test('Offline fallback preserves last count','★ 1',b.get('#stars').textContent)
 let c=env({nx8key:crypto.randomUUID()})
 let today='2026-12-24',person={star:crypto.randomUUID(),born:'2026-12-20',days:1,best:0,claimed:today,alias:'',planet:'',hue:150}
 let ops=[]
 c.ctx.fetch=async(url,opt)=>{
  let input=JSON.parse(opt.body);ops.push(input.op)
  if(input.op==='score')person.best=Math.max(input.score,person.best)
  return Response.json({today,me:person,pilots:[person],leaders:[],total:1})
 }
 c.run('const data={log:[]};function hash(){return 2}');c.load('passport');await settle()
 c.get('#pass8').click()
 const body=()=>c.get('#body8').children.map(x=>x.textContent).join(' ')
 test('Reward marked claimed on same day',true,body().includes('Claimed today'))
 today='2026-12-25';await c.timers[30000]()
 test('Server day change received',true,c.get('#pass8').textContent.includes('•'))
 test('Open passport switches to new reward at midnight',true,body().includes('Daily reward'))
 c.get('#cosmos8').close();c.get('#pass8').click()
 test('Reopening passport refreshes reward',true,body().includes('Daily reward'))
 c.get('#cosmos8').close();c.events.nx8score({detail:100});c.get('#pass8').click()
 await c.timers[4000]()
 test('Best score synced',100,person.best)
 test('Open passport shows latest score after sync',true,body().includes('Arena best 100'))
 c.get('#cosmos8').close();c.get('#pass8').click()
 test('Reopening shows new record and Ace',true,body().includes('Arena best 100')&&body().includes('Ace'))
 c.events.nx8score({detail:20});await c.timers[4000]()
 test('Lower scores never replace the record',1,ops.filter(x=>x==='score').length)
 let d=env({nx8key:crypto.randomUUID()})
 d.ctx.fetch=c.ctx.fetch;d.run('const data={log:[]};function hash(){return 2}')
 d.ctx.location.hash='#pilot='+person.star;d.ctx.document.hidden=true;d.load('passport');await settle()
 d.ctx.document.hidden=false;await d.timers[30000]()
 test('Shared link opened in a background tab resolves when visible',true,d.get('#body8').children.some(n=>n.textContent.startsWith('Visiting')))
 d.get('#cosmos8').close();await d.timers[30000]()
 test('A closed shared link stays closed',false,d.get('#cosmos8').open)
 const e=env({nx8key:crypto.randomUUID()})
 e.ctx.fetch=c.ctx.fetch;e.run('const data={log:[]};function hash(){return 2}')
 e.ctx.location.hash='#pilot='+person.star;e.load('passport');await settle()
 test('Normal shared link resolves',true,e.get('#body8').children.some(n=>n.textContent.startsWith('Visiting')))
 console.log(JSON.stringify(results,null,2))
 if(results.some(x=>!x.pass))process.exitCode=1
}
main().catch(e=>{console.error(e);process.exitCode=2})
