"""No external services. Synthetic records and allowlisted acquisition paths."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import expect
from report_mobile import ORIGIN, offline, fits

def check_journey80(browser):
    for width in (320, 1280):
        ctx=browser.new_context(viewport={"width":width,"height":875}, service_workers="block")
        calls=[]
        def local(route):
            req=route.request
            name=urlsplit(req.url).path.lstrip("/")
            if req.url.startswith(ORIGIN+"/") and name in {"sales80.html","sales80.css","sales80-core.js","sales80.js"} and req.method=="GET":
                return route.fulfill(path=Path(name))
            calls.append(name)
            return route.abort()
        ctx.route("**/*",local)
        try:
            p=ctx.new_page()
            errors=[]
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.set_default_timeout(5500)
            p.goto(ORIGIN+"/sales80.html")
            l=p.locator
            expect(l("#totals80")).to_contain_text("ยังไม่มีข้อมูล")
            l("#demo80").click()
            expect(l("#sample80")).to_be_visible()
            expect(l("#totals80")).to_contain_text("9,999.00")
            l("#origin80").select_option("phone")
            expect(l("#totals80")).to_contain_text("7,000.00")
            expect(l("#download80")).to_be_disabled()
            l("#clear80").click()
            expect(l("#sample80")).to_be_hidden()
            l("#entry80 summary").click()
            l("#person80").fill("C1")
            l("#via80").select_option("palm")
            l("#append80 button[type=submit]").click()
            expect(l("#totals80")).to_contain_text("ทักจริง 1")
            l("#kind80").select_option("รับ")
            l("#person80").fill("C1")
            l("#order80").fill("T1")
            l("#money80").fill("2750")
            l("#slip80").fill("2751")
            l("#verified80").check()
            l("#append80 button[type=submit]").click()
            expect(l("#note80")).to_contain_text("ตรวจสลิป")
            l("#slip80").fill("2750")
            l("#append80 button[type=submit]").click()
            expect(l("#totals80")).to_contain_text("2,750.00")
            l("#origin80").select_option("palm")
            expect(l("#metrics80")).to_contain_text("path80_palm_interest2999")
            for i,value in enumerate(["20","3","4"]):l("#metrics80 input").nth(i).fill(value)
            expect(l("#metrics80 output").first).to_contain_text("15.0%")
            with p.expect_download() as dl:l("#download80").click()
            raw=dl.value.path().read_bytes()
            assert b'C1,T1,2750,2750' in raw
            p.on("dialog",lambda dialog:dialog.accept())
            l("#clear80").click()
            l("#ledgerFile80").set_input_files({"name":"test.csv","mimeType":"text/csv","buffer":raw})
            expect(l("#totals80")).to_contain_text("2,750.00")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            assert p.evaluate("localStorage.length===0 && sessionStorage.length===0")
            assert not errors and not calls,(errors,calls)
            print("Offline sales ledger and re-import passed",width,flush=True)
        finally:ctx.close()

    for source in ("palm","duang","facebook","bad_input"):
        ctx=browser.new_context(viewport={"width":390,"height":844}, service_workers="block")
        ctx.route("**/*",offline)
        try:
            p=ctx.new_page()
            p.set_default_timeout(7500)
            p.goto(ORIGIN+"/?from="+source+"#qkn")
            l=p.locator
            l("#plkGaChoice button[data-choice=yes]").click()
            l("#qkn").fill("0800000042")
            l("#qk button[type=submit]").click()
            a=l("#plan52 a.line51")
            expect(a).to_be_visible()
            via="home" if source=="bad_input" else source
            assert "PLK-"+via.upper() in unquote(a.get_attribute("href"))
            p.wait_for_function("ev=>window.dataLayer.some(e=>e[1]===ev)",arg="path80_"+via+"_result")
            assert not any(x in p.evaluate("JSON.stringify(window.dataLayer)") for x in ["0800000042","bad_input"])
            l("#plkGaEdit").evaluate("el=>el.click()")
            l("#plkGaChoice button[data-choice=no]").click()
            expect(l(".via80")).to_be_hidden()
            assert "PLK-" not in unquote(a.get_attribute("href"))
            if source=="palm":
                # Carry only an allowed source, for one visit to the report.
                l("#plkGaEdit").evaluate("el=>el.click()")
                l("#plkGaChoice button[data-choice=yes]").click()
                start=l('#report52 a[data-plk-action="start"]')
                start.evaluate("el=>el.addEventListener('click',e=>e.preventDefault(),{once:true})")
                start.click()
                assert p.evaluate("JSON.parse(sessionStorage.getItem('plk_source80'))[0]")=="palm"
                p.goto(ORIGIN+"/palangtuaylek.html#deep399")
                assert p.evaluate("window.PLKMetrics.path80()")=="palm"
                assert p.evaluate("sessionStorage.getItem('plk_source80')") is None
                p.reload()
                assert p.evaluate("window.PLKMetrics.path80()")=="phone"
                l("#plkGaEdit").evaluate("el=>el.click()")
                l("#plkGaChoice button[data-choice=no]").click()
                assert p.evaluate("window.PLKMetrics.path80()")==""
            print("Source allowlist and consent withdrawal passed",source,flush=True)
        finally:ctx.close()

