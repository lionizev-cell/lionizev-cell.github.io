"""Offline mobile smoke tests. Run from the repository root with python tests/report_mobile.py."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path.cwd()
ORIGIN = "https://www.palangtuaylek.com"
REPORT = ORIGIN + "/palangtuaylek.html"
RETURN = REPORT + "#return-report"
FILES = {"/": ROOT / "index.html"}
for name in ("index.html", "palangtuaylek.html", "quick.json"):
    FILES["/" + name] = ROOT / name
for ext in ("*.js", "*.css"):
    FILES.update({"/" + path.name: path for path in ROOT.glob(ext) if path.is_file()})


def offline(route):
    """Every request is served from disk or blocked, including payment, LINE and analytics."""
    url = urlsplit(route.request.url)
    path = FILES.get(url.path)
    if (route.request.method == "GET" and f"{url.scheme}://{url.netloc}" == ORIGIN
            and path and path.is_file()):
        route.fulfill(path=str(path))
    else:
        route.abort("blockedbyclient")


def decline_tracking(page):
    no = page.locator('#plkGaChoice button[data-choice="no"]')
    if no.is_visible():
        no.evaluate("button => button.click()")


def fits(page, container, controls):
    """Check the actual group and active controls, ignoring unrelated scrolling carousels."""
    group = page.locator(container)
    expect(group).to_be_visible()
    dims = group.evaluate("""el => {
      const r = el.getBoundingClientRect();
      return [r.left, r.right, window.innerWidth, el.clientWidth, el.scrollWidth];
    }""")
    left, right, width, inner, scroll = dims
    assert left >= -1 and right <= width + 1 and scroll <= inner + 2, (container, dims)
    for name in controls:
        control = page.locator("#" + name)
        expect(control).to_be_visible()
        rect = control.bounding_box()
        assert rect and rect["x"] >= -1 and rect["x"] + rect["width"] <= width + 1, (name, rect, width)


def run_analysis(page):
    # Use native form activation, even when an animation or sticky footer is in flight.
    expect(page.locator("#gobtn")).to_be_enabled()
    page.locator("#gobtn").evaluate("button => button.click()")
    shortcut = page.locator("#plkExisting")
    expect(shortcut).to_be_visible(timeout=20_000)
    expect(page.locator("#result #h1r")).not_to_contain_text("ตัวอย่าง")
    expect(page.locator("#deep")).to_be_hidden()
    expect(page.locator("#plkBrief399")).to_have_count(0)
    return shortcut


def return_flow(browser, width, height):
    context = browser.new_context(
        viewport={"width": width, "height": height}, is_mobile=True, has_touch=True,
        locale="th-TH", timezone_id="Asia/Bangkok", service_workers="block",
        reduced_motion="reduce",
    )
    context.route("**/*", offline)
    try:
        page = context.new_page()
        page.set_default_timeout(12_000)
        page.goto(ORIGIN + "/")
        decline_tracking(page)
        fits(page, "#plkPaths", ("directFree", "direct399", "directOld"))
        for name, target in (("directFree", "#qkn"), ("direct399", "palangtuaylek.html#deep399"),
                             ("directOld", "palangtuaylek.html#return-report")):
            action = page.locator("#" + name)
            expect(action).to_have_count(1)
            assert action.evaluate("a => a.href") == ORIGIN + "/" + target
            assert action.bounding_box()["height"] >= 44, name

        page.locator("#directOld").click()
        page.wait_for_url(RETURN)
        decline_tracking(page)
        expect(page.locator("#plkReturn[open]")).to_be_visible()
        expect(page.locator("#r399Login")).to_be_visible()
        controls = ("phone", "sex", "dd", "mm", "yy", "prov", "notime", "hh", "mi", "gobtn")
        fits(page, "#f", controls)
        page.locator("#phone").fill("0812345678")
        for name, value in (("sex", "f"), ("dd", "12"), ("mm", "5"), ("yy", "2535"), ("prov", "0")):
            page.locator("#" + name).select_option(value=value)

        # No time and no occupation. No receipt, code, or paid account is submitted or injected.
        unknown = page.locator("#notime")
        unknown.check()
        expect(page.locator("#hh")).to_be_disabled()
        expect(page.locator("#mi")).to_be_disabled()
        expect(page.locator("#uxReview")).to_contain_text("ไม่ทราบเวลาเกิด")
        run_analysis(page)

        unknown.uncheck()
        expect(page.locator("#plkExisting")).to_have_count(0)
        page.locator("#hh").select_option(value="8")
        page.locator("#mi").select_option(value="23")
        expect(page.locator("#uxReview")).to_contain_text("08:23")
        fits(page, "#f", controls)
        shortcut = run_analysis(page)
        shortcut.evaluate("button => button.click()")
        expect(page.locator("#ucode")).to_be_visible()
        expect(page.locator("#ucode")).to_have_value("")
        expect(page.locator("#payqr")).to_be_hidden()
        expect(page.locator("#result .paybox:visible")).to_have_count(0)
        expect(page.locator("#deep")).to_be_hidden()

        # Editing the minute must invalidate the old result. Recompute without unlocking anything.
        page.locator("#mi").select_option(value="24")
        expect(page.locator("#uxReview")).to_contain_text("08:24")
        expect(page.locator("#plkExisting")).to_have_count(0)
        expect(page.locator("#ucode")).to_be_hidden()
        run_analysis(page)
        page.goto(REPORT + "?app=1#return-report")
        expect(page.locator("html.plk-app")).to_have_count(1)
        expect(page.locator("#phone")).to_be_visible()
        expect(page.locator("#r399Login")).to_be_hidden()
        expect(page.locator("#plkReturn")).to_be_hidden()
        print(f"{width}x{height} offline report navigation, form, code entry and app mode passed")
    finally:
        context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        args = {"headless": True, "args": ["--disable-background-networking",
                                           "--host-resolver-rules=MAP * ~NOTFOUND"]}
        if os.environ.get("CHROMIUM_PATH"):
            args["executable_path"] = os.environ["CHROMIUM_PATH"]
        browser = pw.chromium.launch(**args)
        try:
            for viewport in ((360, 780), (390, 844)):
                return_flow(browser, *viewport)
        finally:
            browser.close()
