"""Home e-book links on phone and desktop widths. Only local GETs, no real checkout."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect
from report_mobile import ORIGIN, decline_tracking, fits, offline


def _book_assets(route):
    req = route.request
    url = urlsplit(req.url)
    path = Path.cwd() / url.path.lstrip("/")
    if (req.method == "GET" and f"{url.scheme}://{url.netloc}" == ORIGIN
            and path.parent == Path.cwd() and path.is_file()
            and (url.path == "/ebook.html" or path.suffix in {".jpg", ".jpeg", ".webp", ".png", ".svg"})):
        return route.fulfill(path=str(path))
    return offline(route)


def check_ebook53(browser):
    for width in (320, 390, 920, 1280):
        ctx = browser.new_context(viewport={"width": width, "height": 840},
                                  is_mobile=width < 920, has_touch=width < 920,
                                  locale="th-TH", timezone_id="Asia/Bangkok",
                                  reduced_motion="reduce", service_workers="block")
        ctx.route("**/*", _book_assets)
        try:
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.set_default_timeout(10_000)
            loc = page.locator
            for anchor in ("ebread", "ebpay", "resume"):
                page.goto(ORIGIN + "/")
                decline_tracking(page)
                card = loc("section#ebook53")
                expect(card).to_be_visible()
                if anchor == "ebread":
                    assert not card.evaluate("el => !!el.closest('details')")
                    page.evaluate("document.fonts.ready.then(()=>true)")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
                    if width < 920:
                        loc("#toggle").click()
                    loc('#nav a[href="#ebook53"]').click()
                    expect(card).to_be_in_viewport()
                    cover = card.locator("img").first
                    expect(cover).to_be_visible()
                    cover.scroll_into_view_if_needed()
                    page.wait_for_function("() => document.querySelector('#ebook53 img').naturalWidth > 0")
                    fits(page, "#ebook53", ())
                    expect(card.locator("a")).to_have_count(3)
                    for link in card.locator("a").all():
                        expect(link).to_be_visible()
                        box = link.bounding_box()
                        assert box and box["x"] >= -1 and box["x"] + box["width"] <= width + 1, box
                href = "ebook.html#" + anchor
                card.locator(f'a[href="{href}"]').click()
                page.wait_for_url(ORIGIN + "/" + href)
                if anchor == "ebread":
                    expect(loc("details[open] #ebread")).to_be_in_viewport()
                elif anchor == "ebpay":
                    expect(loc("#ebpay h2").first).to_contain_text("399")
                    expect(loc("#ebpay .paybox")).to_be_visible()
                    expect(loc("#ebpay")).to_be_in_viewport()
                else:
                    expect(loc("#ebph")).to_be_in_viewport()
                    expect(loc("#ebcode")).to_be_visible()
                    expect(loc("#ebpay .paybox")).to_be_hidden()
            assert not errors, errors[:3]
            print("Home e-book cover, preview, purchase and existing reader passed", width, flush=True)
        finally:
            ctx.close()
