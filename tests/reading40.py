"""Run from the project root. Both contexts are isolated and all traffic is routed offline."""
import os
import re

from playwright.sync_api import expect, sync_playwright
from report_mobile import REPORT, decline_tracking, fits, offline


def _free_analysis(page):
    loc = page.locator
    expect(loc("#phone")).to_be_visible()
    loc("#phone").fill("0800000042")
    for name, value in (("sex", "f"), ("dd", "12"), ("mm", "5"), ("yy", "2535"),
                        ("hh", "8"), ("mi", "23"), ("prov", "0")):
        loc("#" + name).select_option(value=value)
    expect(loc("#gobtn")).to_be_enabled()
    loc("#gobtn").evaluate("el => el.click()")
    expect(loc("#result.sk .skfirst .skdial .score")).to_be_visible(timeout=20_000)
    expect(loc("#result #h1r")).not_to_contain_text("ตัวอย่าง")
    expect(loc("#deep")).to_be_hidden()
    expect(loc("#plkBrief399")).to_have_count(0)


def _reading(page):
    loc = page.locator
    button = loc("#result.sk .skfirst .r40-tools button")
    # The site loads the enhancement after the base report template, in either order.
    expect(button).to_be_visible(timeout=15_000)
    page.wait_for_function("""() => {
      const b = document.querySelector('#result .r40-tools button');
      return b && getComputedStyle(b.parentElement).display === 'flex' && b.offsetHeight >= 44;
    }""")
    fits(page, "#result .r40-tools", ())
    folds = "#result .skfirst ol.story details.sfold"
    total = loc(folds).count()
    assert total >= 2
    assert button.evaluate(r"""el => {
      const ids = el.getAttribute('aria-controls').split(/\s+/);
      return ids.every(id => document.getElementById(id)?.matches('ol.story details.sfold'));
    }""")
    score = loc("#result .skfirst .skdial .score").inner_text()
    # Exercise both directions, regardless of the initially expanded topics.
    if button.get_attribute("aria-expanded") == "true":
        button.press("Enter")
        expect(loc(folds + "[open]")).to_have_count(0)
    button.press("Enter")
    expect(button).to_have_attribute("aria-expanded", "true")
    expect(loc(folds + "[open]")).to_have_count(total)
    button.press("Enter")
    expect(button).to_have_attribute("aria-expanded", "false")
    expect(loc(folds + "[open]")).to_have_count(0)
    loc(folds + " > summary").first.press("Enter")
    expect(loc(folds + "[open]")).to_have_count(1)
    assert score == loc("#result .skfirst .skdial .score").inner_text()

    pay = loc('#result section.pay[aria-labelledby="hpay"]')
    expect(pay.locator(".r40-compare")).to_be_visible(timeout=12_000)
    fits(page, "#result .r40-compare", ())
    expect(pay.locator(".r40-compare dt")).to_have_text(["ผลฟรี", "รายงาน 399 บาท"])
    expect(pay.locator(".skprice")).to_contain_text("1 พื้นดวง")
    expect(pay.locator(".skterms")).to_contain_text(re.compile(r"5\s*เบอร์.*30\s*วัน"))
    expect(pay.locator(".r40-compare")).to_contain_text("ไม่รวมค่าซิม")
    expect(pay.locator("#payex")).to_be_visible()
    extra = pay.locator(".r40-benefits")
    extra.locator("summary").press("Enter")
    expect(extra.locator("li").first).to_be_visible()
    extra.locator("summary").press("Enter")
    expect(extra.locator("li").first).to_be_hidden()
    expect(pay.locator("#paybuy")).to_be_visible()
    expect(pay.locator("#payopen")).to_be_hidden()
    expect(loc("#payqr")).to_be_hidden()
    expect(loc("#deep")).to_be_hidden()
    # Invalidation must remove the old comparison and controls, including after async setup.
    loc("#phone").fill("0800000043")
    expect(loc("#result .r40-tools, #result .r40-compare, #paybuy")).to_have_count(0)


def check_reading40(browser):
    for width, app in ((360, False), (390, True)):
        ctx = browser.new_context(viewport={"width": width, "height": 800},
                                  is_mobile=True, has_touch=True, locale="th-TH",
                                  timezone_id="Asia/Bangkok", reduced_motion="reduce",
                                  service_workers="block")
        ctx.route("**/*", offline)
        try:
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.set_default_timeout(15_000)
            # Use the supported variant selector. Variant B already has its own comparison.
            page.goto(REPORT + ("?app=1&v=a" if app else "?v=a"))
            decline_tracking(page)
            _free_analysis(page)
            if app:
                expect(page.locator("html.plk-app")).to_have_count(1)
                expect(page.locator("#result .r40-compare")).to_have_count(0)
                for selector in ("#result section.pay", "#paybuy", "#payqr", "#paybar",
                                 '#result .rjump [data-j="hpay"]'):
                    expect(page.locator(selector)).to_be_hidden()
            else:
                _reading(page)
            assert not errors, errors[:3]
            print("Reading", width, "app exclusions" if app else "free topics and 399 offer", "passed", flush=True)
        finally:
            ctx.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        options = {"headless": True, "args": ["--disable-background-networking",
                                               "--host-resolver-rules=MAP * ~NOTFOUND"]}
        if os.environ.get("CHROMIUM_PATH"):
            options["executable_path"] = os.environ["CHROMIUM_PATH"]
        browser = pw.chromium.launch(**options)
        try:
            check_reading40(browser)
        finally:
            browser.close()
