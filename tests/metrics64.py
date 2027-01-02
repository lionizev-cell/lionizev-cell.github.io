"""Offline view/click denominators. Use a static result shell, never a live GA, LINE or purchase."""
from pathlib import Path
from report_mobile import ORIGIN, REPORT

HTML = """<!doctype html><meta charset=utf-8>
<style>
body {margin:0}
.choice51 {height:720px;display:flex;align-items:center;justify-content:center}
button {height:48px}
#dock40 {position:fixed;bottom:0;left:0;right:0;height:60px}
</style>
<div style="height:900px"></div>
<div id=result><div id=deep hidden></div><div id=qko><div class=q50-offer>
<div class=plans51>
<div class=choice51 id=plan52><button data-plk-action=plan>PRIVATE_SAMPLE</button></div>
<div class=choice51 id=source52><button data-plk-action=source>PRIVATE_SAMPLE</button></div>
<div class=choice51 id=report52><button class=jump51>PRIVATE_SAMPLE</button></div>
</div></div></div></div>
<div id=dock40></div>
<script src="/plk-measure.js"></script>
<script>
function ready() {
  dispatchEvent(new CustomEvent('plk-plans-ready',{detail:document.querySelector('.plans51')}));
}
</script>"""


def check_metrics64(browser):
    def offline(route):
        if route.request.url == ORIGIN + '/plk-measure.js':
            return route.fulfill(path=str(Path.cwd() / 'plk-measure.js'))
        if route.request.url in (ORIGIN + '/', REPORT):
            return route.fulfill(content_type='text/html', body=HTML)
        route.abort()

    for url in (ORIGIN + "/", REPORT):
        ctx = browser.new_context(viewport={"width": 390, "height": 480}, service_workers="block")
        ctx.route("**/*", offline)
        try:
            page = ctx.new_page()
            page.set_default_timeout(5000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(url)
            loc = page.locator
            def events():
                return page.evaluate("""() => (window.dataLayer||[]).filter(e=>e[0]==='event')
                    .map(e=>e[1]).filter(s=>/^(card_|package_|free_result_ready)/.test(s))""")

            def frames():
                page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))')

            loc('#plkGaChoice [data-choice=yes]').click()
            page.evaluate('scrollTo(0,0); ready(); ready()')
            frames()
            assert events() == ['free_result_ready'], events()
            page.evaluate("scrollTo(0, 800)")  # More than half of usable screen but less than half of card.
            page.wait_for_function("window.dataLayer.some(x=>x[1]==='card_2999_view')")
            page.evaluate("document.querySelector('#plan52 button').click()")
            assert events() == ['free_result_ready', 'card_2999_view'], events()
            for card, number in [('plan52','2999'), ('source52','5999'), ('report52','399')]:
                btn = loc('#' + card + ' button')
                btn.click()
                btn.click()
                assert events().count('card_' + number + '_view') == 1, events()
                assert events().count('card_' + number + '_first_interest') == 1, events()
                assert events().count('package_' + number + '_interest') == 2, events()
            page.evaluate("scrollTo(0, 900); const p=document.querySelector('.plans51'); p.replaceWith(p.cloneNode(true)); ready()")
            frames()
            assert events().count('card_2999_view') == 2, events()
            before = events()
            if url == REPORT:
                page.evaluate("document.querySelector('#deep').hidden=false")
            else:
                loc('#plkGaEdit').evaluate('el => el.click()')
                loc('#plkGaChoice [data-choice=no]').click()
            loc('#source52 button').click()
            frames()
            assert events() == before and not errors, (events(), errors)
            assert 'PRIVATE_SAMPLE' not in page.evaluate('JSON.stringify(window.dataLayer)')
        finally:
            ctx.close()
    print("Verified package views, first interest, repeated taps, consent withdrawal and paid exclusions", flush=True)
