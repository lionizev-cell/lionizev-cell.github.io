"""Offline journey from both free results to budget-filtered inventory.
Only generated examples and local fixtures. No checkout, messages or live reads.
"""
import json
import os
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from reading40 import _free_analysis
from report_mobile import ORIGIN, REPORT, decline_tracking, fits, offline

STOCK = [
    ["0800007101", 5999, "AIS เติมเงิน", "", 0, 0],
    ["0800007102", 8000, "True รายเดือน", "เดือนละ 399 สัญญา 12 เดือน", 0, 0],
    ["0800007103", 2000, "AIS เติมเงิน", "", 1, 0],    # sold
    ["0800007104", 3000, "AIS เติมเงิน", "", 2, 0],    # reserved
    ["0800007105", 8001, "AIS เติมเงิน", "", 0, 0],    # over budget
    ["0800007106", 0, "AIS เติมเงิน", "", 0, 0],       # price unknown
]


def check_stock80(browser):
    for home, width in [(True, 320), (False, 390)]:
        ctx = browser.new_context(
            viewport={"width": width, "height": 840}, has_touch=True, is_mobile=True,
            locale="th-TH", timezone_id="Asia/Bangkok", reduced_motion="reduce",
            service_workers="block")
        errors, forbidden, catalog = [], [], []

        def intercept(route):
            req = route.request
            parsed = urlsplit(req.url)
            if req.method == "GET" and parsed.path == "/stock.json" and req.url.startswith(ORIGIN + "/"):
                catalog.append(True)
                return route.fulfill(body=json.dumps(STOCK), content_type="application/json")
            if req.method == "POST" or parsed.hostname in ("line.me", "lin.ee") or "0800000042" in req.url:
                forbidden.append((req.method, parsed.hostname))
            return offline(route)

        ctx.route("**/*", intercept)
        try:
            page = ctx.new_page()
            page.set_default_timeout(12000)
            page.on("pageerror", lambda error: errors.append(str(error)))
            loc = page.locator
            page.goto(ORIGIN + "/" if home else REPORT + "?v=a")
            decline_tracking(page)
            if home:
                loc("#qkn").fill("0800000042")
                loc("#qk button[type=submit]").click()
            else:
                _free_analysis(page)
            link = loc("#source52 #browse80")
            expect(link).to_be_visible(timeout=15000)
            expect(link).to_have_attribute("href", "/palangtuaylek.html#stock" if home else "#stock")
            for opt, max_price in [("1", 5999), ("3", 10000), ("4", 15000), ("5", None), ("2", 8000)]:
                loc("#budget57").select_option(value=opt)
                assert json.loads(link.get_attribute("data-pre")) == ({"max": max_price} if max_price else {})
            fits(page, "#source52", ("browse80",))
            link.click()
            expect(loc("#stock")).to_be_visible(timeout=15000)
            expect(loc("#stmax")).to_have_value("8000")
            expect(loc("#stmanual")).to_be_visible()
            expect(loc("#stfiltersummary")).to_contain_text("8,000")
            panel = loc("#stockShort80")
            shortcuts = panel.locator("button")
            expect(panel).to_contain_text("7101", timeout=15000)
            expect(panel).to_contain_text("7102")
            expect(shortcuts).to_have_count(2)
            assert catalog
            assert page.url.endswith("#stock")
            assert page.evaluate("sessionStorage.getItem('plkStkPreset')") is None
            fits(page, "#stockShort80", ())
            shortcuts.filter(has_text="7102").click()
            expect(loc("#stlist li:focus .exn")).to_contain_text("7102")
            expect(loc("#stlist [data-buyslot] > *")).to_have_count(0)
            loc("#stmax").fill("5999")
            expect(shortcuts).to_have_count(1)
            expect(shortcuts).to_contain_text("7101")
            loc("#stmax").fill("4000")
            expect(shortcuts).to_have_count(0)
            expect(panel).to_contain_text("ยังไม่พบเบอร์พร้อมขาย")
            loc("#stmax").fill("๘๐๐๐")
            expect(shortcuts).to_have_count(2)
            assert not errors, errors[:3]
            assert not forbidden, forbidden[:3]
            print("Stock budget, availability and no checkout passed", "home" if home else "phone", width, flush=True)
        finally:
            ctx.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=os.environ.get("CHROMIUM_PATH"),
                                     args=["--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND"])
        try:
            check_stock80(browser)
        finally:
            browser.close()
