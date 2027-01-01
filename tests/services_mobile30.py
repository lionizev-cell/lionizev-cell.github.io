"""Webshop service paths on simulated phones. No outbound calls or live payments."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import expect

ROOT=Path(__file__).resolve().parents[1]
ORIGIN="https://www.palangtuaylek.com"

def check_services30(browser):
    for width in (320,360,390):
        ctx=browser.new_context(viewport={'width':width,'height':796},is_mobile=True,has_touch=True,
            locale='th-TH',timezone_id='Asia/Bangkok',service_workers='block',reduced_motion='reduce')
        def offline(route):
            req=route.request
            u=urlsplit(req.url)
            f=ROOT / (u.path.lstrip("/") or "index.html")
            if req.method=='GET' and u.netloc=='www.palangtuaylek.com' and f.parent==ROOT and f.is_file() and f.suffix in ('.css','.js','.json','.html','.png','.svg'):
                return route.fulfill(path=str(f))
            return route.abort()
        ctx.route("**/*",offline)
        try:
            p=ctx.new_page()
            errors=[]
            p.on('pageerror',lambda error:errors.append(str(error)))
            p.set_default_timeout(7000)
            def go(path):
                p.goto(ORIGIN+'/'+path,wait_until='load')
                consent=p.locator('#plkGaChoice button[data-choice=no]')
                if consent.is_visible():consent.evaluate('el=>el.click()')
            loc=p.locator
            go('discover.html')
            cases={'ทะเบียน':'sv-plate.html','56':'lek-56.html','บ้านเลขที่':'sv-house.html',
                   'ตั้งชื่อลูก':'sv-baby.html','ฤกษ์':'sv-rk.html','อีบุ๊ก':'ebook.html',
                   'ดวงคู่':'sv-love.html','เลขบัญชี':'sv-bank.html','๕๖':'lek-56.html','ebook':'ebook.html'}
            for q,href in cases.items():
                loc('#search').fill(q)
                expect(loc(f'main a[href="{href}"]:visible').first).to_be_visible()
            go('my-purchases.html')
            expect(loc('#list details')).to_have_count(17)
            loc('#local').click()
            expect(loc('#list details:visible')).to_have_count(0)
            loc('#all').click()
            loc('#find').fill('๓๙๙')
            assert loc('#list details:visible').count()>=3
            loc('#find').fill('')
            for k in ('phone','ebook','pair','career','numbers','wallpaper','design','pack'):
                loc('#'+k+' summary').click()
                expect(loc('#'+k+' .action').first).to_be_visible()
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"),(width,k)
            loc('#ebook .action').first.click()
            expect(loc('#ebph')).to_be_visible()
            expect(loc('#ebcode')).to_be_visible()
            expect(loc('#ebNew30')).to_be_hidden()
            go('')
            loc('#homeHelp summary').first.click()
            loc('#paText').fill('ซื้ออีบุ๊ก 399 แล้ว')
            loc('#paSend').click()
            expect(loc('#paHistory a[href$="my-purchases.html#ebook"]').last).to_be_visible()
            assert not loc('#paHistory a[href$="#recover399"]').count()
            if width==360:
                go('palangtuaylek.html?m=house')
                p.wait_for_function('() => typeof pdfLink==="function" && MODE==="house"')
                loc('#house').fill('88/9')
                assert p.evaluate("pdfLink('house')")==ORIGIN+'/palangtuaylek.html?m=house'
                assert p.evaluate("pdfLink('phone')")==ORIGIN+'/palangtuaylek.html#return-report'
                go('palangtuaylek.html?r=plate&plate=1กข2345&bank=0000000000&dd=2&mm=2&yy=2535&prov=0&sex=m&hh=0&mi=0')
                p.wait_for_function('() => typeof MODE!=="undefined" && MODE==="plate"')
                assert 'bank' not in p.url and '?' not in p.url
                assert loc('#plate').input_value()=='1กข2345'
                assert loc('#bank').input_value()==''
                go('wallpaper.html?resume=1')
                expect(loc('#revisitCode')).to_be_visible()
                expect(loc('#formGo')).to_contain_text('เปิดภาพด้วยรหัสเดิม')
            assert not errors,errors[:3]
            print('Services mobile',width,'search, return paths and local assistant passed',flush=True)
        finally:
            ctx.close()

