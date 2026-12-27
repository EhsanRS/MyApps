"""Integration checks for both FigSmith packs, attribution and saved drafts."""
import json,os,struct,zlib
from pathlib import Path
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright

base=os.getenv('TEST_URL','http://127.0.0.1:8791')+'/figsmith/'
offline=os.getenv('FIGSMITH_OFFLINE')
output=Path('.private/figsmith-library'+('-offline' if offline else ''))
output.mkdir(parents=True,exist_ok=True)
servier='bioicons_servier_servier_adult_cardiomyocytes_1'
expansion='fs_ed_ai3_alibi_enhancer_decay'

def png_credits(path):
 data=path.read_bytes()
 pos=8
 while pos<len(data):
  length=struct.unpack('>I',data[pos:pos+4])[0]
  end=pos+8+length
  payload=data[pos+4:end]
  assert zlib.crc32(payload)==struct.unpack('>I',data[end:end+4])[0]
  if payload.startswith(b'iTXtDescription'):
   return payload.decode('utf8')
  pos=end+4
 raise AssertionError('Missing PNG credits')

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(accept_downloads=True)
 p.set_default_timeout(16000)
 errors=[];requests=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('request',lambda r:requests.append(r.url))
 if offline:
  # Stream the standalone file directly instead of tunneling 75 MB through the test driver.
  from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
  from threading import Thread
  from shutil import copyfileobj
  class Document(BaseHTTPRequestHandler):
   def do_GET(self):
    if self.path!='/':
     self.send_error(404)
     return
    self.send_response(200)
    self.send_header('Content-Type','text/html; charset=utf-8')
    self.send_header('Content-Length',str(Path(offline).stat().st_size))
    self.end_headers()
    with open(offline,'rb') as src:copyfileobj(src,self.wfile)
  server=ThreadingHTTPServer(('127.0.0.1',0),Document)
  Thread(target=server.serve_forever,daemon=True).start()
  base='http://127.0.0.1:'+str(server.server_port)+'/'
  p.route('**/*',lambda route:route.continue_() if route.request.url==base else route.abort())
 p.goto(base)
 p.wait_for_selector('#browse')
 assert not any('/library/' in url for url in requests)
 def wait_count(s):
  p.wait_for_function('t=>document.querySelector("#library h3 span")?.textContent===t',arg=s+' results')
 def tile(key):
  return p.locator('[data-id="'+key+'"]')
 def export(selector,name):
  p.click('#exportBtn')
  with p.expect_download() as dl:p.click(selector)
  path=output/name
  dl.value.save_as(path)
  return path
 assert p.locator('.subjectGroup [data-key]').count()==30
 if not offline:
  # Parse the same controls Chrome renders, then check every route against
  # its actual result set, including the topics in collapsed details.
  checked=p.evaluate("""async()=>{
    const {catalog,results}=await import('./catalog.js')
    const {subcategories,narrow,scope}=await import('./browse.js')
    const index=await catalog(), tree=document.createElement('div'), visited=new Set()
    let branches=0,topics=0
    const buttons=field=>Array.from(tree.querySelectorAll('[data-'+field+']'),b=>b.dataset[field])
    for(const node of document.querySelectorAll('.subjectGroup [data-key]')){
      const key=node.dataset.key
      const group=results(index,'',{key})
      tree.innerHTML=subcategories(group)
      for(const sub of buttons('sub')){
        const rows=results(index,'',{key,sub})
        if(!rows.length)throw Error('Empty '+sub)
        branches++
        Object.assign(scope,{key,sub,topic:''})
        tree.innerHTML=narrow(rows)
        const options=buttons('topic')
        if(!options.length)options.push(rows[0].path.topic)
        for(const topic of options){
          const filtered=results(rows,'',{key,sub,topic})
          if(!filtered.length)throw Error('Empty '+topic)
          for(const row of filtered){
            if(visited.has(row.id))throw Error('Repeated '+row.id)
            visited.add(row.id)
          }
          topics++
        }
      }
    }
    Object.assign(scope,{key:'',sub:'',topic:''})
    return [branches,topics,visited.size]
  }""")
  print('Verified subcategories, topics and icons',checked)
  assert checked[2]==77282
 p.click('[data-key=heart]')
 p.click('[data-sub="Cardiac muscle"]')
 p.click('[data-topic=Cardiomyocytes]')
 tile(servier).wait_for()
 p.fill('#query','adult cardiomyocytes')
 tile(servier).wait_for()
 p.fill('#query','')
 p.click('[data-up=sub]')
 p.wait_for_selector('[data-topic=Cardiomyocytes]')
 p.click('[data-up=key]')
 p.wait_for_selector('[data-sub="Cardiac muscle"]')
 p.click('#resetSearch')
 p.click('[data-key=organoid]')
 p.click('[data-sub="Organoids by tissue"]')
 tile('cardiac-organoid').wait_for()
 p.click('#resetSearch')
 p.click('[data-key=omics]')
 p.click('[data-sub="Spatial transcriptomics"]')
 tile('spatial-slide').wait_for()
 p.click('#resetSearch')
 p.click('[data-key=pha]')
 p.click('[data-grid]')
 wait_count('5,000')
 p.click('#resetSearch')
 p.select_option('#category','pack2')
 wait_count('262')
 p.click('#resetSearch')
 p.click('#blank')
 p.click('#browse')
 wait_count('77,282')
 assert p.locator('.asset').count()==24
 p.click('#next')
 p.wait_for_selector('#pageNo')
 assert p.input_value('#pageNo')=='2'
 p.select_option('#category','pack1')
 wait_count('20,000')
 tile(expansion).click()
 p.select_option('#category','pack0')
 wait_count('57,020')
 p.check('#freeOnly')
 wait_count('55,902')
 p.uncheck('#freeOnly')
 wait_count('57,020')
 p.fill('#query','adult cardiomyocytes')
 tile(servier).wait_for()
 p.locator('.tile:has([data-id="'+servier+'"]) .fav').click()
 tile(servier).click()
 p.click('[data-edit=duplicate]')
 assert p.locator('#drawing > g').count()==3
 p.click('#favorites')
 wait_count('1')
 project=export('#export [data-act=save]','full.json')
 assert [n['id'] for n in json.loads(project.read_text())['items']]==[expansion,servier,servier]
 p.reload()
 p.wait_for_selector('#drawing > g:nth-child(3)')
 p.click('#favorites')
 wait_count('1')
 assert tile(servier).is_visible()
 p.click('#blank');p.click('#confirm')
 p.set_input_files('#open',project)
 p.wait_for_selector('#drawing > g:nth-child(3)')
 credit=export('#attribution','credit.txt').read_text()
 assert 'Servier' in credit and 'https://creativecommons.org/licenses/by/3.0/' in credit
 svg=export('[data-format=svg]','full.svg')
 tree=ET.parse(svg)
 assert tree.find('{http://www.w3.org/2000/svg}desc').text==credit
 ids=[e.attrib['id'] for e in tree.iter() if 'id' in e.attrib]
 assert len(ids)==len(set(ids))
 assert credit in png_credits(export('[data-format=png]','full.png'))
 if offline:
  assert all(url==base or url.startswith(('blob:','data:')) for url in requests),requests[:4]
  server.shutdown()
 assert not errors,errors[:5]
 assert not any('cardiomyocytes' in x for x in requests)
 print('PASS: 77,282 unique icons, both packs, search, pagination, license filters, favorites, draft, reopen and SVG/PNG credits.')
 b.close()
