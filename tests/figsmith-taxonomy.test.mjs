import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {gunzipSync} from 'node:zlib'

test('FigSmith categories account for every illustration exactly once',()=>{
 const {items,topics,originals}=JSON.parse(gunzipSync(read('dist/figsmith/library/index.bin')))
 const counts=new Map(),paths=new Set(),branches=new Set(),ids=new Set()
 function check(id,index){
  const [key,sub,topic]=topics[index]
  assert(!ids.has(id),id)
  ids.add(id)
  for(const label of [key,sub,topic])assert(label.trim()&&!/^(other|unknown|miscellaneous)$/i.test(label),id)
  counts.set(key,(counts.get(key)||0)+1)
  paths.add(JSON.stringify([key,sub,topic]))
  branches.add(JSON.stringify([key,sub]))
 }
 for(const [id,index] of Object.entries(originals))check(id,index)
 for(const [id,,index] of items)check(id,index)
 assert.equal(ids.size,77282)
 assert.equal(paths.size,topics.length)
 assert.deepEqual(topics[originals['cardiac-organoid']],['organoid','Organoids by tissue','Heart & vasculature'])
 assert.equal(topics[originals['spatial-slide']][1],'Spatial transcriptomics')
 // Read the static menu as data. Do not execute code from a downloaded app.
 const menu=read('dist/figsmith/subjects.js','utf8')
 const buttons=[...menu.matchAll(/\['(\w+)','[^']+','([\w.-]+)',(\d+)\]/g)]
 assert.equal(buttons.length,counts.size)
 for(const [,key,thumbnail,total] of buttons){
  assert(ids.has(thumbnail),thumbnail)
  assert.equal(counts.get(key),Number(total),key)
  counts.delete(key)
 }
 assert.equal(counts.size,0)
 console.log(buttons.length+' subjects, '+branches.size+' subcategories, '+paths.size+' topics')
})
