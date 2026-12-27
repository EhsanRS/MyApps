import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
const config=JSON.parse(readFileSync('wrangler.json','utf8'))
const binding=config.d1_databases[0]
export function wrangler(args,json=false){
 const result=execFileSync(process.execPath,['node_modules/wrangler/bin/wrangler.js',...args],{
  encoding:'utf8',stdio:['inherit',json?'pipe':'inherit','inherit'],
  env:{...process.env,WRANGLER_SEND_METRICS:'false',WRANGLER_HIDE_BANNER:'true'}
 })
 if(json)return JSON.parse(result)
}
export function configure(create){
 const name=binding.database_name
 const lookup=()=>wrangler(['d1','list','--json'],true).find(row=>row.name===name)
 let db=lookup()
 if(!db&&create){
  wrangler(['d1','create',name,'--jurisdiction','eu','--update-config=false'])
  db=lookup()
 }
 if(!db?.uuid)throw Error('Missing database. Check your Cloudflare account and D1 permissions.')
 binding.database_id=db.uuid
 binding.jurisdiction='eu'
 writeFileSync('wrangler.local.json',JSON.stringify(config,null,2))
 const jurisdiction=db.jurisdiction??wrangler(['d1','info','DB','--config','wrangler.local.json','--json'],true).jurisdiction
 if(jurisdiction!=='eu')throw Error('Expected an EU D1 database. Verify the existing database before proceeding.')
}
