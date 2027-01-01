"""Offline positive receipt recovery. Called by the mobile CI runner with its own Chromium.

The in-memory test document on localhost carries a disposable verification key and its
corresponding self-test. The verifier, recovery client and report code are unchanged.
No server, real customer, existing browser session or signed production receipt is used.
"""
import json
import re
import subprocess
from urllib.parse import urlsplit

from playwright.sync_api import expect
from report_mobile import FILES, TEST_SLIP, decline_tracking, offline

_LOCAL = "http://localhost:3000"
_PAGE = "/palangtuaylek.html"
_PHONE = "0812345678"
_CHART = "12|5|1992|8:23|f"
_RAW = "0039000600000101030140218000PLKdemo-TEST0075102TH91046D2D"
_KEY = "u|" + _PHONE + "|" + _CHART
_REQUEST = {"action": "p2recover399", "key": _PHONE, "chart": _CHART, "raw": _RAW}

# The private key exists only in this short-lived offline child process.
_FIXTURE = r"""
const crypto = require('node:crypto');
const {publicKey, privateKey} = crypto.generateKeyPairSync('rsa', {modulusLength: 2048});
const sign = text => crypto.sign('sha256', Buffer.from(text), {
    key:privateKey, padding:crypto.constants.RSA_PKCS1_PADDING
}).toString('base64');
const key = process.argv[1];
const proof = sign(key);
const self = sign('t|selftest');
if (!crypto.verify('sha256',Buffer.from(key),publicKey,Buffer.from(proof,'base64')) ||
    !crypto.verify('sha256',Buffer.from('t|selftest'),publicKey,Buffer.from(self,'base64')))
    throw new Error('Invalid isolated receipt fixture');
process.stdout.write(JSON.stringify({
    pub:publicKey.export({type:'spki',format:'der'}).toString('base64'),
    self, proof, started:Date.now() - 2 * 86400000
}));
"""


def _test_document(source):
    result = subprocess.run(["node", "-e", _FIXTURE, _KEY], capture_output=True,
                            text=True, check=True, timeout=20)
    sample = json.loads(result.stdout)
    # Replace the two test inputs in memory only, never the stored site files.
    key = re.compile(r'(var PUB=")[A-Za-z0-9+/=]+(";)')
    proof = re.compile(r'(var NOV=false,TS=")[A-Za-z0-9+/=]+(";)')
    source, nkey = key.subn(lambda m: m[1] + sample["pub"] + m[2], source)
    source, nproof = proof.subn(lambda m: m[1] + sample["self"] + m[2], source)
    assert nkey == nproof == 1, "Unexpected payment verification fixture layout"
    response = {
        "ok": True, "key": _PHONE, "code": "001122",
        "rc": [{"p": _KEY, "s": sample["proof"]}],
        "pass": {"c": _CHART, "n": 2, "t": sample["started"]},
    }
    return source, response


def check_positive(browser):
    source = FILES[_PAGE].read_text(encoding="utf-8")
    url = re.search(r'var API="(https://script[.]google[.]com/macros/s/[^"]+/exec)"', source)
    assert url, "Existing payment API missing"
    document, issued = _test_document(source)
    calls, unexpected = [], []

    def isolate(route):
        request = route.request
        target = urlsplit(request.url)
        if request.method == "POST":
            data = request.post_data_buffer or b""
            try:
                body = json.loads(data)
            except (ValueError, UnicodeError):
                body = None
            if request.url == url[1] and body == _REQUEST and not calls:
                calls.append("p2recover399")
                route.fulfill(status=200, content_type="application/json",
                              headers={"Access-Control-Allow-Origin": _LOCAL,
                                       "Cache-Control": "no-store"},
                              body=json.dumps(issued))
            else:
                unexpected.append("Unexpected or repeated POST")
                route.abort("blockedbyclient")
            return
        if request.method == "GET" and f"{target.scheme}://{target.netloc}" == _LOCAL:
            if target.path == _PAGE:
                route.fulfill(status=200, content_type="text/html; charset=utf-8", body=document)
                return
            file = FILES.get(target.path)
            if file and file.is_file():
                route.fulfill(path=str(file))
                return
        if request.method not in ("GET", "HEAD"):
            unexpected.append("Unexpected method")
        # Reuse the existing disk-only allowlist. This handler never continues a request.
        offline(route)

    context = browser.new_context(
        viewport={"width": 360, "height": 780}, locale="th-TH", timezone_id="Asia/Bangkok",
        service_workers="block", is_mobile=True, has_touch=True, reduced_motion="reduce",
    )
    context.route("**/*", isolate)
    try:
        page = context.new_page()
        page.set_default_timeout(15_000)
        return_url = _LOCAL + _PAGE + "#return-report"
        page.goto(return_url)
        decline_tracking(page)
        assert page.evaluate("() => window.isSecureContext && !!window.crypto?.subtle")
        loc = page.locator
        expect(loc("#plkReturn[open]")).to_be_visible()
        expect(loc(".r399Tools")).to_have_count(0)
        loc("#r399Recover").click()
        loc("#r399SlipFile").set_input_files(dict(name="test.png", mimeType="image/png",
                                                   buffer=TEST_SLIP))
        expect(loc("#r399RecoverEnd")).to_be_visible()
        loc("#phone").fill(_PHONE)
        loc("#notime").uncheck()
        for field, value in (("sex", "f"), ("dd", "12"), ("mm", "5"), ("yy", "2535"),
                             ("hh", "8"), ("mi", "23"), ("prov", "0")):
            loc("#" + field).select_option(value=value)
        expect(loc("#uxReview")).to_contain_text("08:23")
        assert not calls and not unexpected, "No receipt may be requested before confirmation"
        loc("#r399RecoverCheck").evaluate("button => button.click()")
        expect(loc("#deep .r399Success")).to_be_visible(timeout=25_000)
        expect(loc("#deep")).to_be_visible()
        expect(loc("#plkBrief399")).to_be_visible()
        expect(loc("#plkBrief399")).to_contain_text("สรุปเบอร์ของคุณ")
        tools = loc("#deep .r399Tools")
        expect(tools).to_contain_text("เหลือ 3 เบอร์")
        expect(tools.get_by_role("button", name="ผูกรายงานนี้กับ LINE", exact=True)).to_be_visible()
        expect(loc("#r399RecoverStart")).to_be_hidden()
        expect(loc("#r399RecoverEnd")).to_be_hidden()
        expect(loc("#payqr")).to_be_hidden()
        expect(loc("#result .paybox:visible")).to_have_count(0)
        expect(loc("#r399Code")).to_be_hidden()
        assert page.url == return_url, "Recovery must not connect LINE without user opt-in"
        # Observe only the synthetic receipt, the original allowance and the real verifier result.
        observed = page.evaluate("""({phone,chart,key}) => ({
            valid: PLKPAY.phone(phone,chart),
            other: PLKPAY.phone(phone,'12|5|1992|8:24|f'),
            receipt: JSON.parse(localStorage.getItem('plk_rc') || '{}')[key],
            pass: PLKPAY.passInfo(chart)
        })""", {"phone": _PHONE, "chart": _CHART, "key": _KEY})
        assert observed["valid"] and not observed["other"]
        assert observed["receipt"] == issued["rc"][0]["s"]
        assert observed["pass"] == {"n": 2, "t": issued["pass"]["t"]}
        assert calls == ["p2recover399"] and not unexpected, "Unexpected second lookup or payment"
        print("Offline signed receipt recovered, original quota preserved, LINE opt-in ready")
    finally:
        context.close()
