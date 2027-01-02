"""Exercise the live chart renderer offline, with synthetic inputs and no remote calls."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def check_bridge80(browser):
    root = Path(__file__).resolve().parents[1]
    origin = "https://chart.test"
    assets = {"/duang.html", "/bridge80.js", "/plk-campaign.js", "/plk-site.css", "/plk-mark.png",
              "/paths40.js", "/paths40.css", "/logo.jpg"}
    for width in (320, 1280):
        mobile = width < 700
        context = browser.new_context(viewport={"width":width, "height":844}, is_mobile=mobile,
                                      has_touch=mobile, reduced_motion="reduce", service_workers="block",
                                      locale="th-TH", timezone_id="Asia/Bangkok")
        visits = []

        def local(route):
            req = route.request
            u = urlsplit(req.url)
            if req.method != "GET" or not req.url.startswith(origin + "/"):
                return route.abort()
            if u.path == "/":
                visits.append((u.query, req.headers.get("referer")))
                return route.fulfill(content_type="text/html", body='<input id="qkn">')
            if u.path in assets and (root / u.path[1:]).is_file():
                return route.fulfill(path=root / u.path[1:])
            return route.abort()

        context.route("**/*", local)
        page = context.new_page()
        page.set_default_timeout(9000)
        loc = page.locator
        try:
            page.goto(origin + "/duang.html")
            page.evaluate("() => window.PLKPAY.ready.then(() => true)")
            cta = loc("#result #duangPhone80 a")
            submit = loc("#f button[type=submit]")
            expect(cta).to_have_count(0)
            submit.evaluate("b=>b.scrollIntoView({block:'center'})")
            submit.click()
            expect(loc("#err")).to_contain_text("วันเกิด")
            expect(cta).to_have_count(0)
            loc("#name").fill("Synthetic Test")
            loc("#date").fill("1995-06-15")
            loc("#time").fill("12:00")
            loc("#prov").select_option(index=1)
            for clock in ("12:00", "13:00"):
                if clock == "13:00":
                    loc("#time").fill(clock)
                    expect(cta).to_have_count(0)
                submit.evaluate("b=>b.scrollIntoView({block:'center'})")
                submit.click()
                expect(loc("#result #s-topics")).to_be_visible()
                expect(loc("#result #paywall")).to_have_count(1)
                expect(cta).to_have_count(1)
                expect(cta).to_be_visible()
                expect(cta).to_have_attribute("href", "/?from=duang#qkn")
                expect(cta).to_have_attribute("rel", "noopener noreferrer")
                expect(cta).to_have_attribute("target", "_blank")
                assert cta.evaluate("""a => {
                    const box=a.getBoundingClientRect();
                    return box.left >= -1 && box.right <= innerWidth + 1 && box.height >= 36;
                }""")
            assert not visits
            page.emulate_media(media="print")
            expect(loc("#duangPhone80")).to_be_hidden()
            page.emulate_media(media="screen")
            cta.evaluate("a=>a.scrollIntoView({block:'center'})")
            with context.expect_page(timeout=9000) as opened:
                cta.click()
            target = opened.value
            expect(target).to_have_url(origin + "/?from=duang#qkn")
            assert target.evaluate("() => !window.opener && !document.referrer")
            assert visits == [("from=duang", None)]
            target.close()
            expect(loc("#s-sum")).to_be_visible()
            print("Chart to quick check passed", width)
        finally:
            context.close()


if __name__ == "__main__":
    with sync_playwright() as driver:
        chromium = driver.chromium.launch()
        try:
            check_bridge80(chromium)
        finally:
            chromium.close()
