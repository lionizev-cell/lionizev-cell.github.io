"""Real free report DOM with all remote requests blocked. No account or receipt."""
import os

from playwright.sync_api import expect, sync_playwright

from reading40 import _free_analysis
from report_mobile import REPORT, decline_tracking, fits, offline


def check_report50(browser):
    for width, variant in ((320, "a"), (390, "b"), (1280, "a")):
        ctx = browser.new_context(viewport={"width": width, "height": 840},
                                  is_mobile=width < 600, has_touch=width < 600,
                                  locale="th-TH", timezone_id="Asia/Bangkok",
                                  reduced_motion="reduce", service_workers="block")
        ctx.route("**/*", offline)
        try:
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.set_default_timeout(12_000)
            loc = page.locator
            page.goto(REPORT + "?v=" + variant)
            decline_tracking(page)
            # Await the existing form module before triggering the report.
            expect(loc("#egStart")).to_be_attached(timeout=12_000)
            _free_analysis(page)
            expect(loc("#result .skfirst.r50 #egPlain.r50-menu")).to_be_visible(timeout=12_000)
            page.wait_for_function("""() => {
                const dial = document.querySelector('.skfirst.r50 .skdial .score');
                return dial && parseFloat(getComputedStyle(dial).fontSize) >= 40;
            }""")
            for area in (".skfirst.r50 .skpanel", ".skfirst.r50 .skdial", "#egPlain"):
                fits(page, area, ())
            original = loc(".skfirst .score,.skfirst .sumline,.skfirst .sksay,"
                           ".skfirst .story .pct,.skfirst .story .para")
            before = original.all_text_contents()
            menu = loc("#egPlain")
            topics = loc(".skfirst ol.story details.sktopic")
            total = topics.count()
            assert total >= 2
            choices = menu.locator("div > button[aria-controls]")
            expect(choices).to_have_count(total)
            for choice in choices.all():
                dest = choice.get_attribute("aria-controls")
                expect(loc("#" + dest + " summary h3")).to_have_text(choice.inner_text().strip())
                assert choice.bounding_box()["height"] >= 44
            launch = menu.locator(f'button[aria-controls="{topics.first.get_attribute("id")}"]')
            launch.press("Enter")
            expect(topics.first.locator("summary")).to_be_focused()
            expect(launch).to_have_attribute("aria-current", "location")
            fits(page, ".skfirst .r50-steps", ())
            footer = loc(".skfirst .r50-steps")
            expect(footer).to_have_count(1)
            footer.locator("button").last.press("Enter")
            second = topics.nth(1)
            expect(second.locator("summary")).to_be_focused()
            expect(second.locator(".r50-steps")).to_be_visible()
            expect(menu.locator('button[aria-current="location"]')).to_have_count(1)
            footer.locator("button").first.press("Enter")
            expect(menu.locator(f'button[aria-controls="{second.get_attribute("id")}"]')).to_be_focused()
            expect(footer).to_have_count(0)
            end = menu.locator(f'button[aria-controls="{topics.last.get_attribute("id")}"]')
            end.press("Enter")
            expect(footer.locator("button").last).to_be_hidden()
            expect(footer.locator("button").first).to_be_visible()
            page.emulate_media(media="print")
            expect(footer).to_be_hidden()
            page.emulate_media(media="screen")
            topics.last.locator("summary").press("Enter")
            expect(footer).to_have_count(0)
            assert before == original.all_text_contents()
            for sel in ("#deep", "#payopen", "#payqr"):
                expect(loc(sel)).to_be_hidden()
            loc("#phone").fill("0800000043")
            expect(loc(".r50, .r50-steps, .r50-menu")).to_have_count(0)
            assert not errors, errors[:3]
            print("Free score, topic controls, return, print and invalidation passed", width, variant, flush=True)
        finally:
            ctx.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=os.environ.get("CHROMIUM_PATH"),
                                     args=["--disable-background-networking",
                                           "--host-resolver-rules=MAP * ~NOTFOUND"])
        try:
            check_report50(browser)
        finally:
            browser.close()
