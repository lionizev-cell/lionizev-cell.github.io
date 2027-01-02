"""Offline checks of the ten guide routes. No real chart, payment or outbound request."""
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import expect

from report_mobile import ORIGIN, decline_tracking, offline


GUIDE = ORIGIN + "/guide.html"
PHONE, OTHER = "0800000056", "0900000065"
# Integers indicate option indices. String values select by the option's actual value.
CASES = {
    "dual": dict(phone=PHONE, second=OTHER, job=1),
    "work": dict(phone=PHONE, job=2),
    "change": dict(phone=PHONE, before=1, after=2),
    "business": dict(phone=PHONE, shop="บ้านข้าวเปียก", channel="online", opening="2027-01-05"),
    "identity": dict(phone=PHONE, first="กานดา", detail="weekday", day="1"),
    "couple": dict(kind="love", focusLove="auto", consent=True, phone=PHONE, other=OTHER),
    "property": dict(asset="house", house="123/45", weekday="1", available="all"),
    "monthly": dict(weekday="3", goal="work", period="0"),
    "yearly": dict(weekday="4", goal="money", year="0"),
    "brand": dict(first="นครกาแฟ", second="บ้านกาแฟ", channel="counter", trial="first"),
}
EXTRA = {
    "identity": dict(phone=PHONE, first="กานดา", detail="full", birth="1998-02-01",
                     time="09:30", province="0", sex="f"),
    "couple": dict(kind="business", focusBiz="3", consent=True, phone=PHONE, other=OTHER),
    "property": dict(asset="car", plate="1กข 2345", weekday="8", available="workdays"),
}
PRIVATE = (PHONE, OTHER, "บ้านข้าวเปียก", "กานดา", "1998-02-01", "นครกาแฟ",
           "บ้านกาแฟ", "123/45", "1กข", "2027-01-05")


def _fill(page, values):
    for key, value in values.items():
        field = page.locator(f'#analysis [name="{key}"]')
        expect(field).to_be_visible()
        if isinstance(value, bool):
            field.set_checked(value)
        elif isinstance(value, int):
            field.select_option(index=value)
        elif field.evaluate("el => el.tagName === 'SELECT'"):
            field.select_option(value=value)
        else:
            field.fill(value)


def _fits(page, topic):
    overflow = page.evaluate("""() => {
        const screen = document.documentElement.clientWidth;
        const bad = Array.from(document.querySelectorAll(
            '#analysis, #analysis input, #analysis select, #analysis button, #result, #result a, #print'
        )).filter(el => {
            const rect = el.getBoundingClientRect();
            return rect.width && (rect.left < -1 || rect.right > screen + 1);
        }).map(el => el.id || el.name || el.tagName);
        if (document.documentElement.scrollWidth > screen + 2) bad.push('document');
        return bad;
    }""")
    assert not overflow, (topic, page.viewport_size, overflow)


def _run(browser, width):
    mobile = width < 768
    context = browser.new_context(
        viewport={"width": width, "height": 840}, is_mobile=mobile, has_touch=mobile,
        locale="th-TH", timezone_id="Asia/Bangkok", reduced_motion="reduce", service_workers="block",
    )
    page = context.new_page()
    page.set_default_timeout(10_000)
    page.add_init_script("window.printCalls = 0; window.print = () => { window.printCalls++ };")
    problems = []
    page.on("pageerror", lambda e: print("Guide browser error", str(e)[:160], flush=True))

    def isolated(route):
        req = route.request
        path = urlsplit(req.url)
        local = f"{path.scheme}://{path.netloc}" == ORIGIN
        if any(token in unquote(req.url) for token in PRIVATE):
            problems.append("personal field in URL")
        if page.url.startswith(GUIDE) and (not local or req.method != "GET"):
            if req.is_navigation_request() or req.frame == page.main_frame:
                problems.append("unexpected outbound request from guide")
        if local and req.method == "GET" and path.path in ("/guide.html", "/discover.html"):
            route.fulfill(path=str(Path.cwd() / path.path[1:]), content_type="text/html; charset=utf-8")
        else:
            offline(route)

    context.route("**/*", isolated)
    loc = page.locator
    try:
        page.goto(ORIGIN + "/")
        decline_tracking(page)
        expect(loc("#guide70")).to_have_attribute("href", "guide.html")
        page.goto(ORIGIN + "/discover.html")
        tile = loc('a[href="guide.html#dual"]').first
        expect(tile).to_be_visible()
        tile.click()
        expect(page).to_have_url(GUIDE + "#dual")
        expect(loc("#analysis")).to_be_visible()
        result = loc("#result")
        submit = loc('#analysis button[type="submit"]')
        for topic, values in list(CASES.items()) + (list(EXTRA.items()) if mobile else []):
            target = GUIDE + "#" + topic
            nav = loc(f'#topics a[href="#{topic}"]')
            expect(nav).to_have_count(1)
            if page.url != target:
                if not nav.is_visible():
                    loc('#reader a.return').click()
                nav.click()
                expect(page).to_have_url(target)
            expect(result).to_be_hidden()
            if topic in ("brand", "dual"):
                _fill(page, {**values, "second": values.get("first", PHONE)})
                submit.click()
                expect(loc('#warning[role="alert"]')).to_be_visible()
                expect(result).to_be_hidden()
            _fill(page, values)
            _fits(page, topic)
            submit.click()
            page.wait_for_function("!document.querySelector('#run').disabled", timeout=30_000)
            assert not loc("#warning").text_content(), (topic, loc("#warning").text_content())
            expect(result).to_be_visible(timeout=20_000)
            expect(page).to_have_url(target)
            content = result.inner_text()
            assert len(content) > 100 and "undefined" not in content and "NaN" not in content, topic
            if topic == "property":
                assert ("ผลรวม 15" if values["asset"] == "house" else "ผลรวม 18") in content
            if topic == "yearly":
                assert "ไตรมาส 4" in content and "ธันวาคม" in content
            if values.get("detail") == "full":
                assert "ลัคนาราศี" in content and "ชื่อจริงกับดวง" in content
            links = result.locator("a[href]").evaluate_all("els => els.map(el => el.href)")
            assert links and not any(x in unquote(url) for url in links for x in PRIVATE), topic
            _fits(page, topic)
            expect(loc("#print")).to_be_visible()
            if topic == "dual":
                loc("#print").click()
                page.wait_for_function("window.printCalls === 1")
                page.emulate_media(media="print")
                expect(loc("#analysis")).to_be_hidden()
                expect(loc("#offers")).to_be_hidden()
                expect(loc("#cards")).to_be_visible()
                printed = loc("body").inner_text()
                assert not any(token in printed for token in PRIVATE)
                page.emulate_media(media="screen")
            if not loc("#reset").is_visible():
                loc("#edit").click()
            loc("#reset").click()
            expect(result).to_be_hidden()
            assert not any(x in unquote(page.url) for x in PRIVATE)
            for field in loc('#analysis input:visible').all():
                if field.get_attribute("type") == "checkbox":
                    expect(field).not_to_be_checked()
                elif field.get_attribute("type") in (None, "text", "tel", "date"):
                    expect(field).to_have_value("")
            assert not problems, (topic, problems)
    finally:
        context.close()


def check_guide70(browser):
    for width in (320, 1280):
        _run(browser, width)
    print("Guide: 10 mobile and desktop analyses, branches, privacy, print and reset passed")
