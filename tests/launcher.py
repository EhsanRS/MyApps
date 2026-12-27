import os
from playwright.sync_api import sync_playwright
base=os.getenv('TEST_URL','http://127.0.0.1:8791')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1360,'height':920},accept_downloads=True)
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(base+'/')
 p.wait_for_selector('.entry')
 p.evaluate('document.fonts.ready')
 p.screenshot(path='/tmp/library-default.png')
 assert p.locator('.open[href="/relay/"]').count()==1
 assert p.locator('.open[href="/cytocount/"]').count()==1
 assert p.locator('.open[href="/figsmith/"]').count()==1
 proof=p.locator('.open[href="https://huggingface.co/spaces/ERazaghi/biomed-proof"]')
 assert proof.count()==1 and proof.get_attribute('target')=='_blank'
 assert 'noopener' in proof.get_attribute('rel').split()
 builtins=p.locator('.entry').count()
 p.click('[aria-label="Star Relay"]')
 for name,domain,category in [('GitHub','github.com','Development'),('Cloudflare','dash.cloudflare.com','Hosting'),('ChatGPT','chatgpt.com','AI'),('Hugging Face','huggingface.co','AI'),('Google AI Studio','aistudio.google.com','Development')]:
  p.click('#add')
  p.fill('#name',name);p.fill('#url',domain);p.fill('#category',category)
  if name=='GitHub':p.check('#star')
  p.click('#save')
 p.reload()
 p.locator('.entry').nth(builtins+4).wait_for()
 p.evaluate('document.fonts.ready')
 p.mouse.move(2,2)
 p.screenshot(path='/tmp/library.png',full_page=True)
 for w in [390,320,720]:
  p.set_viewport_size({'width':w,'height':840})
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  p.wait_for_timeout(240)
  if w==390:p.screenshot(path='/tmp/library-mobile.png',full_page=True)
 p.click('[data-view="own"]')
 assert p.locator('.entry').count()==builtins
 assert proof.is_visible()
 p.click('[data-view="star"]')
 assert p.locator('.entry').count()==2
 p.click('[data-view="all"]')
 p.click('#theme')
 p.set_viewport_size({'width':1360,'height':920})
 p.wait_for_timeout(240)
 p.screenshot(path='/tmp/library-dark.png',full_page=True)
 p.click('#add')
 p.fill('#name','Test tool')
 p.fill('#url','javascript:alert(1)')
 p.click('#save')
 p.wait_for_selector('#issue:not(:empty)')
 p.fill('#url','https://tool.example.org/')
 p.check('#mine')
 p.click('#save')
 p.click('[data-view="own"]')
 assert p.locator('.entry').count()==builtins+1
 p.click('[aria-label="Edit Test tool"]')
 p.fill('#name','New name')
 p.click('#save')
 p.click('#library')
 with p.expect_download() as dl:p.click('#export')
 p.keyboard.press('Escape')
 p.click('[aria-label="Edit New name"]')
 p.on('dialog',lambda dialog:dialog.accept())
 p.click('#remove')
 assert p.locator('.entry').count()==builtins+5
 p.click('#library')
 p.set_input_files('#file',dl.value.path())
 p.wait_for_selector('#settings',state='hidden')
 assert p.locator('.entry').count()==builtins+6
 p.keyboard.press('/')
 p.keyboard.type('relay')
 p.keyboard.press('Enter')
 p.wait_for_url(base+'/relay/')
 assert p.locator('#from option').count()==79
 assert not errors,errors
 print('Catalogue, mobile, persistent links, filters, URL validation, backup, editing, search and launch passed.')
 b.close()
