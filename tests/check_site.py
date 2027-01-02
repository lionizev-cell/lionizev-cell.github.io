"""ตรวจเว็บความลับพลังตัวเลขก่อนขึ้นจริง

ใช้: python3 tests/check_site.py <ไฟล์เวอร์ชันก่อนแก้> <ไฟล์เวอร์ชันใหม่>
(ทั้งสองเป็น palangtuaylek.html)

สิ่งที่ตรวจ
1. ห้ามมีค่าลับในหน้าเว็บ (codeSalt adminHash เกลือรหัสเก่า) ระบบปลดล็อกต้องใช้ PLKPAY ที่ตรวจกับหลังบ้าน
   และ slipApi ต้องไม่เปลี่ยน ถ้าผิด = ไม่ผ่าน
2. หน้าวิเคราะห์เบอร์ ทะเบียนรถ และชื่อ ต้องเปิดได้ ออกผล และไม่มี error = ไม่ผ่านถ้าพัง
3. คะแนน ผลรวม และคู่เลข เทียบกับเวอร์ชันก่อนแก้ ถ้าเปลี่ยนจะแจ้งเตือน (ไม่ถือว่าพัง
   เพราะบางครั้งเจ้าของตั้งใจเปลี่ยนกฎ) ให้ดูว่าตั้งใจหรือไม่
ผลสรุปเขียนลงไฟล์ตาม GITHUB_STEP_SUMMARY ถ้ามี
"""
import os
import re
import sys

from playwright.sync_api import sync_playwright

BIRTH = [("sex", "ชาย"), ("dd", "12"), ("mm", "พฤษภาคม"), ("yy", "2533"),
         ("hh", "07"), ("mi", "43"), ("prov", "เลย")]
CASES = [
    ("phone", {"#phone": "0892456915"}, "เบอร์ 089-245-6915"),
    ("phone", {"#phone": "0812345678"}, "เบอร์ 081-234-5678"),
    ("plate", {"#plate": "1กข 2345"}, "ทะเบียน 1กข 2345"),
    ("name", {"#fname": "ธนวัตน์", "#lname": "จิระเมธาทรัพย์"}, "ชื่อ ธนวัตน์ จิระเมธาทรัพย์"),
]
SECRETS = ["slipApi"]
# ค่าลับที่ต้องไม่อยู่ในหน้าเว็บอีกแล้ว (ย้ายไปหลังบ้าน Apps Script ไฟล์ pay)
FORBIDDEN = {"codeSalt": "มีค่า codeSalt ในหน้าเว็บ", "adminHash": "มีค่า adminHash ในหน้าเว็บ",
             "plk-7Hq2-2569": "มีเกลือรหัสเก่าในหน้าเว็บ", "531379db": "มีค่าแฮชรหัสแอดมินเก่าในหน้าเว็บ",
             "plk-admin-v1": "มีสูตรตรวจรหัสแอดมินในหน้าเว็บ"}
# ของที่ต้องมีอยู่ในไฟล์เสมอ และคำที่ห้ามขึ้นกับลูกค้า (ถ้าเจอ = มีคนอัปไฟล์ชุดเก่าทับ)
MUST_HAVE = {"var PLKPAY=": "ระบบปลดล็อกแบบตรวจที่หลังบ้าน PLKPAY หายไป", "function funnelHooks": "ตัวนับขั้นการขาย funnelHooks หายไป", "lin.ee/TJ05Mnd": "ลิงก์ LINE ใหม่ TJ05Mnd หายไป"}
MUST_NOT = {"เข้ากับดวง ใช้ต่อได้เลย": "หน้าผลเบอร์กลับมาใช้คำว่า ใช้ต่อได้เลย กับเบอร์ของลูกค้า",
            "good:\"ใช้ต่อได้เลย\"": "คำแนะนำเบอร์ดีกลับมาใช้คำว่า ใช้ต่อได้เลย",
            "ระบบทำผลสรุป": "กล่องบันทึกรูปกลับมาใช้คำว่า ระบบ",
            "lin.ee/ujF7VHa": "มีลิงก์ LINE เก่า ujF7VHa", "lin.ee/tnnRdLE": "มีลิงก์ LINE เก่า tnnRdLE"}


