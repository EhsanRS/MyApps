import assert from 'node:assert/strict'
import chemistry from './chemistry.mjs'
import core from './core.mjs'
import expansion from './expansion.mjs'
import curated from './curated.json' with {type:'json'}

// Every unique illustration has one primary path. Intern these paths so
// the browser can filter by subject without unpacking any artwork.
export function classifyLibrary(index){
 const manual=new Map(),topics=[],keys=new Map(),unmapped=[]
 function keyFor(path){
  const key=JSON.stringify(path)
  if(!keys.has(key)){
   keys.set(key,topics.length)
   topics.push(path)
  }
  return keys.get(key)
 }
 for(const [category,sub,topic,ids] of curated){
  const path=[category,sub,topic]
  for(const id of ids){
   assert(!manual.has(id),'Repeated icon '+id)
   manual.set(id,path)
  }
 }
 for(const row of index.items){
  const [id,name,,pack,,tags,,source]=row
  const classify=pack===1?expansion:id.startsWith('fs_ed_chm_')?chemistry:core
  const path=manual.get(id)??classify({id,name,collection:index.collections[source],tags})
  manual.delete(id)
  if(!Array.isArray(path)||path.length!==3||!path.every(p=>typeof p==='string'&&p.trim()&&!/undefined|^other$|^misc/i.test(p))){
   unmapped.push([id,name,path])
   continue
  }
  row[2]=keyFor(path)
 }
 assert.equal(unmapped.length,0,'Missing paths '+unmapped.length+' '+JSON.stringify(unmapped.slice(0,12)))
 assert.equal(manual.size,262,'Unexpected number of original illustrations')
 const originals=Object.fromEntries(Array.from(manual,([id,path])=>[id,keyFor(path)]))
 console.log('Classified '+(index.items.length+manual.size)+' illustrations in '+topics.length+' topics')
 return {...index,topics,originals}
}
