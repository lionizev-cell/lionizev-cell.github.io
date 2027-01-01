"""Mobile support and SIM order journeys. Every request is mocked on this page."""
import json
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect
from report_mobile import ORIGIN, REPORT, TEST_SLIP, decline_tracking, offline


def check_service(browser):
    phone, recipient = "0800000042", "0800000091"
    address = "123 บ้านทดสอบ อำเภอตัวอย่าง จังหวัดเลย 42000"
    name, price = "ผู้รับสมมติ ทดสอบ", 890
    help_id, sim_id = "H12340000ABCD", "S56780000ABCD"
    stock = [[phone, price, "AIS เติมเงิน", "", 0, 0]]
    now = 1798804800000
    ticket, order = {}, {}
    actions, unexpected, errors, seen_urls = [], [], [], []

    def reply(route, body):
        route.fulfill(status=200, content_type="application/json",
                      headers={"Access-Control-Allow-Origin": ORIGIN, "Cache-Control": "no-store"},
                      body=json.dumps(body))

    def simulate(request, payload):
        action = payload.get("action")
        actions.append(action)
        if action == "e20.available":
            if payload.get("ph") != phone or payload.get("price") != price or payload.get("pick") is not False:
                unexpected.append("unrecognised stock")
            return {"ok": True, "available": not order}
        token = payload.get("ticket", "")
        if not re.fullmatch(r"[a-f0-9]{32}", token):
            unexpected.append("wrong proof format")
            return {"ok": False, "reason": "invalid"}
        if action == "e20.help":
            if not (payload.get("topic") == "lost" and payload.get("consent") is True and
                    not payload.get("related") and not (set(payload) - {"action", "ticket", "topic", "consent", "related"})):
                unexpected.append("unexpected help data")
            ticket[token] = {"id": help_id, "kind": "lost", "state": "received", "updated": now}
            return {"ok": True, "item": ticket[token]}
        if action == "e20.order":
            expected = {"ph": phone, "price": price, "name": name, "contact": recipient,
                        "addr": address, "pick": False, "consent": True}
            if not all(payload.get(k) == value for k, value in expected.items()):
                unexpected.append("wrong delivery details")
            if not payload.get("base64") or token in ticket or order:
                unexpected.append("missing or repeated order")
            order[token] = {"id": sim_id, "kind": "deliver", "state": "accepted", "updated": now,
                            "tail": phone[-4:], "amount": price, "gift": False}
            # The record was committed, but the order confirmation never reached the browser.
            # The app must query the private ticket, never submit another copy of the slip.
            return {"ok": False, "reason": "unavailable"}
        if action == "e20.status":
            if set(payload) != {"action", "ticket"}:
                unexpected.append("lookup sent extra data")
            if token in ticket:
                return {"ok": True, "item": {**ticket[token], "state": "reply", "reply": "ได้รับเรื่องทดสอบแล้ว"}}
            if token in order:
                return {"ok": True, "item": order[token]}
            return {"ok": False, "reason": "missing"}
        unexpected.append("unexpected service action")
        return {"ok": False}

    def isolate(route):
        request = route.request
        target = urlsplit(request.url)
        seen_urls.append(request.url)
        if request.method == "GET" and request.url.startswith(ORIGIN + "/") and target.path == "/stock.json":
            reply(route, stock)
            return
        if request.method == "POST":
            try:
                payload = json.loads(request.post_data_buffer or b"{}")
            except (ValueError, UnicodeDecodeError):
                payload = {}
            if target.hostname == "script.google.com" and isinstance(payload, dict):
                action = str(payload.get("action", ""))
                if action == "e20.ping":
                    reply(route, {"ok": True, "service": 20})
                    return
                if action.startswith("e20."):
                    reply(route, simulate(request, payload))
                    return
                if action.startswith("p2") or "base64" in payload:
                    unexpected.append("legacy upload was called")
            if any(x in str(request.post_data) for x in (name, recipient, address, *ticket, *order)):
                unexpected.append("private data left service")
        offline(route)

    ctx = browser.new_context(viewport={"width": 360, "height": 780}, is_mobile=True, has_touch=True,
                              locale="th-TH", timezone_id="Asia/Bangkok", service_workers="block",
                              reduced_motion="reduce")
    ctx.route("**/*", isolate)
    try:
        page = ctx.new_page()
        page.set_default_timeout(15_000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(REPORT)
        decline_tracking(page)
        page.wait_for_function("() => typeof window.plkBuy20 === 'function' && "
                               "typeof window.plkEasy === 'function' && typeof window.PLKPAY?.service20==='function' && window.__stkReady")
        loc = page.locator
        panel = loc("#s20Panel")
        def button(label):
            return panel.get_by_role("button", name=label, exact=True)
        def close():
            button("ปิด").click()
            expect(panel).to_be_hidden()
            page.wait_for_function("!document.querySelector('#s20Panel #s20Title')")

        page.evaluate("window.plkEasy('help')")
        button("ลืมรหัสหรือเปลี่ยนเครื่อง").click()
        expect(panel).to_contain_text("ส่งเฉพาะหัวข้อ")
        assert not ticket and not order
        button("ยืนยันส่งเรื่องให้ร้าน").evaluate("b=>{b.click();b.click()}")
        expect(panel).to_contain_text(help_id)
        expect(panel).to_contain_text("ร้านได้รับเรื่องแล้ว")
        assert actions.count("e20.help") == 1
        close()
        page.evaluate("window.plkEasy('track')")
        panel.get_by_role("button", name=re.compile(help_id)).click()
        expect(panel).to_contain_text("ได้รับเรื่องทดสอบแล้ว")
        assert actions.count("e20.status") == 1
        close()

        # Use the actual stock listing and event delegation. No direct checkout helper calls.
        page.evaluate("location.hash='stock'")
        expect(loc("#stock")).to_be_visible()
        stock_tracking = loc("#simStatus20")
        expect(stock_tracking).to_be_visible()
        buy = loc(f'#stock button[data-buy="{phone}"]')
        expect(buy).to_have_count(1)
        if not buy.is_visible():
            loc("#stock .skgo button").filter(has_text="เลือกดูเอง").click()
        expect(buy).to_be_visible()
        buy.click()
        slot = loc(f'#stock [data-buyslot="{phone}"]')
        expect(slot).to_contain_text("เบอร์ยังว่าง")
        submit = slot.locator("[data-buygo]")
        expect(submit).to_be_disabled()
        for key, value in (("nm", name), ("ct", recipient), ("ad", address)):
            slot.locator(f'[data-f="{key}"]').fill(value)
        expect(submit).to_be_disabled()
        slot.locator('[data-f="slip"]').set_input_files(dict(
            name="test-only.png", mimeType="image/png", buffer=TEST_SLIP))
        expect(submit).to_be_enabled()
        assert not order and actions.count("e20.available") >= 1
        submit.evaluate("b=>{b.click();b.click()}")
        expect(slot).to_contain_text("จองซิมเรียบร้อย")
        expect(slot).to_contain_text(sim_id)
        expect(slot).not_to_contain_text(address)
        assert actions.count("e20.order") == 1 and actions.count("e20.status") == 2
        assert len(order) == len(ticket) == 1
        active_order = next(iter(order.values()))
        active_order.update(state="shipped", carrier="ขนส่งทดสอบ", parcel="AB00000000TH")
        stock_tracking.click()
        panel.get_by_role("button", name=re.compile(sim_id)).click()
        expect(panel).to_contain_text("ส่งพัสดุแล้ว")
        expect(panel).to_contain_text("AB00000000TH")
        expect(panel).not_to_contain_text(address)
        assert actions.count("e20.order") == 1 and actions.count("e20.status") == 3
        assert not any(t in url for url in seen_urls + [page.url] for t in [*ticket, *order, recipient])
        assert not page.evaluate("""terms=>terms.some(t=>JSON.stringify(localStorage).includes(t))""",
                                 [*ticket, *order, recipient, name, address])
        assert not page.evaluate("""terms=>terms.some(t=>JSON.stringify(sessionStorage).includes(t))""",
                                 [recipient, name, address])
        assert not unexpected and not errors, (unexpected, errors[:2])
        print("Offline help, private tracking, stock, one SIM upload, ambiguous response and shipping passed")
    finally:
        ctx.close()