def config_values(path):
    html = open(path, encoding="utf-8").read()
    out = {}
    for key in SECRETS:
        m = re.search(key + r'\s*:\s*"([^"]*)"', html)
        out[key] = m.group(1) if m else None
    return out


def run_case(page, path, mode, fields):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("file://" + os.path.abspath(path), wait_until="domcontentloaded")
    page.wait_for_timeout(800)
    page.evaluate("()=>{try{localStorage.clear()}catch(e){}}")
    page.evaluate("m=>setMode(m)", mode)
    for sel, val in fields.items():
        page.fill(sel, val)
    page.fill("#job", "ขายของออนไลน์")
    for key, val in BIRTH:
        page.select_option("#" + key, label=val)
    page.click("#gobtn")
    page.wait_for_timeout(3000)
    text = page.inner_text("#result")
    core = {
        "score": re.findall(r"(\d{3,4})\s*/\s*1000", text)[:1],
        "sum": re.findall(r"ผลรวม\s*(\d{1,3})", text)[:1],
        "pairs": re.findall(r"\n(\d{2})\n", text)[:20],
    }
    return text, core, errors


def analyse(path):
    results = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for mode, fields, label in CASES:
            page = browser.new_page(viewport={"width": 390, "height": 844})
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
            try:
                results[label] = run_case(page, path, mode, fields)
            except Exception as exc:  # หน้าพังจนกรอกไม่ได้
                results[label] = ("", {}, ["เปิดหน้าไม่ได้: " + str(exc)[:200]])
            page.close()
        browser.close()
    return results


def check_ga(path):
    """Exercise the real page on a simulated production origin. Block all network access."""
    origin = "https://www.palangtuaylek.com"
    target = origin + "/palangtuaylek.html?utm_source=facebook&utm_medium=social&utm_campaign=ny70&utm_content=2410"
    script = os.path.join(os.path.dirname(os.path.abspath(path)), "plk-measure.js")
    tags = []

    def local_only(route):
        url = route.request.url
        if url.startswith(origin + "/palangtuaylek.html?"):
            return route.fulfill(path=os.path.abspath(path), content_type="text/html; charset=utf-8")
        if url.split("?")[0] == origin + "/plk-measure.js":
            return route.fulfill(path=script, content_type="application/javascript; charset=utf-8")
        if url == "https://www.googletagmanager.com/gtag/js?id=G-EV7BGNEEB8":
            tags.append(url)
            return route.fulfill(body="window.tagStubLoaded=true", content_type="application/javascript")
        return route.abort()

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844}, service_workers="block")
        page.route("**/*", local_only)
        page.set_default_timeout(10000)
        page.goto(target + "&extra=PRIVATE_INPUT#private_fragment", wait_until="domcontentloaded")
        box = page.locator("#plkGaChoice")
        box.wait_for(state="visible")
        bounds = box.bounding_box()
        assert bounds["x"] >= 0 and bounds["x"] + bounds["width"] <= 391, "cookie panel overflows"
        box.locator('[data-choice="no"]').click()
        page.reload(wait_until="domcontentloaded")
        assert not tags and not box.is_visible() and not page.evaluate("!!window.dataLayer"), "decline ignored"
        page.evaluate("document.dispatchEvent(new CustomEvent('plk-report-stage',{detail:'recover_start'}))")
        assert not page.evaluate('!!window.dataLayer')
        page.locator("#plkGaEdit").evaluate("button => button.click()")
        box.locator('[data-choice="yes"]').click()
        page.wait_for_function("() => window.tagStubLoaded")
        # Count both implicit config pageviews and explicit events, without contacting Google.
        events = """() => window.dataLayer.flatMap(x => {
            if (x[0] === 'config' && x[2].send_page_view !== false)
                return [['page_view', x[2].page_location]];
            return x[0] === 'event' ? [[x[1], x[2].page_location]] : [];
        })"""
        assert page.evaluate("() => window.dataLayer.find(x => x[0] === 'set')[1].page_location") == target
        page.evaluate("() => setMode('phone')")
        page.fill("#phone", "123")
        page.click("#gobtn")
        assert page.evaluate(events) == [["page_view", target]], ("invalid submission or duplicate page view", [x[0] for x in page.evaluate(events)])
        phone = CASES[0][1]["#phone"]
        page.fill("#phone", phone)
        page.fill("#job", "PRIVATE_INPUT")
        for key, val in BIRTH:
            page.select_option("#" + key, label=val)
        page.click("#gobtn")
        page.wait_for_function("() => document.querySelector('#result').innerText.trim().length > 200")
        observed = page.evaluate(events)
        progress = [e for e in observed if e[0] in {"report_form_phone", "report_form_birth", "report_form_job"}]
        assert [e for e in observed if e not in progress] == [
            ["page_view", target], ["analysis_complete", target]], "GA4 event or UTM mismatch"
        assert len(tags)==1 and ["report_form_phone",target] in progress
        assert all(url==target for name,url in progress) and len(progress)==len({e[0] for e in progress})
        page.evaluate("""() => {
            for (const detail of ['PRIVATE_INPUT','recover_start','recover_ok','link_start','link_ok'])
                document.dispatchEvent(new CustomEvent('plk-report-stage',{detail}));
        }""")
        assert page.evaluate(events)[-4:]==[[n,target] for n in (
            "report_recover_start","report_recover_ok","report_link_start","report_link_ok"
        )]
        payload = page.evaluate("JSON.stringify(window.dataLayer)")
        assert all(s not in payload for s in (phone, "PRIVATE_INPUT", "private_fragment")), "private data in GA4"

        # With saved consent, loading another post must not replay the previous result.
        next_post = target.replace("utm_content=2410", "utm_content=2412")
        page.goto(next_post, wait_until="domcontentloaded")
        page.wait_for_function("() => window.tagStubLoaded")
        assert not box.is_visible() and len(tags) == 2
        assert page.evaluate(events) == [["page_view", next_post]], "unexpected event on returning visit"
        browser.close()


