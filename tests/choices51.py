"""Run from repo root with python tests/choices51.py. Local assets only, no LINE or checkout."""
import os
from urllib.parse import unquote

from playwright.sync_api import expect, sync_playwright

from reading40 import _free_analysis
from report_mobile import ORIGIN, REPORT, decline_tracking, fits, offline


def _choices(page, home):
    root = "#qko" if home else "#result"
    panel = page.locator(root + " .plans51")
    expect(panel).to_be_visible(timeout=12_000)
    expect(page.locator(".plans51")).to_have_count(1)
    fits(page, ".plans51", ())
    choices = panel.locator(".choice51")
    expect(choices).to_have_count(3)
    # Use rendered innerText so hidden descriptions cannot pass the copy checks.
    terms = (("399", "คู่เลข", "5 เบอร์"),
             ("2,999", "ไม่รวมค่าเบอร์", "จนกว่าจะได้เบอร์", "30 วัน"),
             ("5,999 บาทขึ้นไป", "งบ", "พร้อมใช้"))
    for card, phrases in zip(choices.all(), terms):
        expect(card).to_be_visible()
        content = " ".join(card.inner_text().split())
        for phrase in phrases:
            assert phrase in content, (phrase, content)
        assert card.evaluate("""el => {
            const r = el.getBoundingClientRect();
            return !el.closest('details:not([open])') && r.left >= -1 &&
                   r.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 2;
        }"""), content

    for url in panel.locator("a[href]").evaluate_all("links => links.map(a => a.href)"):
        assert not any(value in unquote(url) for value in ("0800000042", "2535", "08:23"))
    for i, action, amount in ((1, "plan", "2999"), (2, "source", "5999")):
        link = choices.nth(i).locator(f'a[data-plk-action="{action}"]')
        expect(link).to_be_visible()
        url = unquote(link.get_attribute("href"))
        assert url.startswith("https://line.me/R/oaMessage/@367xgtjh/?")
        assert amount in url.replace(",", "")
        assert link.bounding_box()["height"] >= 44
    if home:
        start = choices.first.locator('a[data-plk-action="start"]')
        expect(start).to_be_visible()
        assert start.evaluate("a => a.href") == REPORT + "#deep399"
    else:
        choices.first.locator(".jump51").click()
        expect(page.locator("#hpay")).to_be_focused()
        for target in ("#payopen", "#payqr", "#deep"):
            expect(page.locator(target)).to_be_hidden()


def check_choices51(browser):
    for width in (320, 390, 1280):
        for variant in ("home", "a", "b", "app"):
            if variant == "app" and width != 390:
                continue
            context = browser.new_context(
                viewport={"width": width, "height": 840}, has_touch=width < 600,
                is_mobile=width < 600, locale="th-TH", timezone_id="Asia/Bangkok",
                reduced_motion="reduce", service_workers="block")
            context.route("**/*", offline)
            try:
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.set_default_timeout(12_000)
                loc = page.locator
                if variant == "home":
                    page.goto(ORIGIN + "/")
                    decline_tracking(page)
                    loc("#qkn").fill("0800000042")
                    loc("#qk button[type=submit]").click()
                    _choices(page, home=True)
                    loc("#qkn").fill("0800000043")
                    expect(loc(".plans51")).to_have_count(0)
                    loc("#erase").click()
                    loc("#see").click()
                    expect(loc("#qko .q50-picker")).to_be_visible()
                    expect(loc(".plans51")).to_have_count(0)
                else:
                    page.goto(REPORT + ("?app=1&v=a" if variant == "app" else "?v=" + variant))
                    decline_tracking(page)
                    if variant != "app":
                        expect(loc("#egStart")).to_be_attached()
                    _free_analysis(page)
                    if variant == "app":
                        expect(loc("html.plk-app")).to_have_count(1)
                    else:
                        _choices(page, home=False)
                        loc("#phone").fill("0800000043")
                    expect(loc(".plans51")).to_have_count(0)
                assert not errors, errors[:3]
                print("Free result choices passed", width, variant, flush=True)
            finally:
                context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=os.environ.get("CHROMIUM_PATH"),
                                     args=["--disable-background-networking",
                                           "--host-resolver-rules=MAP * ~NOTFOUND"])
        try:
            check_choices51(browser)
        finally:
            browser.close()
