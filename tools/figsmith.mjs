// Build static data from the pinned FigSmith web packs. Never evaluate app code
// or extract tar paths to disk. The browser only needs the index and visible art.
import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {zstdDecompressSync,gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

import {classifyLibrary} from './taxonomy/index.mjs'

const names=['pack-core-hero','pack-editorial-v3']
const licenses=['CC-BY-3.0','CC-BY-4.0','CC0-1.0','US-Gov-PD']
export const packFolder='apps/web/public/packs'
export const packInputs=['v4-search-index.json','packs-manifest.json',...names.map(n=>n+'.fspack')].map(f=>packFolder+'/'+f)

function* entries(compressed,size){
 const tar=zstdDecompressSync(compressed,{maxOutputLength:410_000_000})
 assert.equal(tar.length,size)
 for(let pos=0;pos<tar.length&&tar[pos];){
  const filename=tar.toString('utf8',pos,pos+100).split('\0')[0]
  const length=parseInt(tar.toString('ascii',pos+124,pos+136),8)
  const start=pos+512
  assert(length>0&&start+length<=tar.length)
  if(filename!=='ontology_index.json')yield [filename,tar.toString('utf8',start,start+length)]
  pos=start+512*Math.ceil(length/512)
 }
}

function vector(svg,id){
 const match=svg.trim().match(/^<svg [^>]*viewBox="0 0 (\d+) (\d+)"[^>]*>([\s\S]+)<\/svg>$/)
 assert(match,'Unexpected viewBox '+id)
 const w=Number(match[1]),h=Number(match[2]),scale=120/Math.max(w,h)
 const body=match[3].replace(/ data-[\w-]+="[^"]*"/g,'')
 // Only the static shapes, effects and internal paint references in these two packs.
 assert(!/<(?!\/?(?:g|path|circle|ellipse|line|polyline|polygon|rect|defs|clipPath|linearGradient|radialGradient|stop|mask|pattern|filter|feColorMatrix|feOffset|feGaussianBlur|feFlood|feComposite|feBlend)\b)|\s(?:on[\w-]+|[\w:-]*href|src|xml:base)\s*=|url\s*\((?!#[\w.-]+\))|javascript:|@import|<\!|&|\\/i.test(body),'Unexpected SVG content '+id)
 assert(!/\sstyle=(?!"mix-blend-mode:[a-z-]+;isolation:(?:isolate|auto)")/.test(body),'Unexpected SVG style '+id)
 return '<g transform="translate('+(120-w*scale)/2+' '+(120-h*scale)/2+') scale('+scale+')">'+body+'</g>'
}

export function buildLibrary(source,destination){
 const load=name=>read(join(source,name))
 const manifest=JSON.parse(load('packs-manifest.json'))
 const index=JSON.parse(load('v4-search-index.json'))
 assert.deepEqual(index.packs,names)
 assert.deepEqual(index.licenses,licenses)
 assert.equal(index.items.length,77020)
 const rows=new Map(index.items.map(row=>[row[0],row]))
 assert.equal(rows.size,77020)
 const collections=new Map()
 mkdirSync(destination,{recursive:true})
 let part=0,bytes=0,chunk=[]
 const save=(file,data)=>write(join(destination,file+'.bin'),gzipSync(JSON.stringify(data),{level:6}))
 function flush(){
  if(!chunk.length)return
  save(part++,chunk)
  bytes=0;chunk=[]
 }
 for(const pack of manifest.packs){
  assert(names.includes(pack.id))
  const compressed=load(pack.id+'.fspack')
  assert.equal(createHash('sha256').update(compressed).digest('hex'),pack.sha256)
  let meta
  for(const [path,text] of entries(compressed,pack.uncompressed_tar_bytes)){
   if(path==='manifest.v1.json'){
    meta=new Map(JSON.parse(text).icons.map(m=>[m.svg_path,m]))
    assert.equal(meta.size,pack.iconCount)
    continue
   }
   const m=meta.get(path)
   assert(m&&/^[\w.-]+$/.test(m.id),path)
   const row=rows.get(m.id)
   assert(row&&index.packs[row[3]]===pack.id&&licenses[row[4]]===m.spdx,m.id)
   const c=m.collection
   if(!collections.has(c))collections.set(c,collections.size)
   const svg=vector(text,m.id)
   const credit=m.spdx==='CC0-1.0'?null:[m.author,m.source_url,m.modifications_history]
   if(credit)assert(m.author&&m.source_url)
   row.push(part,collections.get(c))
   chunk.push([m.id,svg,credit])
   bytes+=svg.length
   if(bytes>=96000||chunk.length>=32)flush()
   rows.delete(m.id);meta.delete(path)
  }
  assert.equal(meta.size,0)
 }
 flush()
 assert.equal(rows.size,0)
 assert(part<19000)
 save('index',classifyLibrary({...index,collections:[...collections.keys()],parts:part}))
 console.log('Packed '+index.items.length+' FigSmith icons in '+part+' on-demand files')
}