def check_sales(path):
    """Use repository files only. Never open LINE or submit payment data."""
    from urllib.parse import unquote, urlsplit
    root = os.path.dirname(os.path.abspath(path))
    origin = "https://www.palangtuaylek.com"
    files = {"index.html", "quick.json", "palangtuaylek.html", "plk-measure.js",
             "plk-site.css", "plk-share.js"}
    def offline(route):
        u = urlsplit(route.request.url)
        name = u.path[1:] or "index.html"
        if route.request.method == "GET" and u.netloc == "www.palangtuaylek.com" and name in files:
            return route.fulfill(path=os.path.join(root, name))
        return route.abort()

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
        ctx.route("**/*", offline)
        page = ctx.new_page()
        page.set_default_timeout(9000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(origin + "/")
        page.locator('#plkGaChoice [data-choice="yes"]').click()
        # Simulate link clicks without leaving the test page. GA is stubbed by blocking the loader.
        def keyword(selector, text, event):
            link = page.locator(selector)
            assert unquote(link.get_attribute("href")) == "https://line.me/R/oaMessage/@367xgtjh/?" + text
            counts = link.evaluate("""(a, name) => {
                const count = () => window.dataLayer.filter(e=>e[0]==='event' && e[1]===name).length;
                const before=count();
                a.addEventListener('click',e=>e.preventDefault(),{once:true});
                a.click();
                return count()-before;
            }""", event)
            assert counts == 1, event
        def consult():
            keyword('.plk-next [data-plk-action="existing"]', "ปรึกษาเบอร์เดิม", "line_existing_click")
            keyword('.plk-next [data-plk-action="new"]', "หาเบอร์ใหม่", "line_new_click")
        keyword('[data-plk-action="plan"]', "สนใจวางเลข 2999", "line_plan_2999_click")
        keyword('[data-plk-action="source"]', "สนใจเบอร์ 5999", "line_source_5999_click")
        phone = "0800000042"
        page.fill("#qkn", phone)
        page.click('button[aria-controls="qko"]')
        consult()
        page.click('.plk-next [data-plk-action="start"]')
        page.wait_for_url(origin + "/palangtuaylek.html#deep399")
        page.wait_for_function("ph => document.querySelector('#phone').value === ph", arg=phone)
        page.locator("#skSee").wait_for(state="visible")
        assert not page.locator("#plkTryPhone").count(), "sample must be opt-in"
        assert not page.locator("#copy,#plkReviewText,#payqr,#slipfile").count()
        page.fill("#job", "PRIVATE_INPUT")
        for key, val in BIRTH:
            page.select_option("#" + key, label=val)
        page.click("#gobtn")
        consult()
        page.locator(".plk-next .plk-preview").click()
        page.wait_for_function("() => Math.abs(document.querySelector('section.pay .smp').getBoundingClientRect().top)<200")
        page.locator('.plk-next [data-plk-action="buy"]').click()
        page.wait_for_function("() => Math.abs(document.querySelector('#plkCheck').getBoundingClientRect().top)<200")
        assert phone[-4:] in page.inner_text("#plkCheck")
        assert page.inner_text("#payamt") == "399" and page.is_disabled("#slipgo")
        assert page.locator("#payqr, #slipfile").count() == 2
        assert page.evaluate("window.dataLayer.filter(e=>e[1]==='report_399_click').length") == 1
        assert page.locator("#plkOpenLine").get_attribute("hidden") is not None
        assert phone in page.input_value("#plkReviewText")
        assert "?" not in page.get_attribute("#plkOpenLine", "href")
        payload = page.evaluate("JSON.stringify(window.dataLayer)")
        assert phone not in payload and "PRIVATE_INPUT" not in payload
        page.fill("#phone", "0800000043")
        assert not page.locator("#payqr,#plkReviewText").count()
        page.goto(origin + "/palangtuaylek.html#sample399")
        page.wait_for_selector("#plkDeepIntro details[open] .smp")
        assert page.locator("#plkDeepIntro .smpb").count() == 3
        assert not errors, errors[:1]
        browser.close()


def main():
    old_path, new_path = sys.argv[1], sys.argv[2]
    import subprocess
    # Run new purchase, assistant, totals and form tests from the site root.
    for suite in ("assistant30", "forms30", "sales30", "services30", "metrics50", "sales80", "advisor80", "match80"):
        subprocess.run(["node", "tests/"+suite+".cjs"],check=True,cwd=os.path.dirname(os.path.abspath(new_path)))
    fails, warns, oks = [], [], []

    old_cfg, new_cfg = config_values(old_path), config_values(new_path)
    for key in SECRETS:
        if old_cfg[key] != new_cfg[key]:
            fails.append(f"ค่า `{key}` ใน CONFIG ถูกเปลี่ยน ถ้าไม่ได้ตั้งใจ ให้แก้กลับเป็นค่าเดิม")
    new_text = open(new_path, encoding="utf-8").read()
    for key, msg in FORBIDDEN.items():
        if key in new_text:
            fails.append(msg + " ค่าลับต้องอยู่ที่หลังบ้านเท่านั้น (น่าจะอัปไฟล์ชุดเก่าทับ)")
    if not fails:
        oks.append("ไม่มีค่าลับในหน้าเว็บ และลิงก์หลังบ้านไม่ถูกแตะ")
    new_html = open(new_path, encoding="utf-8").read()
    guard = [msg for key, msg in MUST_HAVE.items() if key not in new_html]
    guard += [msg for key, msg in MUST_NOT.items() if key in new_html]
    for msg in guard:
        fails.append(msg + " (น่าจะอัปไฟล์ชุดเก่าทับ ให้ดึงไฟล์ล่าสุดจาก GitHub แล้วแก้ใหม่)")
    if not guard:
        oks.append("ตัวนับขั้นการขาย ลิงก์ LINE และคำที่ลูกค้าเห็น ถูกต้อง")

    old_res, new_res = analyse(old_path), analyse(new_path)
    for _, _, label in CASES:
        text, core, errors = new_res[label]
        if errors:
            fails.append(f"{label}: หน้าเว็บมีข้อผิดพลาด {errors[0][:150]}")
            continue
        if len(text.strip()) < 200:
            fails.append(f"{label}: กดวิเคราะห์แล้วไม่มีผลออกมา")
            continue
        old_core = old_res[label][1]
        if old_core and old_core != core:
            changed = [k for k in core if core.get(k) != old_core.get(k)]
            warns.append(f"{label}: ผลเปลี่ยนจากเดิมในส่วน {', '.join(changed)} "
                         f"(เดิม {old_core.get('score')}/{old_core.get('sum')} ใหม่ {core.get('score')}/{core.get('sum')}) "
                         "ถ้าไม่ได้ตั้งใจเปลี่ยนกฎ ให้ตรวจก่อน Merge")
        else:
            oks.append(f"{label}: ออกผลปกติ ผลเหมือนเดิม")

    try:
        check_ga(new_path)
        oks.append("GA4 ตรวจคุกกี้ ที่มาโพสต์ และการวิเคราะห์เบอร์สำเร็จโดยไม่ส่งข้อมูลจริง")
    except Exception as exc:
        import traceback
        traceback.print_exc(limit=3)
        fails.append("GA4 ไม่ผ่านการทดสอบในเบราว์เซอร์ " + str(exc)[:200])

    try:
        check_sales(new_path)
        oks.append("ตรวจเส้นทางรายงาน 399 บาท ปรึกษาเบอร์เดิม หาเบอร์ใหม่ และปุ่มแพ็กเกจแบบออฟไลน์")
    except Exception as exc:
        fails.append("เส้นทางซื้อและปรึกษาไม่ผ่าน " + str(exc)[:350])

    # New flows use only routed, locally served fixtures with payment and LINE requests blocked.
    if os.path.isfile(os.path.join(os.path.dirname(__file__), "report_mobile.py")):
        from report_mobile import return_flow
        from success_test import check_positive
        from customer_paths import check_journeys
        from test_form10 import check_form
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                try:
                    check_positive(browser)
                    for viewport in ((360, 780), (390, 844)):
                        return_flow(browser, *viewport)
                    check_journeys(browser)
                    check_form(browser)
                    from easy_form import check_guide
                    from easy_home import check_home
                    from easy_paid import check_paid
                    from easy_service import check_service
                    from services_mobile30 import check_services30
                    from forms_mobile30 import check_forms
                    from design40 import check_design40
                    from reading40 import check_reading40
                    from commerce40 import check_commerce40
                    from journey50 import check_journey50
                    from report50 import check_report50
                    from trust50 import check_trust50
                    from services50 import check_services50
                    from journey80 import check_journey80
                    from choices51 import check_choices51
                    from bridge80 import check_bridge80
                    from stock80 import check_stock80
                    from metrics64 import check_metrics64, check_rates64
                    for test in (check_journey80,check_bridge80,check_stock80,check_choices51,check_metrics64,check_rates64,check_journey50,check_report50,check_trust50,check_services50,check_design40,check_reading40,check_commerce40,check_home,lambda b:check_guide(b,360),check_paid,check_service,check_services30,check_forms):
                        print('Testing',test.__name__,flush=True)
                        try:
                            test(browser)
                        except Exception as exc:
                            import traceback
                            traceback.print_exc(limit=6)
                            fails.append(test.__name__ + " mobile check failed " + str(exc)[:350])
                finally:
                    browser.close()
            oks.append("Mobile 360/390: local slip decode, matched and denied recovery, LINE opt-in, quota, original code and app mode")
        except Exception as exc:
            import traceback
            traceback.print_exc(limit=5)
            fails.append("Mobile report return check: " + str(exc)[:450])

    lines = ["## ผลตรวจเว็บ palangtuaylek", ""]
    lines += ["### ❌ ต้องแก้ก่อน Merge"] + [f"- {x}" for x in fails] + [""] if fails else []
    lines += ["### ⚠️ ผลเปลี่ยน ตรวจว่าตั้งใจหรือไม่"] + [f"- {x}" for x in warns] + [""] if warns else []
    lines += ["### ✅ ผ่าน"] + [f"- {x}" for x in oks]
    report = "\n".join(lines)
    print(report)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write(report + "\n")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
