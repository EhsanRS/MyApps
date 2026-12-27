import apps from '../apps.json' with {type:'json'}

const names=new Set(['hub',...apps.map(a=>a.id)])
const common=['open','load_fast','load_mid','load_slow','js_error','visible_minutes']
const relay=['sample','capture_attempt','capture_failed','mic','tab','live','clips','capture_finished',
 'capture_seconds','first_fast','first_mid','first_slow','translated','reconnect','live_failed',
 'edits','exports','chat_ok','chat_failed','clip_failed','copies','swap','retry']
const supported={hub:[...common,'launch'],relay:[...common,...relay]}
const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
export function validate(data){
 if(!data||Object.keys(data).sort().join()!=='app,counts'||!names.has(data.app)||
    !data.counts||typeof data.counts!=='object'||Array.isArray(data.counts))return false
 const keys=Object.keys(data.counts)
 return keys.length>0&&keys.every(k=>(supported[data.app]||common).includes(k)&&
   Number.isSafeInteger(data.counts[k])&&data.counts[k]>0&&data.counts[k]<=(k==='capture_seconds'?86400:500))
}
// A validated batch increments a single UTC day/app row in one atomic statement.
export function increment(db,data,day){
 const fields=Object.keys(data.counts).map(k=>"'$."+k+"', coalesce(json_extract(counts,'$."+k+"'),0) + json_extract(excluded.counts,'$."+k+"')")
 return db.prepare('INSERT INTO totals(day,app,counts) VALUES(?,?,?) ON CONFLICT(day,app) DO UPDATE SET counts=json_set(counts,'+fields.join(',')+')')
  .bind(day,data.app,JSON.stringify(data.counts))
}
export default {
 async fetch(req,env){
  const u=new URL(req.url)
  if(u.pathname!=='/api/count'||u.search)return reply(404)
  if(req.method!=='POST')return reply(405)
  if(req.headers.get('Origin')!==u.origin)return reply(403)
  if(req.headers.get('Sec-GPC')==='1'||req.headers.get('DNT')==='1')return reply(204)
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply(415)
  if(Number(req.headers.get('content-length')??Infinity)>1536)return reply(413)
  let data
  try{data=await req.json()}catch{return reply(400)}
  if(!validate(data))return reply(400)
  try{await increment(env.DB,data,new Date().toISOString().slice(0,10)).run();return reply(204)}
  catch{return reply(503)}
 },
 async scheduled(_,env){
  await env.DB.prepare("DELETE FROM totals WHERE day < date('now','-89 days')").run()
 }
}
