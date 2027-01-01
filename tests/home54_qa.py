"""Offline home actions. Exercise both the empty guide and a same-tab handoff."""
from playwright.sync_api import expect
from report_mobile import ORIGIN, REPORT, decline_tracking, fits, offline


def check_home54(browser):
    for width in (320, 390, 1280):
        ctx = browser.new_context(viewport={"width": width, "height": 840},
                                  is_mobile=width < 600, has_touch=width < 600,
                                  locale="th-TH", timezone_id="Asia/Bangkok",
                                  reduced_motion="reduce", service_workers="block")
        ctx.route("**/*", offline)
        try:
            page = ctx.new_page()
            page.set_default_timeout(8000)
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(ORIGIN + "/")
            decline_tracking(page)
            loc = page.locator
            quick = loc("#free54 .cta[type=submit]")
            guide = loc("#free54 #birth54")
            book = loc("#ebook53")
            expect(quick).to_have_accessible_name("เช็กเบอร์เบื้องต้นฟรี")
            expect(guide).to_have_accessible_name("เช็กเบอร์กับพื้นดวงฟรี")
            expect(quick.locator("strong")).to_have_text("เช็กเบอร์เบื้องต้นฟรี")
            expect(guide.locator("strong")).to_have_text("เช็กเบอร์กับพื้นดวงฟรี")
            expect(guide).to_have_attribute("href", "palangtuaylek.html?guide=1")
            expect(book).to_be_visible()
            page.evaluate("document.fonts.ready.then(() => true)")
            fits(page, "#free54", ("birth54",))
            left, right = quick.bounding_box(), guide.bounding_box()
            assert left and right and min(left["height"], right["height"]) >= 44
            assert abs(left["width"] - right["width"]) <= 1 and abs(left["y"] - right["y"]) <= 1
            assert left["x"] + left["width"] <= right["x"]
            assert max(b["y"] + b["height"] for b in (left, right)) <= book.bounding_box()["y"] + 1
            for action in (quick, guide):
                assert action.evaluate("a => a.scrollWidth <= a.clientWidth + 2")

            phone = "0800000042"
            if width == 320:
                quick.click()
                expect(loc("#qke")).to_contain_text("10 หลัก")
                expect(loc("#qko")).to_be_hidden()
            if width != 320:
                loc("#qkn").fill(phone if width == 390 else "๐๘๐๐๐๐๐๐๔๒")
            if width == 390:
                quick.click()
                expect(loc("#qko .plans51")).to_be_visible(timeout=12000)
                assert loc("#qko .plans51").bounding_box()["y"] < book.bounding_box()["y"]
                expect(quick).to_have_accessible_name("เช็กเบอร์เบื้องต้นฟรี")
            expect(quick.locator("strong")).to_be_visible()
            expect(quick.locator("strong")).to_have_text("เช็กเบอร์เบื้องต้นฟรี")
            if width == 1280:
                loc("#occupation > summary").click()
                loc("#workInput").fill("ครู")
                expect(loc("#quickHint54")).to_contain_text("อาชีพ")
            guide.click()
            page.wait_for_url(REPORT + "?guide=1")
            expect(loc("#egHead")).to_be_visible()
            expect(loc("#phone")).to_have_value("" if width == 320 else phone)
            if width == 320:
                loc("#phone").fill(phone)
            if width == 1280:
                expect(loc("#job")).to_have_value("ครู")
            loc("#egNext").click()
            expect(loc("#sex")).to_be_visible()
            assert phone not in page.url and not errors, errors[:3]
            print("Paired home buttons, book order and free birth guide passed", width, flush=True)
        finally:
            ctx.close()
