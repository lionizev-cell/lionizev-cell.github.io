"""Mobile paid paths with disposable keys, mocked replies and no network access."""
import json
from urllib.parse import urlsplit
from playwright.sync_api import expect
from report_mobile import FILES, decline_tracking, offline
from success_test import _test_document, _LOCAL, _PAGE, _PHONE, _CHART


def check_journeys(browser):
    doc, first = _test_document(FILES[_PAGE].read_text(encoding='utf-8'))
    posts = []
    extra = '0800000023'
    def isolated(route):
        req = route.request
        u = urlsplit(req.url)
        if req.method == "POST":
            data = json.loads(req.post_data_buffer)
            posts.append(data.get("action", "unknown"))
            if data.get('action') == 'p2code' and data.get('key') == _PHONE and data.get('code') == '001122' and data.get('chart') == _CHART:
                response = first
            else:
                response = {'ok':False,'msg':'offline'}
            route.fulfill(status=200, headers={'Access-Control-Allow-Origin':_LOCAL},
                          content_type='application/json',body=json.dumps(response))
            return
        if req.method=='GET' and f'{u.scheme}://{u.netloc}'==_LOCAL:
            if u.path==_PAGE:
                route.fulfill(content_type='text/html; charset=utf-8',body=doc)
                return
            f=FILES.get(u.path)
            if f and f.is_file():
                route.fulfill(path=str(f))
                return
        offline(route)
    context=browser.new_context(viewport={'width':360,'height':780},locale='th-TH',timezone_id='Asia/Bangkok',
        service_workers='block',is_mobile=True,has_touch=True,reduced_motion='reduce')
    context.route("**/*",isolated)
    try:
        page=context.new_page()
        page.set_default_timeout(10000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(_LOCAL+_PAGE+'#return-report')
        decline_tracking(page)
        loc=page.locator
        loc('#r399Manual').click()
        loc('#r10Code').fill('001122')
        loc('#phone').fill(_PHONE)
        for k,v in (('sex','f'),('dd','12'),('mm','5'),('yy','2535'),('hh','8'),('mi','23'),('prov','0')):
            loc('#'+k).select_option(value=v)
        expect(loc('#uxReview')).to_contain_text("08:23")
        expect(loc('#payqr')).to_be_hidden()
        assert not posts
        loc('#r10Check').evaluate("b=>b.click()")
        expect(loc('#deep .r399Tools')).to_contain_text('เหลือ 3 เบอร์',timeout=20000)
        expect(loc('#r10Code')).to_have_value('')
        assert posts==['p2code'],posts
        print("One-screen code lookup passed")
        loc('#phone').fill(extra)
        loc('#gobtn').evaluate("b=>b.click()")
        expect(loc('#r10Pass')).to_contain_text("เหลือ 3")
        expect(loc('#r10Pass')).to_contain_text("เหลือ 2")
        expect(loc('#payqr')).to_be_hidden()
        loc('#r10Skip').click()
        expect(loc('#r10Confirm')).to_be_hidden()
        assert posts==['p2code'], posts
        loc('#r10Skip').click()
        loc('#r10Confirm').evaluate('b=>{b.click();b.click()}')
        expect(loc('#r10Pass [role=status]')).to_contain_text('อย่าเพิ่งโอนซ้ำ')
        assert posts==['p2code','p2pass'], posts
        expect(loc('#deep')).to_be_hidden()
        assert page.evaluate("k=>PLKPAY.passInfo(k).n",_CHART)==2
        loc('#phone').fill(_PHONE)
        loc('#gobtn').evaluate("b=>b.click()")
        expect(loc('#deep .r399Tools')).to_be_visible()
        expect(loc('#r10Pass')).to_have_count(0)
        assert len(posts)==2 and not errors,(posts,errors[:2])
        print("No automatic pass, free skip, explicit double-click, denial and old report passed")
    finally:
        context.close()
