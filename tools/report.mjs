import {configure,wrangler} from './cloud.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const example=process.argv.includes('--example')
let rows=[]
if(example){
 for(let ago=0;ago<30;ago++){
  const day=new Date(Date.now()-ago*86400000).toISOString().slice(0,10)
  const n=Math.round(36+14*Math.cos(ago*1.6)+30-ago)
  rows.push({day,app:'hub',counts:{open:n+19,launch:n-3,load_fast:n,load_mid:17,load_slow:2}})
  rows.push({day,app:'relay',counts:{open:n,capture_attempt:n-10,mic:10,tab:n-21,capture_failed:1,live:n-17,clips:6,capture_finished:n-12,capture_seconds:n*400,chat_ok:n+12,chat_failed:2,edits:8,translated:n*24,exports:5,copies:18,load_fast:n-8,load_mid:6,load_slow:2,first_fast:n-31,first_mid:14,first_slow:4,reconnect:2}})
 }
}else{
 configure(false)
 const sql="SELECT day,app,counts FROM totals WHERE day>=date('now','-89 days') ORDER BY day DESC"
 const res=wrangler(['d1','execute','DB','--config','wrangler.local.json','--remote','--command',sql,'--json'],true)
 rows=res.flatMap(q=>q.results.map(r=>({...r,counts:JSON.parse(r.counts)})))
}
const html=readFileSync('tools/dashboard.html','utf8')
 .replace('/*DATA*/',()=>JSON.stringify(rows).replaceAll('<','\\u003c'))
 .replace('<!--date-->',(example?'Illustrative data only · ':'Snapshot · ')+new Date().toISOString().slice(0,10)+' UTC')
mkdirSync('.private',{recursive:true})
const file=example?'.private/example.html':'.private/metrics.html'
writeFileSync(file,html)
console.log('Open the private report in '+file)
