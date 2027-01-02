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
            expect(loc("#birthHint54")).to_contain_text("ไม่รู้เวลาก็เช็กได้")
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
                assert action.evaluate("a => a.scrollWidth <= a.clientWidth + 2 && a.scrollHeight <= a.clientHeight + 2")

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
                page.evaluate("""localStorage.setItem('plk_mem', JSON.stringify({
                    sex:'f',dd:'2',mm:'3',yy:'2535',notime:true,prov:'0',job:'ทดสอบ'
                }))""")
            guide.click()
            page.wait_for_url(REPORT + "?guide=1")
            expect(loc("#egHead")).to_be_visible()
            expect(loc("#phone")).to_have_value("" if width == 320 else phone)
            if width == 320:
                expect(loc("#phone")).to_be_visible()
                loc("#phone").fill(phone)
                loc("#egNext").click()
            else:
                expect(loc("#phone")).to_be_hidden()
                expect(loc("#egHint")).to_contain_text("ลงท้าย 0042")
                expect(loc("#egHint")).not_to_contain_text(phone)
                expect(loc("#egBack")).to_have_text("แก้เบอร์")
                assert page.evaluate("!sessionStorage.getItem('plkWorkOnce') && !sessionStorage.getItem('plkPh')")
            expect(loc("#sex")).to_be_visible()
            if width == 390:
                loc("#egBack").click()
                expect(loc("#phone")).to_be_visible()
                loc("#phone").fill("0800000043")
                loc("#egNext").click()
                expect(loc("#egHint")).to_contain_text("ลงท้าย 0043")
                loc("#egGuest").click()
                expect(loc("#uxProfileStatus")).to_contain_text("ไม่จำข้อมูลเกิด")
                expect(loc("#phone")).to_have_value("0800000043")
                expect(loc("#sex")).to_be_visible()
            elif width == 1280:
                expect(loc("#sex")).to_have_value("")
                expect(loc("#uxOtherPerson")).to_be_visible()
                loc("#uxUseSaved").click()
                expect(loc("#uxReview")).to_be_visible()
                expect(loc("#uxReview")).to_contain_text("ไม่ทราบเวลาเกิด")
                expect(loc("#job")).to_have_value("ครู")
            if width == 320:
                # A legacy copy must not revive an expired handoff.
                page.evaluate("""phone => {
                    sessionStorage.setItem('plkPh', phone)
                    sessionStorage.setItem('plkWorkOnce', JSON.stringify({phone,job:'',until:Date.now()-1}))
                }""", phone)
                page.goto(ORIGIN + "/")
                page.goto(REPORT + "?guide=1")
                expect(loc("#egHead")).to_be_visible()
                expect(loc("#phone")).to_be_visible()
                expect(loc("#phone")).to_have_value("")
            assert phone not in page.url and not errors, errors[:3]
            print("Paired home buttons, book order and free birth guide passed", width, flush=True)
        finally:
            ctx.close()
