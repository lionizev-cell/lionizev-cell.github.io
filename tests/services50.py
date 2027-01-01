"""Offline non-phone offers. No receipts, code entry, uploads or transfer requests."""
from playwright.sync_api import expect
from report_mobile import REPORT, decline_tracking, fits, offline


def check_services50(browser):
    ctx = browser.new_context(viewport={"width": 320, "height": 780}, is_mobile=True,
                              has_touch=True, locale="th-TH", timezone_id="Asia/Bangkok",
                              reduced_motion="reduce", service_workers="block")
    ctx.route("**/*", offline)
    try:
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(12_000)
        loc = page.locator
        page.goto(REPORT + "?m=plate")
        decline_tracking(page)
        page.wait_for_function("() => typeof MODE !== 'undefined' && MODE === 'plate' && PLKPAY.isReady()")
        loc("#plate").fill("1กข 2345")
        for name, value in (("sex", "f"), ("dd", "12"), ("mm", "5"), ("yy", "2535"),
                            ("hh", "8"), ("mi", "23"), ("prov", "0")):
            loc("#" + name).select_option(value=value)
        page.evaluate("() => document.getElementById('f').requestSubmit()")
        offer = loc('#result .svc50[aria-labelledby="hkpay"]')
        expect(offer).to_be_visible(timeout=15_000)
        expect(offer.locator(".svc50-terms")).to_contain_text("ทะเบียนรถ")
        expect(offer.locator(".svc50-price")).to_have_text("399 บาท")
        expect(offer.locator(".svc50-check")).to_contain_text("อย่าโอนซ้ำ")
        expect(offer.locator(".svc50-intro")).to_contain_text("สลิปผ่าน")
        expect(offer.locator(".svc50-restore")).to_have_attribute("href", "/my-purchases.html#numbers")
        assert offer.evaluate("""el => el.querySelector('.svc50-terms')
            .compareDocumentPosition(el.querySelector('.paybox')) & Node.DOCUMENT_POSITION_FOLLOWING""")
        for width in (320, 390, 1280):
            page.set_viewport_size({"width": width, "height": 800})
            fits(page, "#result .svc50-options", ())
            fits(page, "#result .svc50 > .paybox", ("kcopyacc",))
        page.set_viewport_size({"width": 320, "height": 780})
        more = offer.locator(".svc50-more")
        more.locator("summary").press("Enter")
        expect(more.locator("li").first).to_be_visible()
        assert offer.locator(":scope > ul.plain > li, .svc50-more li").all_text_contents() == page.evaluate("PK.k.items")
        more.locator("summary").press("Enter")
        expect(more.locator("li").first).to_be_hidden()
        expect(loc("#kucode")).to_be_hidden()
        offer.get_by_role("button", name="ใช้รหัสเดิม", exact=True).press("Enter")
        expect(loc("#kucode")).to_be_focused()
        fits(page, "#result .svc50 .codebox", ("kucode", "kunlock"))
        expect(loc("#kucode")).to_have_value("")
        offer.get_by_role("button", name="ไปแนบสลิป", exact=True).press("Enter")
        expect(loc("#kslipfile")).to_be_focused()
        expect(loc("#kslipgo")).to_be_disabled()
        expect(loc("#kdeep")).to_be_hidden()
        loc("#plate").fill("1กข 2346")
        expect(loc("#result .svc50, #kslipfile, #kucode")).to_have_count(0)

        # Fixture the real alternate templates without binding a payment or creating a receipt.
        for key, group in (("n", "name"), ("v", "couple"), ("x", "auspicious"),
                           ("z", "name"), ("p", "lucky")):
            original = page.evaluate("""key => {
                const result = document.getElementById('result');
                result.innerHTML = (key === 'n' ? namePayHtml() : payKitHtml(key)) +
                    '<div hidden id="' + key + 'deep"></div>';
                const heading = result.querySelector('.pay h2');
                return heading.textContent;
            }""", key)
            card = loc("#result .svc50")
            expect(card.locator(".svc50-restore")).to_have_attribute("href", "/my-purchases.html#" + group)
            assert card.locator(":scope > h2").text_content() == original
            expect(card.locator(".svc50-price")).to_have_text("99 บาท" if key == "p" else "399 บาท")
            expect(card.locator(".svc50-options")).to_have_count(1)
            expect(card.locator("[aria-controls='" + key + "ucode']")).to_have_count(1)
        assert not errors, errors[:3]
        print("Additional services passed: plate, original benefits and prices, existing code and slip paths", flush=True)
    finally:
        ctx.close()
