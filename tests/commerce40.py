"""Exercise the local SIM storefront at phone and desktop widths. No live requests."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://www.palangtuaylek.com"


def check_commerce40(browser):
    for width in (360, 1280):
        mobile = width < 600
        ctx = browser.new_context(
            viewport={"width": width, "height": 800}, is_mobile=mobile, has_touch=mobile,
            locale="th-TH", timezone_id="Asia/Bangkok", service_workers="block",
            reduced_motion="reduce",
        )
        requested, errors = set(), []

        def offline(route):
            req = route.request
            url = urlsplit(req.url)
            path = ROOT / url.path.lstrip("/")
            if (req.method == "GET" and f"{url.scheme}://{url.netloc}" == ORIGIN
                    and path.parent == ROOT and path.is_file() and not path.is_symlink()
                    and path.suffix in {".html", ".js", ".json", ".css", ".png", ".webp", ".svg"}):
                requested.add(path.name)
                return route.fulfill(path=str(path))
            return route.abort("blockedbyclient")

        ctx.route("**/*", offline)
        step = "load"
        try:
            page = ctx.new_page()
            page.set_default_timeout(12000)
            page.on("pageerror", lambda _: errors.append(True))
            loc = page.locator
            page.goto(ORIGIN + "/palangtuaylek.html#stock", wait_until="load")
            consent = loc('#plkGaChoice button[data-choice="no"]')
            if consent.is_visible():
                consent.evaluate("el => el.click()")
            page.wait_for_function("() => Boolean(window.__stkReady)")
            expect(loc("#stock.shop40")).to_be_visible()
            page.wait_for_function("""() => getComputedStyle(document.querySelector('#stock'))
                .getPropertyValue('--shopGold').trim() !== ''""")
            assert "stock.json" in requested
            page.evaluate("document.fonts.ready.then(()=>true)")

            def fits():
                assert page.evaluate("""() => {
                    const within = el => {
                        const r = el.getBoundingClientRect();
                        return !r.width || (r.left >= -1 && r.right <= innerWidth + 1);
                    };
                    return document.documentElement.scrollWidth <= innerWidth + 2 &&
                        [...document.querySelectorAll(
                           '#stock,#stfilters,#stock .skgo button,#stock .caps40 button,' +
                           '#stock .stfavf button,#stmanual,#stlist > li,#stkmatch'
                        )].every(within);
                }""")

            step = "initial layout"
            expect(loc("#stmanual")).to_be_visible()
            expect(loc("#stfilters .caps40 button")).to_have_count(4)
            expect(loc("#stfavonly")).to_be_visible()
            expect(loc("#stock .count40")).to_be_visible()
            fits()
            step = "budget and Thai digits"
            cap = loc('#stfilters [data-cap40="1000"]')
            maximum = loc("#stmax")
            chip = loc('#stchips button[data-chip="stmax"]')
            cap.click()
            expect(maximum).to_have_value("1000")
            expect(cap).to_have_attribute("aria-pressed", "true")
            expect(chip).to_be_visible()
            assert page.evaluate("""() => [...document.querySelectorAll('#stlist .stp')].every(el=>{
                const value = Number(el.textContent.replace(/[^0-9]/g, ''));
                return value > 0 && value <= 1000;
            })""")
            fits()
            cap.click()
            expect(maximum).to_have_value("")
            expect(chip).to_have_count(0)
            maximum.fill("๑,๐๐๐")
            expect(cap).to_have_attribute("aria-pressed", "true")
            expect(chip).to_be_visible()
            chip.click()
            expect(maximum).to_have_value("")
            expect(cap).to_have_attribute("aria-pressed", "false")
            step = "type and combined filters"
            loc('#stock .sttype button[data-t="pre"]').click()
            expect(loc('#stchips [data-chip="@type"]')).to_be_visible()
            loc('#stadvanced > summary').click()
            loc('#stmin').fill('2000')
            cap.click()
            expect(loc('#stferr')).to_be_visible()
            expect(maximum).to_have_attribute("aria-invalid", "true")
            expect(loc('#stlist > li')).to_have_count(0)
            loc("#stclr").click()
            expect(loc('#stferr')).to_be_hidden()
            expect(loc('#stchips button')).to_have_count(0)
            loc('#stadvanced > summary').click()

            step = "sort and favorites"
            low = loc('#stmanual button[data-s="low"]')
            low.click()
            expect(low).to_have_attribute("aria-pressed", "true")
            # Only the pass/fail result is sent to Python. Do not print catalogue data.
            assert page.evaluate("""() => {
                const items = [...document.querySelectorAll('#stlist .stp')].map(el =>
                    Number(el.textContent.replace(/[^0-9]/g,'')));
                return items.length > 0 && items.every((v,i) => !i || items[i-1] <= v);
            }""")
            loc('#stlist button[data-fav]').first.click()
            loc('#stfavonly').click()
            expect(loc('#stfavonly')).to_have_attribute('aria-pressed','true')
            expect(loc('#stlist button[data-fav][aria-pressed=true]').first).to_be_visible()
            assert loc('#stlist button[data-fav][aria-pressed=false]').count() == 0
            loc('#stlist details.stkd > summary').first.click()
            expect(loc('#stlist details.stkd[open] .pp').first).to_be_visible()
            fits()
            loc('#stclr').click()
            step = "switch matching modes"
            loc('#stock .skgo [aria-controls="stkmatch"]').click()
            expect(loc("#stkmatch")).to_be_visible()
            expect(loc("#stmanual")).to_be_hidden()
            fits()
            loc('#stock .skgo [aria-controls="stmanual"]').click()
            expect(loc("#stmanual")).to_be_visible()
            expect(loc("#stkmatch")).to_be_hidden()
            fits()
            assert not errors
            print("Offline SIM shop", width, "layout, budgets, sorting, favorites and modes passed", flush=True)
        except Exception as exc:
            # Playwright diagnostics can contain form contents and phone numbers.
            raise AssertionError(f"Offline shop {width}, {step}: {type(exc).__name__}, line {exc.__traceback__.tb_lineno}") from None
        finally:
            ctx.close()
