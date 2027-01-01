"""Offline mobile smoke tests. Run from the repository root with python tests/report_mobile.py."""
import base64
import json
import os
import re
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
for name in ("jsQR.js", "qr399.js"):
    FILES["/recover/" + name] = ROOT / "recover" / name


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


# Synthetic transfer reference 000PLKdemo-TEST007. No customer slip or signed receipt.
TEST_SLIP = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAM0AAADNCAAAAAA+16u1AAACN0lEQVR42u3bQVaDQBAE0Nz/0rp0E0gVMx2iflZG"
    "iPBd9Jupbh5ff+l40NDQ0NDQ0NDQ0NDQ0NDQrGoer4+f6559Lfjd4Y2qJ6ChoRnUHBeOUNOf7Z+AhoZmWhNUsmXX"
    "niegoaG5QxOsOp5d3NdNGhqaD9WkC5Nql0RDQ/NRmuBsGlIE9L7i0dDQDGqqrHPkp9uSWxoamrjN+Hp1Um18zivZ"
    "dBeXhoYmjSaC9mYfjgS9lCAnpaGh2aS5GE2kd7+4gLmactDQ0CxnnUGiEd8uPDFYoWloaKqUI92ABGereae0eNLQ"
    "0NyhqToZh8yq7MUrKhoamj2afgezsjpJ/wnJACUNDc1GzcXq1ueVF3dTNDQ079OcV5SgPZLWuWCRtNTFpaGh6bPO"
    "nhSsXfoG6855aBoamn5/0+84+jeiqmJHQ0MzrQkevxpoiBsWCx1VGhqanZq081D1M+c+0tDQDGrSN5jOlx5B/BF8"
    "dymzoaGhWUkHg8VPNRy1MlexNNdJQ0PTdzzSOhdskNJpinRZRUNDM62pss49UWVVv2hoaAY11QuOaTgSrIWq62ho"
    "aAY1/UKnikTSScidmQ0NDc1K3zN9jmoAOp2aqpY3NDQ0OzX9BqSfmuqzje3JLQ0NTR9wXO1G1LuaKiyloaG5Q5Pu"
    "PQLmeYiy6R0PGhqaEU0aYaQfD//KW2oaDQ1NP6iQlqk98w1LNY2GhmY460wnIi5e9+bklobmX2t+7UFDQ0NDQ0ND"
    "Q0NDQ0NDQ9Mc30dasmaPhSflAAAAAElFTkSuQmCC"
)


def check_recovery(page):
    """Never continue to the network. Every POST is intercepted and explicitly denied."""
    source = FILES["/palangtuaylek.html"].read_text(encoding="utf-8")
    normal_api = re.search(r'var API="(https://script[.]google[.]com/macros/s/[^"]+/exec)"', source)
    assert normal_api, "Existing PLKPAY endpoint missing"
    posts = []
    urls = []
    before = page.url
    loc = page.locator

    def intercept(route):
        request = route.request
        urls.append(request.url)
        if request.method == "POST":
            posts.append((request.url, request.post_data_buffer or b""))
            route.fulfill(
                status=200, content_type="application/json",
                headers={"Access-Control-Allow-Origin": ORIGIN, "Cache-Control": "no-store"},
                body=json.dumps({"ok": False, "reason": "unmatched", "msg": "offline test"}),
            )
        else:
            offline(route)

    page.route("**/*", intercept)
    try:
        fits(page, "#plkReturn", ("r399Login", "r399Manual", "r399Recover"))
        loc("#r399Recover").click()
        fits(page, "#r399RecoverStart", ("r399Pick", "r399RecoverBack"))
        expect(loc("#gobtn")).to_be_disabled()
        expect(loc("#gobtn")).to_be_hidden()
        expect(loc("#result")).to_be_hidden()
        image = loc("#r399SlipFile")
        image.set_input_files(dict(name="unreadable.png", mimeType="image/png", buffer=b"not a slip"))
        expect(loc("#r399SlipNote")).to_contain_text("ไม่ต้องโอนซ้ำ")
        expect(loc("#r399RecoverEnd")).to_be_hidden()
        image.set_input_files(dict(name="test.png", mimeType="image/png", buffer=TEST_SLIP))
        expect(loc("#r399RecoverEnd")).to_be_visible()
        expect(image).to_have_value("")
        fits(page, "#f", ("phone", "sex", "dd", "mm", "yy", "prov", "notime", "hh", "mi", "r399RecoverCheck"))
        check = loc("#r399RecoverCheck")
        loc("#phone").fill("")
        check.evaluate("b => b.click()")
        expect(loc("#phone")).to_be_focused()
        expect(loc("#result")).to_be_hidden()
        loc("#phone").fill("0812345678")
        loc("#notime").uncheck()
        for name, value in (("sex", "f"), ("dd", "12"), ("mm", "5"), ("yy", "2535"),
                            ("hh", "8"), ("mi", "23"), ("prov", "0")):
            loc("#" + name).select_option(value=value)
        expect(loc("#uxReview")).to_contain_text("08:23")
        loc("#phone").press("Enter")
        expect(loc("#gobtn")).to_be_disabled()
        assert not posts, "A POST was made before explicit confirmation"
        check.evaluate("b => b.click()")
        expect(loc("#r399RecoverNote")).to_contain_text("ไม่ต้องโอนซ้ำ", timeout=12_000)
        expect(check).to_be_enabled()
        expect(loc("#r399Retry")).to_be_visible()
        expect(loc("#result")).to_be_hidden()
        expect(loc("#payqr")).to_be_hidden()
        expect(loc("#deep")).to_be_hidden()
        expect(loc(".r399Tools")).to_have_count(0)
        expect(loc("#r399RecoverEnd")).not_to_contain_text("000PLKdemo-TEST007")
        loc("#r399Cancel").evaluate("b => b.click()")
        expect(loc("#gobtn")).to_be_enabled()
        expect(loc("#r399RecoverStart")).to_be_hidden()
        expect(loc("#r399Recover")).to_be_visible()
        expect(loc(".r399Tools")).to_have_count(0)
        assert page.url == before
        assert not any("000PLKdemo-TEST007" in u or "0812345678" in u for u in urls)
        assert len(posts) == 1, "Recovery must make one lookup only, no checkout or charge"
        endpoint, body = posts[0]
        assert endpoint == normal_api[1]
        payload = json.loads(body)
        assert payload.get("action") == "p2recover399"
        assert b"base64" not in body.lower() and b"data:image" not in body.lower()
        assert TEST_SLIP not in body and base64.b64encode(TEST_SLIP) not in body
        assert len(body) < len(TEST_SLIP), "Recovery must not send the image"
        print("Offline mobile slip recovery: local decode and one denied lookup without payment passed")
    finally:
        page.unroute("**/*", intercept)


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
        expect(page.locator("#phone")).to_be_hidden()
        expect(page.locator("#result")).to_be_hidden()
        assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('/recover/'))")
        check_recovery(page)
        page.locator("#r399Manual").click()
        fits(page, "#f", ("r10Code", "phone", "r10Check", "r10Back"))
        expect(page.locator("#r10Code")).to_be_focused()
        page.locator("#r10Code").fill("001")
        page.locator("#r10Check").click()
        expect(page.locator("#r10Status")).to_contain_text("6 หลัก")
        expect(page.locator("#payqr")).to_be_hidden()
        page.locator("#r10Back").click()
        page.locator("#r10Home").click()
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
        expect(page.locator("#r399Recover")).to_be_hidden()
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
