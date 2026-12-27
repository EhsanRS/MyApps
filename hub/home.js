'use strict'
const $=id=>document.getElementById(id)
const paths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 star:'m12 2 3.1 6.4 7 1-5.05 4.93 1.2 7L12 18l-6.25 3.33 1.2-7L1.9 9.4l7-1z',
 plus:'M5 12h14M12 5v14',x:'M5 5l14 14M19 5 5 19',down:'m6 9 6 6 6-6',
 moon:'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 sort:'M3 6h13M3 11h9M3 16h6m9-7v12m-4-4 4 4 4-4',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',arrow:'M3 12h17m-7-7 7 7-7 7',
 external:'M5 19 19 5M6 5h13v13',sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 download:'M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5',upload:'M4 16v5h16v-5M12 15V3m-5 5 5-5 5 5'
}
function icon(name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 p.setAttribute('d',paths[name]);svg.append(p);return svg
}
document.querySelectorAll('[data-icon]').forEach(n=>n.prepend(icon(n.dataset.icon)))
const storage='biomeders.library.v1'
function validateLink(value){
 const raw=value.trim()
 const url=new URL(/^[a-z][a-z\d+.-]*:/i.test(raw)?raw:'https://'+raw)
 if(url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.')||url.href.length>1500)throw Error('Use an HTTPS address without login credentials.')
 return url.href
}
function checked(data){
 if(data.version!==1||!Array.isArray(data.links)||!Array.isArray(data.stars))throw Error('This is not a library backup.')
 const used=new Set()
 const links=data.links.map(item=>{
  if(!/^local-\d+$/.test(item.id)||used.has(item.id)||typeof item.name!=='string'||!item.name.trim()||item.name.length>54||typeof item.category!=='string'||item.category.length>36)throw Error('Invalid shortcut.')
  used.add(item.id)
  return {id:item.id,name:item.name.trim(),category:item.category,url:validateLink(item.url),mine:!!item.mine,personal:true}
 })
 return {version:1,links,stars:data.stars.filter(k=>typeof k==='string'),dark:!!data.dark,sort:['az','group'].includes(data.sort)?data.sort:'favorites'}
}
let prefs={version:1,links:[],stars:[],dark:false,sort:'favorites'},view='all',editing
try{const saved=localStorage.getItem(storage);if(saved)prefs=checked(JSON.parse(saved))}catch{$('alert').textContent='Saved shortcuts could not be loaded.'}
function save(){
 try{localStorage.setItem(storage,JSON.stringify(prefs));$('alert').textContent=''}
 catch{$('alert').textContent='Storage is unavailable. Changes will last for this tab only.'}
}
const all=()=>[...window.catalogue,...prefs.links]
const starred=a=>prefs.stars.includes(a.id)
function theme(){
 document.documentElement.classList.toggle('dark',prefs.dark)
 $('theme').replaceChildren(icon(prefs.dark?'sun':'moon'))
 $('theme').title=prefs.dark?'Light mode':'Dark mode'
 $('theme').setAttribute('aria-label',$('theme').title)
}
$('theme').onclick=()=>{prefs.dark=!prefs.dark;theme();save()}
function el(tag,cls='',text=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;return e
}
function action(kind,label){
 const e=el('button','icon '+kind);e.title=label;e.setAttribute('aria-label',label);e.append(icon(kind));return e
}
function setStar(id,on){
 prefs.stars=prefs.stars.filter(key=>key!==id)
 if(on)prefs.stars.push(id)
}
function row(a){
 const item=el('article','entry')
 const link=el('a','open')
 link.href=a.url;link.dataset.launch=''
 const external=a.url.startsWith('https:')
 if(external){link.target='_blank';link.rel='noopener noreferrer'}
 const brand=el('span','badge')
 if(a.icon){
  const img=el('img');img.src=a.icon;img.alt='';brand.append(img)
 }else{
  brand.textContent=Array.from(a.name)[0].toUpperCase()
  brand.dataset.color=String([...a.name].reduce((n,c)=>n+c.charCodeAt(0),0)%6)
 }
 const details=el('div','details')
 const title=el('strong','',a.name)
 details.append(title,el('small','',a.description||new URL(a.url).hostname.replace(/^www\./,'')))
 const group=el('span','category',a.category)
 link.append(brand,details,group)
 const fav=action('star',(starred(a)?'Unstar ':'Star ')+a.name)
 fav.setAttribute('aria-pressed',starred(a))
 fav.onclick=()=>{setStar(a.id,!starred(a));save();render()}
 const arrow=el('span','launch')
 arrow.append(icon(external?'external':'arrow'))
 link.append(arrow)
 const tools=el('div','tools')
 if(a.personal){
  const edit=action('edit','Edit '+a.name)
  edit.onclick=()=>openEditor(a)
  tools.append(edit)
 }else if(a.repo){
  const repo=el('a','icon repo')
  repo.href='https://github.com/'+a.repo;repo.rel='noopener noreferrer';repo.target='_blank'
  repo.title='View source on GitHub';repo.setAttribute('aria-label',a.name+' on GitHub')
  repo.append(icon('code'));tools.append(repo)
 }
 tools.append(fav)
 item.append(link,tools)
 return item
}
function render(){
 const apps=all(),q=$('query').value.trim().toLowerCase()
 const items=apps.filter(a=>(view==='all'||(view==='own'?a.mine:starred(a)))&&[a.name,a.description,a.category,a.url,a.repo].join(' ').toLowerCase().includes(q))
 items.sort((a,b)=>(prefs.sort==='favorites'?Number(starred(b))-Number(starred(a)):prefs.sort==='group'?a.category.localeCompare(b.category):0)||a.name.localeCompare(b.name))
 $('total').textContent=apps.length
 $('sort').value=prefs.sort
 document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.view===view))
 $('list').replaceChildren(...items.map(row))
 $('empty').hidden=!!items.length
 $('list').hidden=!items.length
 $('empty').querySelector('h2').textContent=q?'No matches':view==='star'?'No starred apps yet':'No apps here yet'
 $('empty').querySelector('p').textContent=q?'Try another name, website or category.':view==='star'?'Select the star beside an app to keep it at the top.':'Add a shortcut to get started.'
}
$('sort').onchange=()=>{prefs.sort=$('sort').value;save();render()}
$('query').oninput=render
document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>{view=btn.dataset.view;render()})
function reset(){view='all';$('query').value='';render()}
$('reset').onclick=reset
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return
 if(e.key==='/'&&e.target!==$('query')){e.preventDefault();$('query').focus();$('query').select()}
 if(e.target===$('query')&&e.key==='Enter'){e.preventDefault();document.querySelector('.open')?.click()}
 if(e.key==='Escape')reset()
})
function openEditor(a){
 editing=a
 $('form').reset()
 $('name').value=a?.name||''
 $('url').value=a?.url||''
 $('category').value=a?.category||''
 $('categories').replaceChildren(...[...new Set(all().map(a=>a.category))].map(s=>new Option(s)))
 $('mine').checked=a?a.mine:view==='own'
 $('star').checked=a?starred(a):view==='star'
 $('formTitle').textContent=a?'Edit shortcut':'Add app'
 $('save').textContent=a?'Save':'Add app'
 $('remove').hidden=!a
 $('issue').textContent=''
 $('editor').showModal()
}
$('add').onclick=()=>openEditor(null)
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('form').onsubmit=e=>{
 e.preventDefault()
 try{
  const url=validateLink($('url').value),name=$('name').value.trim()
  if(!name)throw Error('Enter an app name.')
  if(all().some(a=>a.id!==editing?.id&&a.url===url))throw Error('This address is already in your library.')
  const id=editing?.id||'local-'+(1+Math.max(0,...prefs.links.map(a=>Number(a.id.slice(6)))))
  const app={name,url,id,personal:true,category:$('category').value.trim()||'Other',mine:$('mine').checked}
  if(editing)Object.assign(editing,app)
  else prefs.links.push(app)
  setStar(id,$('star').checked);save();$('editor').close();reset()
 }catch(err){$('issue').textContent=err.message}
}
$('remove').onclick=()=>{
 if(!editing||!confirm('Remove '+editing.name+' from this browser?'))return
 prefs.links=prefs.links.filter(a=>a.id!==editing.id);setStar(editing.id,false)
 save();$('editor').close();render()
}
$('library').onclick=()=>{$('message').textContent='';$('settings').showModal()}
$('export').onclick=()=>{
 const link=el('a');link.download='biomeders-library.json'
 link.href=URL.createObjectURL(new Blob([JSON.stringify(prefs,null,2)],{type:'application/json'}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return
 try{
  if(file.size>2e6)throw Error()
  const restored=checked(JSON.parse(await file.text()))
  if(!confirm('Replace your current shortcuts and settings with this backup?'))return
  prefs=restored;save();theme();reset();$('settings').close()
 }catch{$('message').textContent='Unable to read this library backup.'}
 finally{$('file').value=''}
}
theme();render()
