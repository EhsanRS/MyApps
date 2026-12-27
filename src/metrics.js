(()=>{
 const app=document.currentScript.dataset.app
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
 let pending=Object.create(null)
 function count(key,n=1){
  if(Number.isSafeInteger(n)&&n>0)pending[key]=Math.min(key==='capture_seconds'?86400:500,(pending[key]||0)+n)
 }
 function flush(){
  if(!Object.keys(pending).length)return
  const body=JSON.stringify({app,counts:pending})
  pending=Object.create(null)
  fetch('/api/count',{method:'POST',headers:{'Content-Type':'application/json'},body,credentials:'omit',
   referrerPolicy:'no-referrer',keepalive:true,redirect:'error'}).catch(()=>{})
 }
 window.bioCount=count
 count('open')
 if(app==='hub')document.addEventListener('click',e=>{if(e.target.closest('[data-launch]'))count('launch')})
 window.addEventListener('load',()=>{
  const ms=performance.now()
  count(ms<1000?'load_fast':ms<3000?'load_mid':'load_slow')
  setTimeout(flush,1500)
 })
 window.addEventListener('error',()=>count('js_error'))
 window.addEventListener('unhandledrejection',()=>count('js_error'))
 setInterval(()=>{if(!document.hidden)count('visible_minutes')},60000)
 setInterval(flush,120000)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 window.addEventListener('pagehide',flush)
})()
