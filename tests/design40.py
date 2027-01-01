"""Read actual layout metrics. No live traffic, identities, transaction data or third-party code."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import expect
from report_mobile import ORIGIN,decline_tracking, fits

ROOT=Path(__file__).resolve().parents[1]
def check_design40(browser):
    for width,height in [(320,640),(360,780),(390,844),(1280,800)]:
        mobile=width<900
        ctx=browser.new_context(viewport=dict(width=width,height=height), is_mobile=mobile,has_touch=mobile,
            locale='th-TH',timezone_id='Asia/Bangkok',reduced_motion='reduce',service_workers='block')
        reqs,errors=[],[]
        def local(route):
            u=urlsplit(route.request.url)
            p=ROOT/(u.path.lstrip('/') or 'index.html')
            if route.request.method=='GET' and u.netloc=='www.palangtuaylek.com' and p.parent==ROOT and p.is_file():
                reqs.append(p.name)
                return route.fulfill(path=str(p))
            return route.abort()
        ctx.route('**/*',local)
        try:
            page=ctx.new_page()
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_default_timeout(6000)
            loc=page.locator
            page.goto(ORIGIN+'/')
            page.evaluate("document.fonts.ready.then(()=>true)")
            assert 'stock.json' not in reqs
            assert page.evaluate("document.querySelector('.brand img').naturalWidth>0")
            if loc('#plkGaChoice').is_visible():
                assert page.evaluate("""() => {
                    const r=sel=>document.querySelector(sel).getBoundingClientRect();
                    return r('#plkGaChoice').top >= r('#resume40').bottom;
                }""")
            decline_tracking(page)
            fits(page,'#plkPaths',('qkn','directShop','browse40','resume40'))
            expect(loc('#qk .cta')).to_have_accessible_name('เช็กเบอร์เบื้องต้นฟรี')
            expect(loc('#birth54')).to_have_accessible_name('เช็กเบอร์กับพื้นดวงฟรี')
            expect(loc('#dock40 a')).to_have_count(5)
            metrics=page.evaluate("""() => {
              const rect=sel=>document.querySelector(sel).getBoundingClientRect();
              return [document.documentElement.scrollWidth,Math.round(rect('#qkn').top),Math.round(rect('#qk .cta').bottom),Math.round(rect('#resume40').bottom),Math.round(rect('#dock40').top),Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)]
            }""")
            print('Layout px, field y, button bottom, return bottom, dock top, offline DOM ms:',width,metrics,flush=True)
            assert metrics[0]<=width+1 and 0<metrics[1]<metrics[2] and metrics[2]<height-64,metrics
            if mobile:
                expect(loc('#dock40')).to_be_visible()
                assert metrics[3] <= metrics[4],metrics
                fits(page,'#dock40',())
                loc('#toggle').click()
                expect(loc('#nav')).to_be_visible()
                loc('#toggle').press('Escape')
                expect(loc('#nav')).to_be_hidden()
            else:expect(loc('#dock40')).to_be_hidden()
            loc('a.help40:visible').first.click()
            expect(loc('#homeHelp[open] #erSize')).to_be_visible()
            loc('#erSize').click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
            loc('#erSize').click()
            loc('.closeChat40').click()
            expect(loc('#qkn')).to_be_focused()
            expect(loc('#dock40')).to_be_hidden()
            loc('#qkn').fill('๐๘๐๐๐๐๐๐๔๒')
            loc('#qk .cta').click()
            expect(loc('#qko .pair-overview')).to_be_visible()
            loc('#qkn').fill('0800000043')
            expect(loc('#qko')).to_be_hidden()
            loc('#erase').click()
            loc('#see').click()
            expect(loc('#qko .read-more')).to_be_visible()
            if width==360:
                loc('#resume40').click()
                expect(loc('#dock40 [aria-current=page]')).to_have_text('ของฉัน')
                expect(loc('#list details')).to_have_count(17)
                loc('#dock40 a[href="/discover.html"]').click()
                expect(loc('#categories40 button')).to_have_count(6)
                for tab in loc('#categories40 button').all():
                    tab.click()
                    expect(tab).to_have_attribute('aria-pressed','true')
                    assert loc('.tile:visible').count()>0
                loc('#search').fill('ทะเบียนรถ')
                expect(loc('#tools a[href="sv-plate.html"]')).to_be_visible()
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
                loc('#search').press('Tab')
                loc('#dock40 a[href="/duang.html"]').click()
                expect(loc('#dock40 [aria-current=page]')).to_have_text('ดูดวง')
            assert not errors,errors[:2]
            print('Navigation, first screen and input passed',width,flush=True)
        finally:ctx.close()
