from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
class Quiet(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory='dist',**kw)
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
Path('browser-checks').mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in [1280,390,320]:
        p=browser.new_page(viewport={'width':width,'height':900},accept_downloads=True,locale='en-CA')
        p.set_default_timeout(15000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url)
        def fits():
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        expect(p.locator('#ac')).to_have_text('5')
        expect(p.locator('#bc')).to_have_text('44')
        fits()
        p.locator('#deck').screenshot(path=f'browser-checks/mix-{width}.png')
        p.click('[data-year="2019"]')
        p.click('[data-side="a"]')
        assert '4 records' in p.inner_text('#total')
        assert 'year=2019&side=a' in p.get_attribute('#share','href')
        p.click('#pick')
        p.select_option('#sample',value='winampskin_ICQ')
        p.click('#pick')
        p.click('#paint button:nth-child(2)')
        assert p.inner_text('#pigment')==p.get_attribute('#paint button:nth-child(2)','title')
        with p.expect_download() as save:p.click('#export')
        assert 'winampskin_Team_Fortress_Classic' in save.value.path().read_text()
        p.locator('#saved button').first.click()
        assert p.locator('#saved .entry').count()==1
        p.click('[data-a="Blue"]')
        p.click('[data-side="both"]')
        assert '38 records' in p.inner_text('#total')
        p.click('#next')
        p.click('#shuffle')
        p.fill('#a','nonexistentabcdef123456')
        p.fill('#b','')
        p.click('#compare button')
        expect(p.locator('#total')).to_contain_text('0 records')
        p.goto(url+'#a=Netscape&b=Linux')
        expect(p.locator('#ac')).to_have_text('23')
        expect(p.locator('#bc')).to_have_text('15')
        assert p.locator('#list a').first.get_attribute('href').startswith('https://archive.org/details/')
        assert not errors,errors
        fits()
        p.close()
    browser.close()
server.shutdown()
