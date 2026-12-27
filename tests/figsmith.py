from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,struct
from xml.etree import ElementTree as ET
base=os.getenv('TEST_URL','http://127.0.0.1:8791')+'/figsmith/'
output=Path('.private/figsmith-test')
output.mkdir(parents=True,exist_ok=True)
os.chdir(output)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1360,'height':840},accept_downloads=True)
 p.set_default_timeout(6000)
 errors=[];uploads=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda msg:errors.append(msg.text[:240]) if msg.type=='error' else None)
 p.on('request',lambda r: uploads.append(r.post_data) if r.method!='GET' else None)
 p.goto(base)
 p.wait_for_selector('.asset')
 def export(selector,name):
  p.click('#exportBtn')
  with p.expect_download() as dl:p.click(selector)
  dl.value.save_as(name)
 def reset():
  p.click('#blank')
  if p.locator('#dialog').is_visible():p.click('#confirm')
  p.wait_for_function("()=>document.querySelectorAll('#drawing > g').length===0")
 def items():return p.locator('#drawing > g').count()
 def drag(x,y,x2,y2):
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x2,y2,steps=6);p.mouse.up()
 export('[data-format=svg]','template.svg')
 ET.parse('template.svg')
 export('[data-format=png]','template.png')
 assert struct.unpack('>II',Path('template.png').read_bytes()[16:24])==(3600,2400)
 # Check compact previews and native-sized publication exports.
 p.click('#templateTab')
 assert p.locator('.template').count()>=15
 assert p.locator('.thumb svg').evaluate_all("""svgs=>svgs.every(s=>{
    const v=s.viewBox.baseVal
    return s.clientHeight>0 && s.clientHeight<=90 && Math.abs(s.clientWidth/s.clientHeight-v.width/v.height)<.04
 })""")
 def template(name):
  p.locator('.template[aria-label="'+name+'"]').click()
  if p.locator('#dialog').is_visible():p.click('#confirm')
  p.wait_for_function('t=>document.querySelector("#title").value===t',arg=name)
 def dims(filename):return struct.unpack('>II',Path(filename).read_bytes()[16:24])
 template('Cell Press')
 export('[data-format=png]','cell.png')
 assert dims('cell.png')==(1200,1200)
 template('PowerPoint · 16∶9')
 export('[data-format=png]','slide.png')
 assert dims('slide.png')==(1920,1080)
 p.click('#size')
 p.select_option('#preset','elsevier')
 assert p.input_value('#widthPx')=='1328' and p.input_value('#heightPx')=='531'
 p.click('#swap')
 assert p.input_value('#heightPx')=='1328'
 p.select_option('#preset','wide')
 p.check('#lock');p.fill('#widthPx','1600')
 assert p.input_value('#heightPx')=='900'
 p.uncheck('#lock')
 p.fill('#widthPx','9999')
 assert p.is_disabled('#confirm')
 p.fill('#widthPx','3001');p.fill('#heightPx','1001')
 p.click('#confirm')
 def canvas(w,h):
  p.wait_for_function('v=>document.querySelector("#page").getAttribute("viewBox")===v',arg=f'0 0 {w} {h}')
 canvas(3001,1001)
 p.click('#undo');canvas(1920,1080)
 p.click('#redo');canvas(3001,1001)
 export('[data-format=png]','custom.png')
 assert dims('custom.png')==(3001,1001)
 p.click('#exportBtn');p.select_option('#pngScale','2')
 with p.expect_download() as dl:p.click('[data-format=png]')
 dl.value.save_as('double.png')
 assert dims('double.png')==(6002,2002)
 export('#export [data-act=save]','custom.json')
 reset()
 p.set_input_files('#open','custom.json')
 canvas(3001,1001)
 p.click('#size');p.select_option('#scaling','keep');p.fill('#widthPx','2500')
 assert 'clipped' in p.inner_text('#formatNote')
 p.keyboard.press('Escape')
 canvas(3001,1001)
 reset()
 assert not p.is_visible('#precision')
 p.click('#advanced')
 p.reload()
 p.wait_for_selector('#precision')
 p.click('#artTab');p.fill('#query','cardiac organoid')
 p.locator('[data-id="cardiac-organoid"]').first.click()
 p.click('#position');p.fill('#posX','111');p.fill('#posY','222')
 p.fill('#scaleBy','50');p.fill('#angle','90');p.click('#confirm')
 p.click('#position')
 assert float(p.input_value('#posX'))==111 and float(p.input_value('#posY'))==222
 p.keyboard.press('Escape')
 p.select_option('#align','left')
 p.click('#position');assert float(p.input_value('#posX'))==0
 p.keyboard.press('Escape')
 p.check('#snap');assert p.is_checked('#grid')
 r=p.locator('#page').bounding_box();s=r['width']/1200
 drag(r['x']+45*s,r['y']+267*s,r['x']+342*s,r['y']+418*s)
 p.click('[data-edit=duplicate]');p.click('[data-edit=duplicate]')
 p.keyboard.press('Control+a');p.select_option('#align','top')
 p.select_option('#space','x')
 export('#export [data-act=save]','layout.json')
 art=json.loads(Path('layout.json').read_text())['items']
 assert len(art)==3 and art[0]['x']%20==0 and art[0]['y']%20==0,art
 assert len(set(n['y'] for n in art))==1 and abs(art[2]['x']+art[0]['x']-2*art[1]['x'])<1e-5
 p.click('#advanced');assert not p.is_visible('#precision')
 p.fill('#query','')
 p.click('#templateTab');p.click('[data-tpl="1"]')
 if p.locator('#dialog').is_visible():p.click('#confirm')
 p.wait_for_function("()=>document.querySelector('#title').value==='Spatial transcriptomics'")
 reset()
 p.click('#artTab');p.fill('#query','cardiac organoid')
 p.locator('.tile:has([data-id="cardiac-organoid"]) .fav').click()
 p.click('#favorites')
 p.locator('[data-id="cardiac-organoid"]').click()
 assert items()==1
 with p.expect_download() as dl:p.click('[data-edit=symbol]')
 dl.value.save_as('icon.svg')
 ET.parse('icon.svg')
 r=p.locator('#page').bounding_box();cx=r['x']+r['width']/2;cy=r['y']+r['height']/2
 drag(cx,cy,cx-120,cy)
 n=p.locator('#drawing > g').first
 old=n.bounding_box()
 assert abs(old['x']+old['width']/2-cx+120)<5,old
 h=p.locator('[data-h=se]').bounding_box()
 drag(h['x']+5,h['y']+5,h['x']+35,h['y']+35)
 assert n.bounding_box()['width']>old['width']+15
 p.click('[data-edit=rotate]');p.click('[data-edit=flip]');p.click('[data-edit=duplicate]')
 assert items()==2
 p.keyboard.press('Delete');assert items()==1
 p.click('#undo');assert items()==2
 p.click('#redo');assert items()==1
 p.click('#favorites');p.fill('#query','DNA double helix')
 p.locator('[data-id="mol-dna"]').drag_to(p.locator('#page'),target_position={'x':r['width']*.75,'y':r['height']*.5})
 assert items()==2
 p.click('[data-tool=text]');p.mouse.click(cx,cy-140)
 p.fill('#textField','Private <RNA> & expression');p.click('#confirm')
 p.wait_for_selector('#drawing text')
 p.mouse.dblclick(cx,cy-140)
 p.wait_for_selector('#textField');p.fill('#textField','Private <RNA> & transcription');p.click('#confirm')
 p.wait_for_function("()=>document.querySelector('#drawing text')?.textContent.includes('transcription')")
 assert items()==3
 p.click('[data-tool=arrow]');drag(cx-30,cy,cx+90,cy)
 p.click('[data-edit=dash]');assert items()==4
 p.click('[data-pop=shapes]');p.click('[data-tool=ellipse]');drag(cx+10,cy+100,cx+95,cy+160)
 assert items()==5
 p.set_input_files('#pick',{'name':'Sample.png','mimeType':'image/png','buffer':Path('template.png').read_bytes()})
 p.wait_for_selector('#drawing image')
 export('#export [data-act=save]','project.json')
 saved=json.loads(Path('project.json').read_text())
 assert len(saved['items'])==6
 p.reload();p.wait_for_selector('#drawing image');assert items()==6
 reset();assert items()==0
 p.set_input_files('#open','project.json')
 p.wait_for_selector('#drawing image')
 assert items()==6
 export('[data-format=svg]','edited.svg')
 ET.parse('edited.svg')
 export('[data-format=png]','edited.png')
 for width in [320,390,768,1024,1440]:
  p.set_viewport_size({'width':width,'height':800})
  p.wait_for_timeout(140)
  assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
  assert p.evaluate("document.querySelector('nav').scrollWidth <= document.querySelector('nav').clientWidth"),width
 assert not errors,errors[:5]
 assert 'Private' not in str(uploads) and 'base64' not in str(uploads)
 print('PASS: templates, canvas drag, scale, transform, undo, redo, favorites, images, text, arrows, shapes, offline draft, JSON reopen, SVG, PNG, viewports and request privacy.')
 b.close()
