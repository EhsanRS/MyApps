import {readFileSync as read, writeFileSync as write, mkdirSync, rmSync, readdirSync, copyFileSync, existsSync} from 'node:fs'
import {join,extname,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {packFolder,packInputs,buildLibrary} from './figsmith.mjs'
import apps from '../apps.json' with {type:'json'}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ids=new Set(['api','hub','privacy','assets','metrics','admin','cdn-cgi'])
const allowed=new Set(['.html','.css','.js','.mjs','.json','.svg','.webp','.jpg','.png','.woff2','.ico','.wasm','.avif'])
function copy(src,dst,exclude=[],prefix=''){
 mkdirSync(dst,{recursive:true})
 for(const f of readdirSync(src,{withFileTypes:true})){
  if(f.isSymbolicLink()||f.name.startsWith('.')||f.name==='_headers'||f.name==='_redirects')throw Error('Unsafe public path '+f.name)
  if(exclude.includes(prefix+f.name))continue
  const path=join(src,f.name),out=join(dst,f.name)
  if(f.isDirectory())copy(path,out,exclude,prefix+f.name+'/')
  else if(allowed.has(extname(path)))copyFileSync(path,out)
  else throw Error('Review file before publishing '+path)
 }
}
function inject(folder,id){
 const path=join(folder,'index.html'),page=read(path,'utf8')
 if(!page.includes('</head>'))throw Error('Missing head in '+path)
 write(path,page.replace('</head>','<script defer src="/metrics.js" data-app="'+id+'"></script></head>'))
}
function checkout({repo,commit,folder,id,includeLicense,sparseBranch}){
 if(!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(commit)||!folder?.split('/').every(x=>/^[\w-]+$/.test(x)))throw Error('Pin a commit and a static folder for '+id)
 const dir=resolve('.sources',id,commit)
 const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',env:{...process.env,GIT_TERMINAL_PROMPT:'0'}})
 mkdirSync(dir,{recursive:true})
 const url='https://github.com/'+repo+'.git'
 if(sparseBranch && !/^[a-zA-Z0-9][\w-]*$/.test(sparseBranch))throw Error('Invalid branch')
 const packs=id==='figsmith'?packInputs:[]
 if(!existsSync(join(dir,'.git'))){
  const options=sparseBranch?['--filter=blob:none','--single-branch','--branch',sparseBranch]:[]
  git('clone','--config','core.autocrlf=false','--no-checkout','--depth=1',...options,url,'.')
  if(sparseBranch)git('sparse-checkout','set','--no-cone','/'+folder+'/',...(includeLicense?['/LICENSE']:[]),...packs.map(p=>'/'+p))
 }
 if(git('config','remote.origin.url').trim()!==url)throw Error('Repository changed. Clear the .sources cache for '+id)
 if(git('rev-parse','HEAD').trim()!==commit)git('fetch','--depth=1','origin',commit)
 // Never execute build or package scripts from an app repository.
 if(git('rev-parse','--abbrev-ref','HEAD').trim()!=='HEAD'||git('rev-parse','HEAD').trim()!==commit)git('checkout','--detach',commit)
 if(git('rev-parse','HEAD').trim()!==commit||git('status','--porcelain','--ignored').trim())throw Error('App cache changed. Clear .sources for '+id)
 const tree=git('ls-tree','-r',commit,'--',folder)
 if(!tree||tree.trim().split('\n').some(line=>!line.startsWith('1006')&&!line.startsWith('1007')))throw Error('Static directory missing or has non-file entries')
 if(includeLicense){
  if(!git('ls-tree',commit,'--','LICENSE').startsWith('100644 blob '))throw Error('Missing license for '+id)
  mkdirSync('dist/'+id,{recursive:true})
  copyFileSync(join(dir,'LICENSE'),'dist/'+id+'/license.txt')
 }
 if(packs.length){
  for(const path of packs){
   if(!git('ls-tree',commit,'--',path).startsWith('100644 blob '))throw Error('Missing FigSmith file '+path)
  }
  buildLibrary(join(dir,packFolder),'dist/figsmith/library')
 }
 return join(dir,folder)
}
rmSync('dist',{recursive:true,force:true})
copy('hub','dist')
copyFileSync('src/metrics.js','dist/metrics.js')
const catalogue=apps.map(app=>{
 const {id,name,repo,category,description,icon,url}=app
 if(!/^[a-z][a-z0-9-]{0,40}$/.test(id)||ids.has(id))throw Error('Invalid or duplicate app path '+id)
 ids.add(id)
 if(repo&&!/^[a-zA-Z0-9-]+\/[a-zA-Z0-9_][a-zA-Z0-9._-]*$/.test(repo))throw Error('Invalid GitHub repository')
 if(url){
  const u=new URL(url)
  if(u.protocol!=='https:'||u.username||u.password)throw Error('Invalid app URL')
  return {id,name,category,description,url,repo,mine:!!app.mine}
 }
 if(!repo||!/^[\w-]+\.(svg|png|webp)$/.test(icon))throw Error('Missing repository or invalid icon')
 const out='dist/'+id
 copy(checkout(app),out,app.exclude)
 if(app.integration)execFileSync('git',['apply','--no-index','--directory='+out,'integrations/'+id+'.patch'])
 if(!existsSync(join(out,icon)))throw Error('Missing app icon')
 inject(out,id)
 return {id,name,category,description,repo,url:'/'+id+'/',icon:'/'+id+'/'+icon,mine:true}
})
const links=catalogue.map(a=>'<a data-launch href="'+escape(a.url)+'">'+escape(a.name)+'</a>').join('')
write('dist/index.html',read('dist/index.html','utf8').replace('<!--apps-->',links))
write('dist/catalogue.js','window.catalogue='+JSON.stringify(catalogue)+';')
const sans='node_modules/@fontsource-variable/instrument-sans'
const display='node_modules/@fontsource/fraunces'
copyFileSync(sans+'/files/instrument-sans-latin-wght-normal.woff2','dist/instrument.woff2')
for(const style of ['normal','italic']){
 copyFileSync(display+'/files/fraunces-latin-400-'+style+'.woff2','dist/fraunces-'+style+'.woff2')
}
copyFileSync(sans+'/LICENSE','dist/instrument-license.txt')
copyFileSync(display+'/LICENSE','dist/fraunces-license.txt')
inject('dist','hub')
copyFileSync('src/headers','dist/_headers')
