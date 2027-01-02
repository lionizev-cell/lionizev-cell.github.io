"""Exercise real report markup only on intercepted, in-memory pages. No live events or payments."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import expect
from report_mobile import REPORT, ORIGIN, decline_tracking, fits, offline
from reading40 import _free_analysis
from choices51 import check_choices51
from ebook53_qa import check_ebook53
from home54_qa import check_home54
from share63_qa import check_share63
from metrics64 import check_metrics64, check_rates64
from guide70 import check_guide70


def check_journey50(browser):
    check_guide70(browser)
    check_home54(browser)
    check_rates64(browser)
    check_metrics64(browser)
    check_share63(browser)
    check_ebook53(browser)
    check_choices51(browser)
    for width in (320,390,1280):
        ctx = browser.new_context(viewport={"width":width,"height":800},is_mobile=width<600,
                 has_touch=width<600,locale="th-TH",timezone_id="Asia/Bangkok",
                 reduced_motion="reduce",service_workers="block")
        faults, images, requests = [], [], []
        def route(r):
            url=urlsplit(r.request.url)
            if r.request.method=='POST':
                requests.append('POST')
            if url.path=='/smpimg.json' and url.netloc=='www.palangtuaylek.com':
                images.append('sample')
                if width==1280:
                    return r.abort()
                return r.fulfill(path=str(Path.cwd()/'smpimg.json'), content_type='application/json')
            return offline(r)
        ctx.route('**/*',route)
        try:
            page=ctx.new_page()
            page.set_default_timeout(10_000)
            page.on('pageerror',lambda e:faults.append(str(e)))
            page.goto(ORIGIN+'/')
            loc=page.locator
            if width==390:
                loc('#plkGaChoice button[data-choice=yes]').click()
            else:
                decline_tracking(page)
            loc('#qkn').fill('0800000042')
            loc('#qk button[type=submit]').click()
            expect(loc('.q50-picker .summary button')).to_have_count(3,timeout=12000)
            fits(page,'.q50-picker',())
            fits(page,'.q50-deck',())
            fits(page,'.q50-plan',())
            expect(loc('.q50-plan')).to_contain_text('5 เบอร์ใน 30 วัน')
            expect(loc('.q50-offer .old-report')).to_have_attribute('href','palangtuaylek.html#return-report')
            total=0
            for btn in loc('.q50-picker .summary button').all():
                n=int(btn.locator('b').inner_text())
                total+=n
                if n==0:
                    assert btn.is_disabled()
                    continue
                btn.click()
                expect(loc('.q50-row')).to_have_count(n)
                name=loc('.q50-row span').first.inner_text()
                loc('.q50-row').first.click()
                expect(loc('.q50-match')).to_contain_text(name)
                expect(loc('.q50-match')).to_be_focused()
                loc('.q50-back').click()
                expect(btn).to_be_focused()
            assert total==15
            expect(loc('#qko > details.read-more')).not_to_have_attribute('open','')
            before=len(images)
            loc('.q50-actions .plk-preview').click()
            expect(loc('.q50-preview')).to_be_visible()
            if width==1280:
                expect(loc('.q50-view a')).to_have_attribute('href',REPORT+'#sample399')
                page.keyboard.press('Escape')
            else:
                page.wait_for_function("document.querySelector('.q50-view img')?.naturalWidth > 0")
                fits(page,'.q50-preview',())
                assert len(images)==before+1
                for i in [2,3]:
                    loc('.q50-controls button').last.click()
                    expect(loc('.q50-status')).to_contain_text(str(i)+' / 3')
                expect(loc('.q50-controls button').last).to_be_disabled()
                loc('.q50-controls button').nth(1).click()
                expect(loc('.q50-view.zoom')).to_be_visible()
                loc('.q50-resume').click()
                expect(loc('.q50-actions a[data-plk-action=start]')).to_be_focused()
            expect(loc('.q50-preview')).to_have_count(0)
            expect(loc('#qkn')).to_have_value('0800000042')
            events=page.evaluate('JSON.stringify(window.dataLayer||[])')
            assert '0800000042' not in events and 'report_399_slip_confirmed' not in events
            if width==390:
                assert events.count('easy20_quick_group')==1 and events.count('easy20_quick_sample')==1
                loc('.q50-actions [data-plk-action=start]').click()
                page.wait_for_url(REPORT+'#deep399')
                expect(loc('#phone')).to_have_value('0800000042')
                expect(loc('#payqr')).to_have_count(0)
                _free_analysis(page)
                expect(loc('#result section.o50')).to_be_visible(timeout=12_000)
                loc('.o50-bridge #report52 .jump51').click()
                expect(loc('#hpay')).to_be_focused()
                expect(loc('#payopen')).to_be_hidden()
                expect(loc('.o50-restore')).to_have_attribute('href','#return-report')
                loc('.o50 .paygo .plk-preview').click()
                expect(loc('.o50-pages .smpb span')).to_have_count(3)
                fits(page,'.o50-pages',())
                loc('.o50-back').click()
                expect(loc('#hpay')).to_be_focused()
                expect(loc('#payqr')).to_be_hidden()
                page.wait_for_function("() => window.dataLayer.some(e=>e[1]==='easy20_offer_seen')")
                events=page.evaluate('JSON.stringify(window.dataLayer)')
                assert '0800000042' not in events
                assert 'easy20_offer_sample' in events and 'easy20_offer_jump' in events
                assert 'report_399_click' not in events and 'report_399_slip_confirmed' not in events
                loc('#payhave').click()
                expect(loc('#ucode')).to_be_focused()
                expect(loc('#payqr')).to_be_hidden()
            else:
                assert 'easy20_quick_' not in events
                loc('#qkn').fill('0800000043')
                expect(loc('.q50-offer')).to_have_count(0)
                loc('#erase').click()
                loc('#see').click()
                expect(loc('#qko .q50-picker')).to_be_visible()
                expect(loc('#qko .q50-offer, #qko [data-plk-action=start]')).to_have_count(0)
            assert not faults,faults[:3]
            print('Free reading, anonymous consent, example, preserved inputs and existing-report links passed',width,flush=True)
        finally:
            ctx.close()
