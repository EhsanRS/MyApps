import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync as read,existsSync} from 'node:fs'
import worker,{validate} from '../src/worker.js'
const sql=new DatabaseSync(':memory:')
sql.exec(read('schema.sql','utf8'))
const DB={prepare(text){return {bind(...args){return {run(){return sql.prepare(text).run(...args)}}},run(){return sql.prepare(text).run()}}}}
const origin='https://apps.biomeders.nl'
const send=(data,extra={},db=DB)=>worker.fetch(new Request(origin+'/api/count',{method:'POST',headers:{Origin:origin,'Content-type':'application/json','content-length':String(JSON.stringify(data).length),...extra},body:JSON.stringify(data)}),{DB:db}).then(r=>r.status)
test('only bounded counters can enter D1',async()=>{
 for(const bad of [{app:'relay',counts:{text:1}},{app:'hub',counts:{mic:1}},{app:'relay',counts:{open:'text'}},{app:'relay',counts:{tab:1.5}},{app:'relay',counts:{open:-1}},{app:'relay',counts:{open:1},id:'test'},{app:'relay',counts:{open:999999}}])assert.equal(validate(bad),false)
 const a={app:'relay',counts:{mic:2,open:1}}
 assert.equal(await send(a,{Origin:'https://example.net'}),403)
 assert.equal(await send(a,{DNT:'1'}),204)
 assert.equal(await send(a,{'Sec-GPC':'1'}),204)
 assert.equal(await send(a,{'content-length':'9000'}),413)
 assert.equal(await send(a,{},null),503)
 assert.equal(await send(a),204)
 assert.equal(await send({app:'relay',counts:{open:3,tab:1}}),204)
 assert.deepEqual(sql.prepare('SELECT counts FROM totals').all().map(row=>JSON.parse(row.counts)),[{mic:2,open:4,tab:1}])
 sql.exec("INSERT INTO totals(day,app) VALUES ('2001-01-01','hub')")
 await worker.scheduled(null,{DB})
 assert.equal(sql.prepare('SELECT count(*) n FROM totals').get().n,1)
})
test('directory and app paths are separate from private assets',()=>{
 assert.match(read('dist/index.html','utf8'),/href="\/relay\/"/)
 assert.match(read('dist/relay/index.html','utf8'),/data-app="relay"/)
 assert(existsSync('dist/relay/audio.js'))
 for(const f of ['.private','node_modules','wrangler.json','tools','src','sites','schema.sql'])assert(!existsSync('dist/'+f))
})
test('CytoCount ships only runtime files and reports only common counters',()=>{
 assert.match(read('dist/index.html','utf8'),/href="\/cytocount\/"/)
 assert.match(read('dist/cytocount/index.html','utf8'),/data-app="cytocount"/)
 assert.match(read('dist/cytocount/license.txt','utf8'),/2026 James Hyojae Lee/)
 assert(existsSync('dist/cytocount/engine/worker.js'))
 assert(!existsSync('dist/cytocount/tests'))
 assert(!existsSync('dist/cytocount/engine/test_contract.mjs'))
 assert(validate({app:'cytocount',counts:{open:1,load_fast:1}}))
 for(const key of ['sampleName','image','result','sample','mic']){
  assert(!validate({app:'cytocount',counts:{[key]:1}}))
 }
})
test('FigSmith publishes only the simplified editor and common counters', async()=>{
 assert.match(read('dist/index.html','utf8'),/href="\/figsmith\/"/)
 assert.match(read('dist/figsmith/index.html','utf8'),/data-app="figsmith"/)
 assert.match(read('dist/figsmith/license.txt','utf8'),/James Lee/)
 assert(!existsSync('dist/figsmith/corpus'))
 const {assets,byId,search}=await import('../dist/figsmith/library.js')
 assert.equal(byId.size,assets.length)
 for(const term of ['cardiac','organoid','DNA','spatial transcriptomics','microscope']){
  assert(search(term).length>0,term)
 }
 assert(validate({app:'figsmith',counts:{open:1,load_fast:1}}))
 assert(!validate({app:'figsmith',counts:{figure:1}}))
})
test('Full FigSmith index is deduplicated and every on-demand block is available',async()=>{
 const {gunzipSync}=await import('node:zlib')
 const block=id=>JSON.parse(gunzipSync(read('dist/figsmith/library/'+id+'.bin')))
 const index=block('index')
 const {assets}=await import('../dist/figsmith/library.js')
 const ids=new Map(index.items.map(r=>[r[0],r[6]]))
 assert.equal(ids.size,77020)
 assert.equal(new Set([...ids.keys(),...assets.map(a=>a.id)]).size,77282)
 assert(index.parts<19000)
 let attributed=0
 for(let part=0;part<index.parts;part++){
  for(const [id,svg,credit] of block(part)){
   assert.equal(ids.get(id),part)
   assert(svg.startsWith('<g transform='))
   if(credit)attributed++
   ids.delete(id)
  }
 }
 assert.equal(ids.size,0)
 assert.equal(attributed,1700)
})
