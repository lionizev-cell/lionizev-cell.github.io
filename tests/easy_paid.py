"""Offline signed payment and account tests. HTTP requests never leave the local fixture."""
import json
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect
from report_mobile import FILES, TEST_SLIP, decline_tracking, run_analysis, fits
from success_test import _test_document, _LOCAL, _PAGE, _KEY, _PHONE, _CHART, _RAW


def _exercise(browser, scenario):
    source = FILES[_PAGE].read_text(encoding="utf-8")
    doc, receipt = _test_document(source)
    endpoint = re.search(r'var API="(https://script[.]google[.]com/macros/s/[^"]+/exec)"', source)[1]
    calls, errors, leaks = [], [], []

    def isolate(route):
        req = route.request
        target = urlsplit(req.url)
        if req.method == "GET" and f"{target.scheme}://{target.netloc}" == _LOCAL:
            if target.path == _PAGE:
                route.fulfill(status=200, content_type="text/html; charset=utf-8", body=doc)
                return
            path = FILES.get(target.path)
            if path and path.is_file():
                route.fulfill(path=str(path))
                return
        if req.method == "POST" and req.url == endpoint:
            data = json.loads(req.post_data_buffer)
            name = data.get("action")
            if name in ("p2recover399", "p2resume399", "p2slip", "p2pass", "p2code"):
                calls.append(data)
                reply = {"ok": False, "msg": "หลังบ้านตอบช้า", "reason": "unmatched"}
                if name in ("p2recover399", "p2resume399") and scenario == "confirmed":
                    reply = receipt
                if scenario == "invalid" and name == "p2recover399":
                    reply = {**receipt, "rc": [{"p": _KEY, "s": "INVALID"}]}
                route.fulfill(status=200, content_type="application/json",
                              headers={"Access-Control-Allow-Origin": _LOCAL}, body=json.dumps(reply))
                return
        if any(x in (req.url + str(req.post_data)) for x in (_PHONE, _RAW, _KEY)):
            leaks.append(req.method)
        route.abort("blockedbyclient")

    ctx = browser.new_context(viewport={"width": 360, "height": 780}, locale="th-TH",
                              timezone_id="Asia/Bangkok", service_workers="block", is_mobile=True,
                              has_touch=True, reduced_motion="reduce")
    ctx.route("**/*", isolate)
    try:
        page = ctx.new_page()
        page.set_default_timeout(12_000)
        page.on("pageerror", lambda event: errors.append(str(event)))
        page.goto(_LOCAL + _PAGE)
        decline_tracking(page)
        loc = page.locator
        page.wait_for_function("typeof window.plkPaidOpen==='function' && typeof window.plkBuy20==='function' && typeof window.PLKPAY?.service20==='function'")
        page.evaluate("window.plkPaidOpen('paid')")
        fits(page, "#plkReturn", ("p20Status", "p20History", "p20Lost", "p20Code", "r399Login"))
        expect(loc("#r399Recover")).to_be_hidden()
        loc("#p20Code").click()
        expect(loc("#r10Code")).to_be_visible()
        loc("#r10Back").click()
        page.evaluate("window.plkPaidOpen('pending')")
        loc("#p20Recheck").click()
        expect(loc("#r399Pick")).to_be_visible()
        loc("#r399RecoverBack").click()
        page.evaluate("window.plkPaidOpen('pending')")
        fits(page, "#plkReturn", ("p20Recheck", "p20First", "p20History", "p20Help"))
        assert not calls
        loc("#p20First").click()
        expect(loc("#p20Upload")).to_be_visible()
        expect(loc("#phone")).to_be_visible()
        # Take the first-time upload path through the original fields, not a second profile.
        if loc("#egFull").is_visible():
            loc("#egFull").click()
        loc("#phone").fill(_PHONE)
        loc("#notime").uncheck()
        for field, value in (("sex", "f"), ("dd", "12"), ("mm", "5"), ("yy", "2535"),
                             ("hh", "8"), ("mi", "23"), ("prov", "0")):
            loc("#" + field).select_option(value=value)
        run_analysis(page)
        expect(loc("#p20Reminder")).to_be_visible()
        expect(loc("#payqr")).to_be_hidden()
        loc("#slipfile").set_input_files(dict(name="synthetic.png", mimeType="image/png", buffer=TEST_SLIP))
        assert not calls
        loc("#slipgo").evaluate("b=>{b.click();b.click()}")
        if scenario == "confirmed":
            expect(loc("#deep .r399Tools")).to_contain_text("เหลือ 3 เบอร์", timeout=25000)
            page.evaluate("window.plkPaidOpen('account')")
            expect(loc("#r399Local .p20Card")).to_contain_text("เหลือ 3 เบอร์")
            expect(loc("#r399Local")).not_to_contain_text(_PHONE)
            loc("#r399Local .p20Card summary").click()
            loc("#r399Local .p20Card button").evaluate("b=>{b.click();b.click()}")
            expect(loc("#r399Local .p20Card [role=status]")).to_contain_text("ตรวจพบสิทธิ์เดิมแล้ว")
            assert [c["action"] for c in calls] == ["p2slip", "p2recover399", "p2resume399"]
            assert page.evaluate("localStorage.getItem('plk_recent_check')") is None
            assert page.evaluate("chart=>JSON.parse(localStorage.getItem('plk_pass'))[chart].n", _CHART) == 2
        else:
            expect(loc("#p20Issue")).to_be_visible(timeout=25000)
            expect(loc("#deep")).to_be_hidden()
            assert not page.evaluate("key=>JSON.parse(localStorage.getItem('plk_rc')||'{}')[key]", _KEY)
            loc("#p20Issue").evaluate("b=>b.click()")
            expect(loc("#p20Menu")).to_contain_text("ยังยืนยันผล")
            assert [c["action"] for c in calls] == ["p2slip", "p2recover399"]
        assert calls[1] == {"action": "p2recover399", "raw": _RAW, "chart": _CHART, "key": _PHONE}
        assert not page.evaluate("raw=>JSON.stringify([localStorage,sessionStorage]).includes(raw)", _RAW)
        assert not errors and not leaks, (errors, leaks)
        print("Offline payment status test passed", scenario)
    finally:
        ctx.close()


def check_paid(browser):
    for scenario in ("confirmed", "unmatched", "invalid"):
        _exercise(browser, scenario)
