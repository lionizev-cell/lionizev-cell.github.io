"""Exercise both public cards with offline assets and a fake device share sheet."""
from playwright.sync_api import expect

from report_mobile import ORIGIN, REPORT, decline_tracking, fits, offline
from reading40 import _free_analysis


def check_share63(browser):
    for home, width in ((True, 320), (False, 390)):
        ctx = browser.new_context(viewport={"width": width, "height": 760}, is_mobile=True,
                                  has_touch=True, locale="th-TH", timezone_id="Asia/Bangkok",
                                  reduced_motion="reduce", service_workers="block")
        ctx.route("**/*", offline)
        try:
            page = ctx.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.set_default_timeout(10500)
            page.goto(ORIGIN + "/" if home else REPORT)
            decline_tracking(page)
            loc = page.locator
            if home:
                loc("#qkn").fill("0800000042")
                loc("#qk button[type=submit]").click()
            else:
                _free_analysis(page)
            opener = loc(".share63-open")
            expect(opener).to_be_visible(timeout=12000)
            fits(page, ".share63-open", ())
            page.evaluate("""home => {
              window.drawn63=[];window.sent63=[];
              const c=CanvasRenderingContext2D.prototype, draw=c.fillText;
              c.fillText=function(...args){
                if(this.canvas.width===1080 && this.canvas.height===1350)
                  window.drawn63.push(String(args[0]));
                return draw.apply(this,args);
              };
              Object.defineProperties(navigator,{
                canShare:{value:()=>home},
                share:{value:async p=>window.sent63.push([Object.keys(p).sort(),p.files[0].type,p.files[0].name])},
                clipboard:{value:{writeText:async text=>{window.invite63=text}}}
              });
            }""", home)
            opener.click()
            fits(page, "#share63", ())
            page.wait_for_function("document.querySelector('#share63 img')?.naturalWidth===1080")
            assert loc("#share63 img").evaluate("el=>el.naturalHeight") == 1350
            assert loc("#share63 a[download]").get_attribute("href").startswith("data:image/png;")
            drawn = page.evaluate("window.drawn63")
            assert ("ผลเช็กเบอร์เบื้องต้น" if home else "ผลเช็กเบอร์กับพื้นดวง") in drawn
            assert not any(v in str(drawn) for v in ("0800000042", "0042", "2535", "08:23"))
            assert page.evaluate("window.sent63") == []
            send = loc("#share63 .actions63 button")
            if home:
                send.click()
                assert page.evaluate("window.sent63") == [[["files", "title"], "image/png", "palangtuaylek.png"]]
            else:
                expect(send).to_be_hidden()
                assert loc(".skfirst .skdial .score").inner_text().split()[0] in drawn
            loc("#share63 .copy63").click()
            assert page.evaluate("window.invite63") == ORIGIN + "/"
            page.keyboard.press("Escape")
            expect(loc("#share63")).to_have_count(0)
            expect(opener).to_be_focused()
            if home:
                loc("#erase").click()
                loc("#see").click()
                expect(loc(".q50-picker")).to_be_visible()
                expect(opener).to_have_count(0)
            else:
                page.evaluate("document.dispatchEvent(new CustomEvent('plk399-paid'))")
                expect(opener).to_have_count(0)
            assert not errors, errors[:3]
            print("Private-data-free PNG, share fallback and invite link passed", width, flush=True)
        finally:
            ctx.close()
