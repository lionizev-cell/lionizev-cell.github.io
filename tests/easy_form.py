"""Offline-only guided entry smoke test. Run from the site root."""
import os,sys
from pathlib import Path
sys.path.insert(0,str(Path.cwd()/'tests'))
from playwright.sync_api import expect, sync_playwright
from report_mobile import REPORT, decline_tracking, offline, run_analysis, fits

def check_guide(browser,width):
    ctx=browser.new_context(viewport={'width':width,'height':760},is_mobile=True,has_touch=True,
        locale='th-TH',timezone_id='Asia/Bangkok',service_workers='block',reduced_motion='reduce')
    ctx.route('**/*',offline)
    try:
        page=ctx.new_page()
        page.set_default_timeout(7000)
        page.add_init_script("""window.steps20=[];window.addEventListener('plk20',e=>window.steps20.push(e.detail))""")
        page.goto(REPORT+'?guide=1')
        decline_tracking(page)
        loc=page.locator
        def visible(*items):fits(page,'#f',items)
        def next_step():loc('#egNext').click()
        visible('egHead','phone','egNext','egFull')
        expect(loc('#sex')).to_be_hidden()
        next_step()
        expect(loc('#egError')).to_contain_text('10 หลัก')
        loc('#phone').fill('0800000042')
        loc('#phone').press('Enter')
        visible('sex','egBack','egNext')
        expect(loc('#phone')).to_be_hidden()
        loc('#sex').select_option('f')
        next_step()
        visible('dd','mm','yy','uxYearSwitch')
        for key,val in [('dd','29'),('mm','2'),('yy','2536')]:loc('#'+key).select_option(val)
        next_step()
        expect(loc('#egError')).to_contain_text('ปฏิทิน')
        loc('#uxYearSwitch').click()
        loc('#yy').select_option('2535')
        expect(loc('#yy option:checked')).to_have_text('1992')
        next_step()
        visible('hh','mi','notime')
        loc('#notime').check()
        next_step()
        visible('prov')
        loc('#prov').select_option('0')
        next_step()
        visible('job','uxPickJob')
        loc('#job').fill('ครู')
        next_step()
        visible('uxReview','egEdits','gobtn')
        expect(loc('#uxReview')).to_contain_text('ไม่ทราบเวลาเกิด')
        loc('#egEdits button').nth(3).click()
        loc('#notime').uncheck()
        for k in ('hh','mi'):loc('#'+k).select_option('0')
        next_step()
        expect(loc('#uxReview')).to_contain_text('00:00')
        expect(loc('#egWho')).to_contain_text('080-000-0042')
        run_analysis(page)
        expect(loc('#egHead')).to_be_hidden()
        expect(loc('#egPlain')).to_be_visible()
        first=loc('#egPlain button[aria-label^="อ่านเรื่อง"]').first
        label=first.inner_text()
        first.click()
        expect(loc('#result .sktopic[open] summary h3').filter(has_text=label).first).to_be_visible()
        assert page.evaluate("window.steps20.some(x=>x.step==='guide_done')")
        page.goto(REPORT+'?guide=1#return-report')
        decline_tracking(page)
        expect(loc('#plkReturn')).to_be_visible()
        expect(loc('#egHead')).to_be_attached()
        page.wait_for_timeout(180)  # Cover the deferred auto-start on guide links.
        expect(loc('#egStart')).to_be_hidden()
        expect(loc('#egHead')).to_be_hidden()
        page.goto(REPORT)
        decline_tracking(page)
        loc('#egStart').click()
        loc('#egFull').click()
        visible('phone','sex','dd','mm','yy','hh','mi','prov')
        print(width,'guided form, review and real free report passed')
    finally:
        ctx.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        opts=dict(headless=True,args=['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND'])
        if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
        browser=pw.chromium.launch(**opts)
        try:
            for width in (320,390):check_guide(browser,width)
        finally:browser.close()
