"""Real checkout DOM, isolated origin. Never send a file or access a customer account."""
from playwright.sync_api import expect
from reading40 import _free_analysis
from report_mobile import REPORT, TEST_SLIP, decline_tracking, fits, offline


def check_trust50(browser):
    for width, variant in ((320, "a"), (390, "b")):
        ctx = browser.new_context(viewport={"width": width, "height": 800}, is_mobile=True,
                                  has_touch=True, timezone_id="Asia/Bangkok", locale="th-TH",
                                  reduced_motion="reduce", service_workers="block")
        posts, errors, pickers = [], [], []

        def local_only(route):
            if route.request.method == "POST":
                posts.append("POST")
            offline(route)

        ctx.route("**/*", local_only)
        try:
            page = ctx.new_page()
            page.set_default_timeout(12_000)
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.on("filechooser", lambda _: pickers.append("opened"))
            page.goto(REPORT + "?v=" + variant)
            decline_tracking(page)
            _free_analysis(page)
            loc = page.locator
            expect(loc("#payopen")).to_be_hidden()
            expect(loc("#payqr")).to_be_hidden()
            expect(loc("#payopen .t50-jump")).to_have_count(0)
            original = loc("#payopen").evaluate("""el => [
                el.querySelector('#payqr').src, el.querySelector('.payinfo').textContent,
                el.querySelector('.payget').textContent, el.querySelector('#plkCheck').textContent
            ]""")
            loc("#paybuy").press("Enter")
            expect(loc("#payopen.t50-checkout .t50-verify")).to_be_visible(timeout=15_000)
            expect(loc("#payopen .bsteps")).to_have_count(int(variant == "b"))
            expect(loc("#payamt")).to_have_text("399")
            expect(loc("#payopen .payget")).to_contain_text("5 เบอร์ ภายใน 30 วัน")
            expect(loc("#payopen .payget a")).to_have_attribute("href", "https://lin.ee/TJ05Mnd")
            expect(loc("#slipgo")).to_be_disabled()
            fits(page, "#payopen .paybox", ("payqr", "copyacc"))
            fits(page, "#payopen .t50-verify", ("payedit",))
            qr = loc("#payqr").bounding_box()
            assert qr and abs(qr["width"] - qr["height"]) < 2
            loc(".t50-jump").press("Enter")
            expect(loc("#payopen .skstep.sub")).to_be_focused()
            assert not pickers
            loc(".t50-privacy summary").press("Enter")
            expect(loc(".t50-privacy a")).to_have_attribute("href", "/privacy.html")
            fits(page, ".t50-privacy", ("slipgo",))
            expect(loc('#payopen a[href="#recover399"]')).to_be_visible()
            sent = len(posts)
            loc("#slipfile").set_input_files(dict(name="synthetic.png", mimeType="image/png", buffer=TEST_SLIP))
            expect(loc("#slipgo")).to_be_enabled()
            expect(loc("#slipname")).to_contain_text("synthetic.png")
            expect(loc("#deep")).to_be_hidden()
            assert loc("#payopen").evaluate("""(el, old) =>
                old[0] === el.querySelector('#payqr').src &&
                old[1] === el.querySelector('.payinfo').textContent &&
                old[2] === el.querySelector('.payget').textContent &&
                old[3] === el.querySelector('#plkCheck').textContent
            """, original), "The source QR, transfer information and order must remain unchanged"
            loc("#slipfile").set_input_files([])
            expect(loc("#slipgo")).to_be_disabled()
            assert len(posts) == sent, "Selecting a file must not upload a slip"
            loc("#phone").fill("0800000043")
            expect(loc("#payopen,#payqr,.t50-verify,.t50-jump")).to_have_count(0)
            assert not errors, errors[:2]
            print("Checkout trust", width, variant, "passed", flush=True)
        finally:
            ctx.close()
