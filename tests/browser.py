import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
base=os.getenv('TEST_URL','http://127.0.0.1:8791')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1280,'height':840})
 p.set_default_timeout(6000)
 problems=[]
 p.on('pageerror',lambda e:problems.append(str(e)))
 p.on('console',lambda msg:print(msg.text[:240]) if msg.type=='error' else None)
 def check_html(response):
  assert response.ok,response.url
  assert 'no-transform' in response.headers['cache-control'],response.url
  assert "script-src 'self';" in response.headers['content-security-policy']
  assert 'cloudflareinsights.com' not in response.text()
 check_html(p.goto(base+'/'))
 for path in ['/relay/','/privacy/','/figsmith/','/cytocount/']:
  check_html(p.request.get(base+path))
 p.screenshot(path='/tmp/biomeders.png')
 with p.expect_response('**/api/count') as response:
  p.click('.open[href="/relay/"]')
 assert response.value.status==204,response.value.status
 p.wait_for_url(base+'/relay/**')
 assert p.locator('#from option').count()==79
 assert p.evaluate("document.featurePolicy.allowsFeature('microphone')&&document.featurePolicy.allowsFeature('display-capture')")
 def translate(route):
  req=route.request
  assert req.method=='POST' and 'api-revision' not in req.headers
  assert req.headers['x-goog-api-key']=='test-only'
  assert req.post_data_json['store'] is False
  route.fulfill(json={'steps':[{'type':'model_output','content':[{'type':'text','text':json.dumps({'translation':'خوش آمدید'})}]}]})
 p.route('https://generativelanguage.googleapis.com/v1beta/interactions',translate)
 p.click('#settings')
 p.fill('#key','test-only')
 p.select_option('#engine','clips')
 p.click('#test')
 p.wait_for_selector('#testResult:has-text("Connected.")')
 p.click('#config .close')
 p.evaluate("""async()=>{const ctx=new AudioContext();await ctx.audioWorklet.addModule('audio.js');await ctx.close()}""")
 p.click('#sample')
 p.fill('#input','never send this chat text')
 with p.expect_response('**/api/count') as report:
  p.evaluate("window.dispatchEvent(new Event('pagehide'))")
 assert report.value.status==204
 data=report.value.request.post_data_json
 print(data)
 assert data['app']=='relay' and data['counts']['sample']==1 and 'chat text' not in str(data)
 p.goto(base+'/privacy/')
 p.route('**/local-preview',lambda route:route.fulfill(body=Path('.private/example.html').read_text(),content_type='text/html'))
 p.goto(base+'/local-preview')
 p.select_option('#app','relay')
 p.select_option('#series','chat_ok')
 assert p.locator('#chart i').count()==30
 p.screenshot(path='/tmp/bio-report.png',full_page=True)
 for w in [390,800,1280]:
  p.set_viewport_size({'width':w,'height':850})
  for path in ['/','/relay/','/privacy/']:
   p.goto(base+path)
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,path)
 assert not problems, problems
 b.close()
