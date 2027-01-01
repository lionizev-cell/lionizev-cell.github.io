"""Run from repo root with python tests/choices51.py. Local assets only, no LINE or checkout."""
import os
from urllib.parse import unquote

from playwright.sync_api import expect, sync_playwright

from reading40 import _free_analysis
from report_mobile import ORIGIN, REPORT, decline_tracking, fits, offline


def _consent(page, allowed):
    if allowed:
        page.locator('#plkGaChoice button[data-choice=yes]').click()
    else:
        decline_tracking(page)


def _choices(page, home, allowed):
    root = "#qko" if home else "#result"
    panel = page.locator(root + " .plans51")
    expect(panel).to_be_visible(timeout=12_000)
    expect(page.locator(".plans51")).to_have_count(1)
    fits(page, ".plans51", ())
    choices = panel.locator(".choice51")
    expect(choices).to_have_count(3)
    # Use rendered innerText so hidden descriptions cannot pass the copy checks.
    terms = (("2,999", "ไม่รวมค่าเบอร์", "จนกว่าจะได้เบอร์", "30 วัน"),
             ("5,999 บาทขึ้นไป", "งบ", "พร้อมใช้"),
             ("399", "คู่เลข", "5 เบอร์"))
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

    # Navigation must jump to an already visible card, without opening checkout or chat.
    fits(page, ".guide52", ())
    links = page.locator(root + " .guide52 a")
    expect(links).to_have_count(3)
    for i, card_id in enumerate(("plan52", "source52", "report52")):
        link = links.nth(i)
        expect(link).to_be_visible()
        expect(link).to_have_attribute("href", "#" + card_id)
        assert link.get_attribute("data-plk-action") is None
        expect(page.locator("#" + card_id)).to_have_count(1)
        expect(choices.nth(i)).to_have_attribute("id", card_id)
    links.first.click()
    expect(choices.first).to_be_in_viewport(ratio=0.5)
    expect(choices).to_have_count(3)
    for card in choices.all():
        expect(card).to_be_visible()
    for url in panel.locator("a[href]").evaluate_all("links => links.map(a => a.href)"):
        assert not any(value in unquote(url) for value in ("0800000042", "2535", "08:23"))
    for i, action, keyword in ((0, "plan", "สนใจวางเลข 2999"), (1, "source", "สนใจเบอร์ 5999")):
        link = choices.nth(i).locator(f'a[data-plk-action="{action}"]')
        expect(link).to_be_visible()
        url = unquote(link.get_attribute("href"))
        assert url == "https://line.me/R/oaMessage/@367xgtjh/?" + keyword
        assert link.bounding_box()["height"] >= 44
    def tracked():
        return page.evaluate('''() => (window.dataLayer||[]).map(x=>x[1]).filter(x=>
          typeof x==="string" && (x==="free_result_ready" || x.startsWith("package_")))''')
    if allowed:
        page.wait_for_function("() => (window.dataLayer||[]).some(e=>e[1]==='free_result_ready')")
    assert tracked() == (['free_result_ready'] if allowed else []), tracked()
    for entry in ('plan', 'source'):
        a = panel.locator(f'a[data-plk-action="{entry}"]')
        a.evaluate("el=>el.addEventListener('click',e=>e.preventDefault(),{once:true})")
        a.click()
    if home:
        start = choices.last.locator('a[data-plk-action="start"]')
        expect(start).to_be_visible()
        assert start.evaluate("a => a.href") == REPORT + "#deep399"
        start.evaluate("el=>el.addEventListener('click',e=>e.preventDefault(),{once:true})")
        start.click()
    else:
        expect(page.locator('#paybar')).to_be_hidden()
        expect(page.locator('#result .rjump .compare52')).to_be_visible()
        choices.last.locator(".jump51").click()
        expect(page.locator("#hpay")).to_be_focused()
        for target in ("#payopen", "#payqr", "#deep"):
            expect(page.locator(target)).to_be_hidden()

    expected = ['free_result_ready','package_2999_interest','package_5999_interest','package_399_interest']
    assert tracked() == (expected if allowed else []), tracked()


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
                    _consent(page, width == 390 and variant != "app")
                    loc("#qkn").fill("0800000042")
                    loc("#qk button[type=submit]").click()
                    _choices(page, home=True, allowed=width == 390)
                    loc("#qkn").fill("0800000043")
                    expect(loc(".plans51, .guide52")).to_have_count(0)
                    loc("#erase").click()
                    loc("#see").click()
                    expect(loc("#qko .q50-picker")).to_be_visible()
                    expect(loc(".plans51, .guide52")).to_have_count(0)
                else:
                    page.goto(REPORT + ("?app=1&v=a" if variant == "app" else "?v=" + variant))
                    _consent(page, width == 390 and variant != "app")
                    if variant != "app":
                        expect(loc("#egStart")).to_be_attached()
                    _free_analysis(page)
                    if variant == "app":
                        expect(loc("html.plk-app")).to_have_count(1)
                    else:
                        _choices(page, home=False, allowed=width == 390)
                        loc("#phone").fill("0800000043")
                    expect(loc(".plans51, .guide52")).to_have_count(0)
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
