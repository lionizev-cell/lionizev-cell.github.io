"""Home and on-device help. Every network request is blocked or served from local files."""
from playwright.sync_api import expect, sync_playwright
from report_mobile import ORIGIN, REPORT, offline, decline_tracking, fits
import os

def check_home(browser):
    for width in (320, 390):
        ctx = browser.new_context(viewport={'width':width, 'height':780},is_mobile=True,has_touch=True,
                locale='th-TH', timezone_id='Asia/Bangkok', service_workers='block', reduced_motion='reduce')
        posts=[]
        def isolated(route):
            if route.request.method=='POST':
                posts.append(route.request.url.split('?')[0])
            offline(route)
        ctx.route('**/*', isolated)
        try:
            page=ctx.new_page()
            page.set_default_timeout(9000)
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(ORIGIN+'/')
            decline_tracking(page)
            loc=page.locator
            fits(page,'#easyPaths',('directFree','directPaid','directShop','directTrack','directHelp'))
            expect(loc('#easyPaths a')).to_have_count(6)
            expect(loc('#birth54')).to_have_attribute('href','palangtuaylek.html?guide=1')
            expect(loc('#directShop')).to_have_attribute('href','palangtuaylek.html#stock')
            expect(loc('#directOld')).to_have_attribute('href','palangtuaylek.html#return-report')
            loc('#directFree').click()
            loc('#qkn').fill('0800000042')
            page.evaluate("() => { window.homeCalls=[];window.plkEasy=x=>{homeCalls.push(x)} }")
            loc('#directPaid').click()
            loc('#directTrack').click()
            loc('#directAccount').click()
            loc('#directHelp').click()
            expect(loc('#homeHelp[open] #paHistory')).to_be_visible()
            loc('#directStaff').click()
            def pick(label):
                loc('#paHistory .pa-turn').last.get_by_text(label,exact=True).click()
            pick('จ่าย 399 แล้ว เปิดผล')
            pick('ยังไม่ได้ผูก')
            expect(loc('#paHistory .pa-turn').last.locator('a[href$="#recover399"]')).to_be_visible()
            pick('ไม่มีทั้งสองอย่าง')
            loc('#paText').fill('โอนแล้ว ยังไม่เห็นผล')
            loc('#paSend').click()
            pick('ตรวจรายการที่เพิ่งโอน')
            assert page.evaluate('homeCalls')==['paid','track','account','help','help','pending'],page.evaluate('homeCalls')
            assert not posts and not errors,(posts,errors)
            loc('#paText').fill('พากรอกทีละข้อ')
            loc('#paSend').click()
            pick('เริ่มกรอกทีละข้อ ฟรี')
            page.wait_for_url(REPORT+'?guide=1')
            decline_tracking(page)
            expect(loc('#egHead')).to_be_visible()
            expect(loc('#phone')).to_have_value('0800000042')
            assert not errors,errors
            print('PASS home %s, local support, pending, recovery, wizard handoff' % width)
        finally:ctx.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        options={'headless':True,'args':['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']}
        if os.environ.get('CHROMIUM_PATH'):options['executable_path']=os.environ['CHROMIUM_PATH']
        browser=pw.chromium.launch(**options)
        try:check_home(browser)
        finally:browser.close()
