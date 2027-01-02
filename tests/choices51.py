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
    # Only fixed, chosen options reach the corresponding editable LINE draft.
    expect(panel.locator(".example56")).to_have_count(2)
    expect(panel.locator("#plan52 .example56")).to_contain_text("ตัวอย่างสมมติ")
    expect(panel.locator("#source52 .example56")).to_contain_text("ไม่ใช่เบอร์ในสต็อก")
    expect(panel.locator(".credit58")).to_contain_text("ถ้าหาเบอร์ไม่ได้ภายใน 30 วัน")
    expect(panel.locator(".credit58")).to_contain_text("2,999 บาทหักเป็นส่วนลด")
    fits(page, ".plans51", ("goal62","budget57"))
    for quote in panel.locator(".review60").all():
        assert quote.locator('img,a').count() == 0
        expect(quote).to_contain_text("อนุญาตให้เผยแพร่")
    goal, budget = panel.locator("#goal62"), panel.locator("#budget57")
    first, second = panel.locator("#plan52 .line51"), panel.locator("#source52 .line51")
    originals = [x.get_attribute('href') for x in (first,second)]
    goal.select_option(label="ค้าขาย")
    budget.select_option(label="8,000 บาท")
    assert unquote(first.get_attribute('href')) == unquote(originals[0]) + "\nเป้าหมาย ค้าขาย"
    assert unquote(second.get_attribute('href')) == unquote(originals[1]) + "\nเป้าหมาย ค้าขาย\nงบ 8,000 บาท"
    goal.select_option(value="")
    budget.select_option(value="")
    assert originals == [x.get_attribute('href') for x in (first,second)]
    assert "ค้าขาย" not in page.evaluate("JSON.stringify(window.dataLayer||[])")
    if home:
        expect(page.locator("#qko .pair-overview .read55")).to_be_visible()
        page.locator("#qko .read55").click()
        expect(page.locator("#qko .q50-match")).to_be_focused()
        page.locator("#qko .q50-back").click()
    else:
        page.locator("#egPlain .read55").click()
        expect(page.locator(".r50-steps")).to_be_visible()
        expect(page.locator("#deep")).to_be_hidden()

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
    # This test page and its sentinel text exist only in an isolated memory context.
    ctx = browser.new_context(service_workers="block")
    ctx.route("**/*", offline)
    try:
        from pathlib import Path
        page = ctx.new_page()
        js = Path('choices51.js').read_text()
        a = js.index("const approvedReviews60 = [") + len("const approvedReviews60 = [")
        b = js.index("];", a)
        fixtures = """
          {service:'plan52',quote:'TEST BLOCKED'},
          {service:'plan52',approved:true,quote:'TEST 123'},
          {service:'source52',approved:false,quote:'TEST BLOCKED'},
          {service:'source52',approved:true,quote:'TEST ALLOWED'}
        """
        page.add_script_tag(content=js[:a]+fixtures+js[b:])
        page.evaluate("() => {document.body.append(PLKChoices51(document.createElement('button')))}")
        expect(page.locator('.review60')).to_have_count(1)
        expect(page.locator('#source52 blockquote')).to_contain_text('TEST ALLOWED')
        print('Review permission, service and redaction guards passed', flush=True)
    finally:
        ctx.close()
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
