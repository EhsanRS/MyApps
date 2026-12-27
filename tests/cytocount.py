"""Check the hosted app boundary, local processing, navigation and offline cache."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = os.environ.get('TEST_URL', 'http://127.0.0.1:8791')
output = Path('.private')
output.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 1440, 'height': 920})
    page = context.new_page()
    page.set_default_timeout(10000)
    problems, posts = [], []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.on('response', lambda r: problems.append(r.url) if r.status >= 400 else None)
    def inspect(req):
        if req.url.startswith(('blob:', 'data:')):
            return
        assert req.url.startswith(base + '/'), req.url
        if req.method != 'GET':
            assert req.url == base + '/api/count' and req.method == 'POST'
            posts.append(req.post_data_json)
    page.on('request', inspect)
    page.goto(base + '/')
    assert not page.evaluate("document.featurePolicy.allowsFeature('camera')")
    page.click('.open[href="/cytocount/"]')
    page.wait_for_url(base + '/cytocount/')
    assert page.evaluate("document.featurePolicy.allowsFeature('camera') && !document.featurePolicy.allowsFeature('microphone')")
    page.wait_for_selector('#loadDefaultDemoBtn')
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(450)
    page.screenshot(path=output / 'cytocount.png')
    simple, advanced = page.locator('[data-layout=simple]'), page.locator('[data-layout=advanced]')
    assert simple.get_attribute("aria-pressed") == "true"
    assert not page.locator('.inspector-pane').is_visible()
    assert page.locator('#quickCameraBtn').is_visible()
    advanced.click()
    assert page.locator('.inspector-tabs').is_visible()
    page.reload()
    page.wait_for_selector('.inspector-tabs')
    assert advanced.get_attribute("aria-pressed") == "true"
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(450)
    page.screenshot(path=output / 'cytocount-advanced.png')
    page.fill('#sampleNameInput', 'PRIVATE EXAMPLE')
    with page.expect_response('**/api/count') as report:
        page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    assert report.value.status == 204
    assert any(p['app']=='cytocount' for p in posts) and 'PRIVATE' not in str(posts)
    page.wait_for_function('!!navigator.serviceWorker.controller')
    assert page.evaluate('navigator.serviceWorker.controller.scriptURL') == base + '/cytocount/sw.js'
    page.fill('#sampleNameInput', 'Sample 1')
    simple.click()
    page.click('[data-theme-set="dark"]')
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_timeout(350)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=output / 'cytocount-mobile.png', full_page=True)
    context.set_offline(True)
    page.reload()
    page.wait_for_selector('#loadDefaultDemoBtn')
    page.click('#loadDefaultDemoBtn')
    page.wait_for_selector('#mainCanvas:visible')
    assert page.evaluate('document.documentElement.dataset.theme') == 'dark'
    assert simple.get_attribute("aria-pressed") == "true"
    assert page.locator('.summary-block').is_visible()
    assert not page.locator('.inspector-tabs').is_visible()
    page.set_viewport_size({'width':1440,'height':920})
    page.click('[data-theme-set="light"]')
    page.wait_for_timeout(450)
    page.screenshot(path=output / 'cytocount-results.png')
    results = page.locator('#liveCount').inner_text()
    assert results != '--'
    page.click('#moreSettings')
    assert page.locator('#tab-params').is_visible()
    simple.click()
    assert page.locator('#tab-results').is_visible()
    assert page.locator('#liveCount').inner_text() == results
    assert page.locator('#mainCanvas').is_visible()
    context.set_offline(False)
    # Exercise the actual file picker with a neutral, locally generated PNG.
    page.reload()
    with page.expect_file_chooser() as picker:
        page.locator('.empty-card.bf-only label[data-open-files]').click()
    import base64
    png = page.evaluate('''() => {
        const c = document.createElement('canvas')
        c.width = c.height = 512
        const ctx = c.getContext('2d')
        ctx.fillStyle = '#aaa'
        ctx.fillRect(0, 0, 512, 512)
        return c.toDataURL().split(',')[1]
    }''')
    picker.value.set_files({'name':'PRIVATE.png','mimeType':'image/png','buffer':base64.b64decode(png)})
    page.wait_for_selector('#mainCanvas:visible')
    assert page.locator('.summary-block').is_visible()
    assert page.locator('#qcAlertBanner:visible, #verdictLine:visible, #qcFold:visible').count() > 0
    assert 'PRIVATE' not in str(posts)
    page.click('.library-home')
    page.wait_for_url(base + '/')
    assert page.evaluate('navigator.serviceWorker.controller === null')
    assert not problems, problems
    browser.close()
    print('CytoCount route, permissions, aggregate reporting, offline sample and return to library passed.')
